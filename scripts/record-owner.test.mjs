import assert from "node:assert/strict";
import test from "node:test";
import { bindOwner } from "../lib/record-owner.ts";

const self = "11111111-1111-1111-1111-111111111111";
const other = "22222222-2222-2222-2222-222222222222";

test("missing session is rejected", () => {
  assert.equal(bindOwner(null, self).status, 401);
  assert.equal(bindOwner("anon", self).status, 401);
});

test("a claimed id that is not the session is rejected", () => {
  const result = bindOwner(self, other);
  assert.equal(result.ok, false);
  assert.equal(result.status, 403);
});

test("anonymous and mismatched types are rejected", () => {
  assert.equal(bindOwner(self, "anonymous").status, 403);
  assert.equal(bindOwner(self, 15).status, 403);
});

test("the session id is used when the client sends nothing or the same id", () => {
  assert.deepEqual(bindOwner(self, null), { ok: true, userId: self });
  assert.deepEqual(bindOwner(self, ""), { ok: true, userId: self });
  assert.deepEqual(bindOwner(self, self), { ok: true, userId: self });
});
