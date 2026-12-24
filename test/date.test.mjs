import { test } from "node:test";
import assert from "node:assert/strict";
import { clampDay, dayIndex, dayOfYear, daysInYear, isArchiveDay, isArchiveMonth, monthLength, orbitIndex, shiftMonth, shiftDay, today } from "../lib/date.mjs";

test("archive day validation", () => {
  const last = "2026-12-24";
  assert.ok(isArchiveDay("2024-02-29", last));
  assert.ok(isArchiveDay("1995-06-16", last));
  for (const bad of ["1995-06-15", "2026-12-25", "2025-02-29", "2025-13-01", "today", "2025-01-01&x=1", undefined, ["2025-01-01"]]) {
    assert.equal(isArchiveDay(bad, last), false, String(bad));
  }
});

test("day arithmetic and Eastern-time today", () => {
  assert.equal(shiftDay("2024-03-01", -1), "2024-02-29");
  assert.equal(today(new Date("2026-01-01T02:00:00Z")), "2025-12-31");
});

test("positions on the year dial", () => {
  assert.equal(daysInYear(2024), 366);
  assert.equal(daysInYear(2100), 365);
  assert.equal(dayIndex("2024-03-01"), 60);
  assert.equal(dayOfYear(2025, 999), "2025-12-31");
  assert.equal(clampDay("1995-01-01", "2026-12-24"), "1995-06-16");
  assert.equal(clampDay("2027-01-01", "2026-12-24"), "2026-12-24");
});

test("months and the orbit", () => {
  assert.equal(monthLength("2024-02"), 29);
  assert.equal(shiftMonth("2025-01-31", 1), "2025-02-28");
  assert.equal(shiftMonth("2025-01-15", -1), "2024-12-15");
  assert.equal(orbitIndex(0, -1, 365), 0);
  assert.equal(orbitIndex(1, 0, 364), 91);
  assert.equal(orbitIndex(-0.001, -1, 365), 364);
  assert.ok(isArchiveMonth("1995-06", "2026-12-24"));
  for (const bad of ["1995-05", "2027-01", "2025-13", "2025-1", ["2025-01"]]) assert.equal(isArchiveMonth(bad, "2026-12-24"), false, String(bad));
});
