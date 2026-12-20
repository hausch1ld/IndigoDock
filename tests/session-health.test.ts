import { test } from "node:test";
import assert from "node:assert/strict";
import {
  storageOriginAllowed,
  discordAuthResponse,
  discordPage,
} from "../src/shared/session-health";

test("persistent storage is limited to the configured HTTPS origin", () => {
  assert.equal(
    storageOriginAllowed(
      "https://discord.com/app",
      "https://discord.com/login",
    ),
    true,
  );
  for (const url of [
    "https://evil.example",
    "https://discord.com.evil.example",
    "http://discord.com",
    "null",
    "file:///tmp/test",
    "https://discord.com:444",
  ])
    assert.equal(storageOriginAllowed("https://discord.com/app", url), false);
  assert.equal(
    storageOriginAllowed("http://example.com", "http://example.com"),
    false,
  );
});

test("diagnostics classify pages without returning account IDs or query strings", () => {
  assert.equal(
    discordPage("https://discord.com/channels/123/456?token=private"),
    "workspace",
  );
  assert.equal(
    discordPage("https://discord.com/login?redirect_to=private"),
    "login",
  );
  assert.equal(discordPage("https://discord.com/settings"), "other");
  assert.equal(
    discordPage("https://discord.com.evil.example/login"),
    undefined,
  );
});

test("only the exact current-user endpoint identifies rejected authentication", () => {
  assert.equal(
    discordAuthResponse(
      "https://discord.com/api/v10/users/@me?private=value",
      401,
    ),
    "rejected",
  );
  assert.equal(
    discordAuthResponse("https://discord.com/api/v9/users/@me", 200),
    "accepted",
  );
  for (const url of [
    "https://discord.com/api/v10/users/@me/guilds",
    "https://discord.com/api/v10/channels/123",
    "https://evil.example/api/v10/users/@me",
  ])
    assert.equal(discordAuthResponse(url, 401), undefined);
  assert.equal(
    discordAuthResponse("https://discord.com/api/v10/users/@me", 403),
    undefined,
  );
});
