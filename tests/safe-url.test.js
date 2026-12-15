const test = require("node:test");
const assert = require("node:assert/strict");
const { isSafeHttpUrl } = require("../assets/js/safe-url.js");

test("accepts https URLs", () => {
  assert.equal(isSafeHttpUrl("https://example.com/signs"), true);
});

test("rejects script, insecure, credential, and relative URLs", () => {
  for (const value of [
    "javascript:alert(1)",
    "http://example.com",
    "https://user:secret@example.com/a",
    "//example.com",
    "/data/signs/msl.json",
    "",
    null,
    "https://example.com/\nSet-Cookie",
  ]) {
    assert.equal(isSafeHttpUrl(value), false, String(value));
  }
});
