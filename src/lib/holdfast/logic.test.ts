import assert from "node:assert/strict";
import test from "node:test";
import { normalizeIp, parseNames, planOpen } from "./logic.ts";

test("parseNames splits lines, notes, and headers", () => {
  const rows = parseNames("Name, Email\nAda Lovelace, math\nAda Lovelace\n# skip\n\nGrace Hopper <grace@navy.mil>\n");
  assert.deepEqual(rows, [
    { name: "Ada Lovelace", note: "math" },
    { name: "Grace Hopper", note: "grace@navy.mil" },
  ]);
});

test("normalizeIp rejects spoof junk and keeps a real address", () => {
  assert.equal(normalizeIp("203.0.113.10, 10.0.0.1"), "203.0.113.10");
  assert.equal(normalizeIp("::ffff:198.51.100.4"), "198.51.100.4");
  assert.equal(normalizeIp("not an ip"), null);
  assert.equal(normalizeIp("999.1.1.1"), null);
});

test("first open seals, a new address is refused when the lock is on", () => {
  const first = planOpen({
    revoked: false,
    lock: true,
    boundIp: "203.0.113.10",
    ip: "203.0.113.10",
    justBound: true,
    recipientName: "Ada",
    briefTitle: "Board",
    match: null,
  });
  assert.equal(first.outcome, "first_bind");
  assert.equal(first.showBody, true);
  assert.equal(first.flag, null);

  const blocked = planOpen({
    revoked: false,
    lock: true,
    boundIp: "203.0.113.10",
    ip: "198.51.100.8",
    justBound: false,
    recipientName: "Ada",
    briefTitle: "Board",
    match: { name: "Grace", briefTitle: "Counsel" },
  });
  assert.equal(blocked.outcome, "blocked");
  assert.equal(blocked.showBody, false);
  assert.equal(blocked.flag?.kind, "known_identity");
  assert.match(blocked.flag?.summary ?? "", /Grace/);
  assert.match(blocked.flag?.summary ?? "", /198\.51\.100\.8/);
});

test("lock off still flags a new address but shows the page", () => {
  const plan = planOpen({
    revoked: false,
    lock: false,
    boundIp: "203.0.113.10",
    ip: "198.51.100.8",
    justBound: false,
    recipientName: "Ada",
    briefTitle: "Board",
    match: null,
  });
  assert.equal(plan.showBody, true);
  assert.equal(plan.flag?.kind, "forwarded");
});
