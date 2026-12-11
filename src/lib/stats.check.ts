import assert from "node:assert";
import { daily, totals, rate } from "./stats";

const none = { sentAt: null, connectedAt: null, bouncedAt: null, openedAt: null, clickedAt: null, watchedAt: null, actionAt: null, repliedAt: null };
const rows = [
  { ...none, sentAt: new Date("2026-12-01T15:00:00Z"), openedAt: new Date("2026-12-02T03:00:00Z") },
  { ...none, sentAt: new Date("2026-12-02T15:00:00Z") },
];
assert.equal(totals(rows).sentAt, 2);
assert.equal(rate(totals(rows).openedAt, 2), "50%");
assert.equal(rate(1, 0), "0%");
const d = daily(rows);
assert.deepEqual(d.map(([k]) => k), ["2026/12/02", "2026/12/01"]);
assert.equal(d[1][1].openedAt, 1); // 03:00 UTC is still the previous day in New York
console.log("stats ok");
