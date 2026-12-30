import test from "node:test";
import assert from "node:assert/strict";
import { hashRefreshToken, refreshExpiry } from "./tokens.js";

test("refresh token hashes are deterministic and one-way shaped", () => {
  const first = hashRefreshToken("example-refresh-token");
  assert.equal(first, hashRefreshToken("example-refresh-token"));
  assert.notEqual(first, "example-refresh-token");
  assert.equal(first.length, 64);
});
test("refresh expiry defaults to approximately seven days", () => {
  const before = Date.now();
  const expiry = refreshExpiry();
  assert.ok(expiry.getTime() >= before + 6.9 * 86400000);
  assert.ok(expiry.getTime() <= before + 7.1 * 86400000);
});