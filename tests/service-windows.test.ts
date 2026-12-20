import { test } from "node:test";
import assert from "node:assert/strict";
import { childKind, childAllowed } from "../src/shared/service-windows";
import { serviceStartUrl } from "../src/shared/compatibility";
import { Catalog } from "../src/main/catalog";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
test("Discord stream keeps only the exact Discord popout in-app", () => {
  const base = "https://discord.com/app",
    pop = "https://discord.com/popout?stream=1";
  assert.equal(childKind(base, base, pop), "stream");
  for (const url of [
    "https://discord.com.evil.example/popout",
    "https://discord.com/popout/other",
    "https://discord.com/login",
    "http://discord.com/popout",
    "https://user@discord.com/popout",
    "about:blank",
  ]) {
    assert.equal(childKind(base, base, url), undefined);
    assert.equal(childAllowed("stream", url), false);
  }
  assert.equal(childKind(base, "https://example.com", pop), undefined);
});
test("ChatGPT sign-in stays in its own session and transient routes are not restored", () => {
  const base = "https://chatgpt.com/";
  assert.equal(
    childKind(base, base, "https://auth.openai.com/log-in"),
    "signin",
  );
  assert.equal(childKind(base, base, "https://example.com/"), undefined);
  assert.equal(serviceStartUrl(base, "https://auth.openai.com/log-in"), base);
  assert.equal(serviceStartUrl(base, base + "api/auth/callback"), base);
  assert.equal(serviceStartUrl(base, base + "c/demo"), base + "c/demo");
});
test("existing custom service catalog gains ChatGPT once without rewriting the file", () => {
  const dir = mkdtempSync(join(tmpdir(), "indigo-catalog-"));
  try {
    const c = new Catalog(dir);
    const custom = JSON.stringify([{ ...c.services[0], name: "Custom" }]);
    writeFileSync(c.file, custom);
    c.reload();
    c.reload();
    assert.deepEqual(
      c.services.map((s) => s.name),
      ["Custom", "ChatGPT"],
    );
    assert.equal(readFileSync(c.file, "utf8"), custom);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
