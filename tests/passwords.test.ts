import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Vault, loginSite, key } from "../src/main/vault";
import { defaults } from "../src/main/registry";
import { settingsSchema } from "../src/shared/model";
import { discordAuthResponse } from "../src/shared/session-health";
const app = defaults().services[0];
const site = loginSite(app, "https://discord.com/login")!;
test("Strict HTTPS origin and service binding", () => {
  assert.ok(site);
  for (const url of [
    "http://discord.com/login",
    "https://discord.com.example.org",
    "https://discord.com:444/",
    "https://evil@discord.com/",
    "file:///c:/",
    "data:text/html,test",
    "blob:https://discord.com/test",
    "about:blank",
  ])
    assert.equal(loginSite(app, url), undefined);
  assert.notEqual(
    key(site),
    key(loginSite({ ...app, globalAccess: true }, app.url)!),
  );
  assert.notEqual(
    key(site),
    key(loginSite({ ...app, id: "second" }, app.url)!),
  );
});
test("Legacy settings migrate with independent switches", () => {
  const { offerPasswords, fillPasswords, ...old } = defaults().settings;
  assert.equal(settingsSchema.parse(old).offerPasswords, true);
  assert.equal(
    settingsSchema.parse({ ...old, fillPasswords: false }).fillPasswords,
    false,
  );
});
test("Separate profiles, exclusions, updates, deletion and unavailable encryption", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dock-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  // In-memory fake codec. No fixture credentials are written to disk.
  const saved = new Map<string, string>();
  let available = false;
  const codec = {
    isEncryptionAvailable: () => available,
    encryptString: (s: string) => {
      const k = String(saved.size);
      saved.set(k, s);
      return Buffer.from(k);
    },
    decryptString: (b: Buffer) => saved.get(b.toString())!,
  };
  const v = new Vault(dir, codec),
    other = { ...site, id: "second" };
  const login = { user: "sample", password: "fake-password" };
  assert.throws(() => v.set(site, login));
  assert.deepEqual(fs.readdirSync(dir), []);
  available = true;
  v.set(site, login);
  v.set(other, null);
  assert.equal(v.get(other), null);
  assert.deepEqual(new Vault(dir, codec).get(site), login);
  assert.ok(!JSON.stringify(v.list()).includes(login.password));
  v.set(site, { ...login, user: "updated" });
  assert.equal(v.get(site)?.user, "updated");
  v.clear();
  assert.equal(v.get(site), undefined);
  assert.equal(v.get(other), null);
  v.set(other, undefined);
  assert.deepEqual(v.list(), []);
  const file = path.join(dir, "passwords.v1.bin");
  fs.writeFileSync(file, "broken");
  assert.throws(() => v.set(site, login));
  assert.equal(fs.readFileSync(file, "utf8"), "broken");
});
test("Only account responses influence Discord diagnostics", () => {
  assert.equal(
    discordAuthResponse(
      "https://discord.com/api/v10/users/@me/relationships",
      401,
    ),
    "rejected",
  );
  assert.equal(
    discordAuthResponse("https://discord.com/api/v10/users/@me/settings", 200),
    "accepted",
  );
  assert.equal(
    discordAuthResponse("https://discord.com/api/v10/users/@me/settings", 429),
    undefined,
  );
});
