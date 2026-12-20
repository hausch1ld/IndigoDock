const { app, webContents, session, BaseWindow } = require("electron");
const fs = require("fs"),
  path = require("path"),
  assert = require("node:assert/strict");
const project = fs.readFileSync(path.join(__dirname, "project.txt"), "utf8");
const out = path.join(project, "test-results", "check190");
fs.mkdirSync(out, { recursive: true });
process.env.MULTIDOCK_TEST_DATA = path.join(out, "isolated");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn) => {
  for (let i = 0; i < 140; i++) {
    let x = await fn();
    if (x) return x;
    await wait(80);
  }
  throw Error("timeout " + String(fn));
};
const note = (s) => fs.appendFileSync(path.join(out, "run.txt"), s + "\n");
const restart = fs.existsSync(path.join(out, "stage"));
app.whenReady().then(async () => {
  for (const id of ["discord", "chatgpt"]) {
    const ses = session.fromPartition("persist:multidock-" + id);
    await ses.protocol.handle(
      "https",
      (req) =>
        new Response(
          "<!doctype html><title>Offline demo</title><body>Offline test</body>",
          { headers: { "content-type": "text/html" } },
        ),
    );
  }
});
require(path.join(project, "dist/main.cjs"));
app.whenReady().then(async () => {
  try {
    const ui = await until(() =>
      webContents
        .getAllWebContents()
        .find((w) => w.getURL().endsWith("/ui/index.html")),
    );
    const js = (s) => ui.executeJavaScript(s);
    await until(() => js('!!document.querySelector(".dock")'));
    const cmd = async (c) => {
      await js("window.multidock.command(" + JSON.stringify(c) + ")");
      await wait(150);
    };
    const get = (host) =>
      until(() =>
        webContents
          .getAllWebContents()
          .find(
            (w) =>
              w.getURL().startsWith("https://" + host + "/") && !w.isLoading(),
          ),
      );
    if (!restart)
      await cmd({ type: "selectApps", ids: ["discord", "chatgpt"] });
    const d = await get("discord.com"),
      g = await get("chatgpt.com");
    assert.notEqual(d.session, g.session);
    for (const w of [d, g]) {
      await until(() => w.executeJavaScript("navigator.storage.persisted()"));
      if (restart)
        assert.equal(
          await w.executeJavaScript('localStorage.getItem("test-marker")'),
          "saved",
        );
      else
        await w.executeJavaScript(
          'localStorage.setItem("test-marker","saved")',
        );
    }
    note(
      restart
        ? "Restart retained both markers"
        : "Both origins protected and isolated",
    );
    if (!restart) {
      await d.executeJavaScript(
        'window.child=window.open("/popout","stream");true',
        true,
      );
      const child = await until(() =>
        webContents
          .getAllWebContents()
          .find(
            (w) =>
              w.getURL() === "https://discord.com/popout" && !w.isLoading(),
          ),
      );
      assert.equal(child.session, d.session);
      assert.equal(
        await child.executeJavaScript("window.opener === null"),
        false,
      );
      assert.equal(
        await child.executeJavaScript(
          'window.opener.localStorage.getItem("test-marker")',
        ),
        "saved",
      );
      note("Discord popout retains opener and partition");
      await child.executeJavaScript("window.close()").catch(() => {});
      await until(() => child.isDestroyed());
      await g.executeJavaScript(
        'window.child=window.open("https://auth.openai.com/log-in","signin");true',
        true,
      );
      const login = await get("auth.openai.com");
      assert.equal(login.session, g.session);
      await login.executeJavaScript("window.close()").catch(() => {});
      note("ChatGPT sign-in session retained");
      await cmd({ type: "saveGroup" });
      await cmd({
        type: "sidebar",
        patch: {
          open: true,
          widgets: ["clock", "calendar", "notes"],
          notes:
            "Release checklist\n\n✓ Review the layout\n✓ Test popout windows\n○ Share the new build",
        },
      });
      BaseWindow.getAllWindows()
        .find((w) => w.contentView.children.some((v) => v.webContents === ui))
        .setSize(1440, 940);
      await js('document.querySelector("[title=Settings]").click()');
      await wait(400);
      await js(
        '[...document.querySelectorAll(".settings-tabs button")].find(b=>b.textContent==="Appearance").click()',
      );
      await wait(600);
      fs.writeFileSync(
        path.join(out, "screenshot.png"),
        (await ui.capturePage()).toPNG(),
      );
      fs.writeFileSync(path.join(out, "stage"), "restart");
    }
    note("OK");
    await cmd({ type: "window", action: "quit" });
  } catch (e) {
    note(String(e.stack));
    app.exit(1);
  }
});
