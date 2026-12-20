// Run with Electron and a disposable --profile directory. No real network/accounts.
const { app, BrowserWindow, session } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const profile = process.argv.find((x) => x.startsWith("--profile="))?.slice(10);
if (!profile) throw Error("Explicit isolated --profile required");
app.setPath("userData", path.resolve(profile));
const { PermissionManager, observeDiscordSession } = require(
  path.resolve(
    process.argv.find((x) => x.startsWith("--bundle="))?.slice(9) ||
      "session-health-test.cjs",
  ),
);
app
  .whenReady()
  .then(async () => {
    const checks = [],
      logs = [];
    const restart = process.argv.includes("--restart");
    const service = {
      id: "fixture",
      profile: "fixture",
      url: "https://discord.com/app",
      globalAccess: false,
      permissions: { screen: "deny" },
    };
    let win;
    const pm = new PermissionManager(
      () => ({ services: [service], settings: { notifications: false } }),
      (wc) => (wc === win?.webContents ? service : undefined),
      () => {},
      null,
      (m) => logs.push(m),
    );
    const ses = pm.get("fixture");
    await ses.protocol.handle("https", (request) => {
      const u = new URL(request.url);
      if (u.pathname.startsWith("/api/"))
        return new Response("{}", {
          status: u.searchParams.has("reject") ? 401 : 200,
          headers: { "content-type": "application/json" },
        });
      return new Response(
        "<!doctype html><title>Session fixture</title><body>Fixture</body>",
        { headers: { "content-type": "text/html" } },
      );
    });
    win = new BrowserWindow({
      show: false,
      webPreferences: {
        session: ses,
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    observeDiscordSession(win.webContents, (m) => logs.push(m));
    await win.loadURL("https://discord.com/app");
    const evaluate = (code) => win.webContents.executeJavaScript(code);
    const until = async (fn) => {
      for (let i = 0; i < 100; i++) {
        if (await fn()) return;
        await new Promise((r) => setTimeout(r, 50));
      }
      throw Error("Timed out");
    };
    await until(() => logs.includes("Discord session: storage=protected"));
    assert.equal(await evaluate("navigator.storage.persisted()"), true);
    checks.push("Configured origin receives persistent-storage protection");
    if (restart) {
      assert.equal(
        await evaluate('localStorage.getItem("fixture")'),
        "retained",
      );
      checks.push("Protected storage survives real process restart");
    } else await evaluate('localStorage.setItem("fixture","retained")');
    await evaluate(
      'fetch("/api/v10/users/@me?private=DO_NOT_LOG").then(r=>r.status)',
    );
    await until(() =>
      logs.includes("Discord session: authentication=accepted"),
    );
    await evaluate(
      'fetch("/api/v10/users/@me?reject=1&private=DO_NOT_LOG").then(r=>r.status)',
    );
    await until(() =>
      logs.includes("Discord session: authentication=rejected"),
    );
    checks.push("Existing authentication responses classified without values");
    await evaluate('history.pushState({},"","/login?private=DO_NOT_LOG")');
    await until(() => logs.includes("Discord session: page=login"));
    checks.push("Login navigation detected");
    assert.equal(
      logs.some((m) => /DO_NOT_LOG|https:|fixture|@me/.test(m)),
      false,
    );
    checks.push("Logs contain no URLs, query strings or profile identifiers");
    await win.loadURL("https://untrusted.example/");
    assert.equal(await evaluate("navigator.storage.persist()"), false);
    checks.push("Unrelated HTTPS origin denied");
    ses.flushStorageData();
    await ses.cookies.flushStore();
    fs.mkdirSync(profile, { recursive: true });
    fs.writeFileSync(
      path.join(profile, restart ? "restart-result.json" : "result.json"),
      JSON.stringify({ checks, logs }, null, 2),
    );
    console.log(JSON.stringify({ passed: checks.length, checks }));
    win.destroy();
    app.quit();
  })
  .catch((error) => {
    console.error(error);
    app.exit(1);
  });
