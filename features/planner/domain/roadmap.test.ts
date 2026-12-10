import { describe, expect, it } from "vitest";
import { dateSteps, fitStepMinutes, nextStep } from "./roadmap";

describe("fitStepMinutes", () => {
  it("scales proposed sizes to the estimate in 30-minute slots", () => {
    const fitted = fitStepMinutes([60, 120, 60], 360);
    expect(fitted.reduce((a, b) => a + b, 0)).toBe(360);
    expect(fitted.every((m) => m % 30 === 0 && m >= 30)).toBe(true);
    expect(fitted).toEqual([90, 180, 90]);
  });

  it("gives every step at least one slot even when the estimate is small", () => {
    expect(fitStepMinutes([10, 10, 10, 10], 60)).toEqual([30, 30, 30, 30]);
  });

  it("treats nonsense sizes as equal parts", () => {
    expect(fitStepMinutes([Number.NaN, -5, 0], 180)).toEqual([60, 60, 60]);
  });
});

describe("dateSteps", () => {
  const planned = [
    { date: "2026-12-11", minutes: 60 },
    { date: "2026-12-10", minutes: 60 },
    { date: "2026-12-12", minutes: 60 },
  ];

  it("dates each open step on the day its last minute is planned", () => {
    const dated = dateSteps(
      [
        { id: "a", title: "Baca", estimatedMinutes: 30, done: true },
        { id: "b", title: "Kerangka", estimatedMinutes: 90, done: false },
        { id: "c", title: "Tulis", estimatedMinutes: 60, done: false },
        { id: "d", title: "Periksa", estimatedMinutes: 60, done: false },
      ],
      planned,
    );
    expect(dated.map((step) => step.targetDate)).toEqual([null, "2026-12-11", "2026-12-12", null]);
  });

  it("finds the next open step", () => {
    expect(nextStep([{ id: "a", title: "x", estimatedMinutes: 30, done: true }, { id: "b", title: "y", estimatedMinutes: 30, done: false }])?.id).toBe("b");
    expect(nextStep([])).toBeNull();
  });
});
