import assert from "node:assert/strict";
import test from "node:test";
import { isNewYearCelebrationSeason } from "./seasonal.ts";

test("New Year celebration is enabled inclusively from January 1 through January 7", () => {
  assert.equal(isNewYearCelebrationSeason(new Date(2026, 0, 1)), true);
  assert.equal(isNewYearCelebrationSeason(new Date(2026, 0, 7)), true);
  assert.equal(isNewYearCelebrationSeason(new Date(2025, 11, 31)), false);
  assert.equal(isNewYearCelebrationSeason(new Date(2026, 0, 8)), false);
  assert.equal(isNewYearCelebrationSeason(new Date(2026, 1, 1)), false);
});
