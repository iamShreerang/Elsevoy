import test from "node:test";
import assert from "node:assert/strict";
import { simulate, sample } from "../app/model.ts";
for (const [f, end, low] of [
  ["business", -290000, -290000],
  ["move", 670000, -50000],
  ["career", 320000, 140000],
  ["couple", 960000, 180000],
])
  test(f, () => {
    const a = simulate(sample(f));
    assert.equal(a.end, end);
    assert.equal(a.low, low);
  });
test("delay and gap", () => {
  let p = sample("move");
  assert.equal(simulate(p, 3).low, 40000);
  assert.equal(simulate(p).recovery, 1);
  p.gap = 1;
  assert.equal(simulate(p).low, -130000);
});
