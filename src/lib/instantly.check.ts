import assert from "node:assert";
import { parseInstantly } from "./instantly";

const csv = "Date,Sent,Opened,Unique Opened,Replies,Unique Replies,Clicks,Unique Clicks\n2026-12-09,150,60,47,2,1,3,2\nTotal,1,1,1,1,1,1,1";
assert.deepEqual(parseInstantly(csv), [{ date: "2026-12-09", sent: 150, opened: 47, replies: 1, clicks: 2 }]);
assert.throws(() => parseInstantly("Date,Sent\n2026-12-09,1"), /Missing columns/);
console.log("instantly ok");
