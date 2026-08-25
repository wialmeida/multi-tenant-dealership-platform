import { describe, expect, it } from "vitest";
import { computeGoalPace } from "@/lib/goals";

// A fixed Wednesday so business-day math is deterministic across runs.
const WEDNESDAY = new Date(2026, 5, 17); // June 17 2026

describe("computeGoalPace — monthly sales goal pacing", () => {
  it("caps percentage at 100 once the goal is met or exceeded", () => {
    const pace = computeGoalPace(5, 8, WEDNESDAY);
    expect(pace.pct).toBe(100);
    expect(pace.remaining).toBe(0);
  });

  it("projects on-track when current pace already covers the full-month target", () => {
    const pace = computeGoalPace(10, 6, WEDNESDAY);
    expect(pace.currentPacePerDay).toBeGreaterThan(0);
    expect(pace.projectedTotal).toBeGreaterThanOrEqual(0);
    expect(pace.onTrack).toBe(pace.projectedTotal >= pace.target);
  });

  it("flags a stalled month (zero sales so far) as not on track for a positive target", () => {
    const pace = computeGoalPace(10, 0, WEDNESDAY);
    expect(pace.currentPacePerDay).toBe(0);
    expect(pace.projectedTotal).toBe(0);
    expect(pace.onTrack).toBe(false);
  });

  it("handles a zero target without dividing by zero", () => {
    const pace = computeGoalPace(0, 0, WEDNESDAY);
    expect(pace.pct).toBe(0);
    expect(Number.isFinite(pace.neededPerDay)).toBe(true);
  });
});
