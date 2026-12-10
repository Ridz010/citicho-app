import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/routes";
import {
  deadlineInputSchema,
  dueDateProblem,
  hoursToMinutes,
  profileInputSchema,
} from "./validation";

describe("hoursToMinutes", () => {
  it("rounds to the nearest 30-minute slot", () => {
    expect(hoursToMinutes(6)).toBe(360);
    expect(hoursToMinutes(1.2)).toBe(60);
    expect(hoursToMinutes(1.3)).toBe(90);
  });
});

describe("deadlineInputSchema", () => {
  it("accepts a typed form", () => {
    const result = deadlineInputSchema.safeParse({
      title: "  Laporan Basis Data ",
      dueDate: "2026-12-12",
      estimatedHours: "6",
    });
    expect(result.success && result.data).toEqual({
      title: "Laporan Basis Data",
      dueDate: "2026-12-12",
      estimatedHours: 6,
      difficulty: 3,
      description: "",
    });
  });

  it("accepts a difficulty and rejects one out of range", () => {
    const base = { title: "Esai", dueDate: "2026-12-12", estimatedHours: "2" };
    expect(deadlineInputSchema.safeParse({ ...base, difficulty: "5" }).data?.difficulty).toBe(5);
    expect(deadlineInputSchema.safeParse({ ...base, difficulty: "6" }).success).toBe(false);
  });

  it("returns error codes for bad input", () => {
    const result = deadlineInputSchema.safeParse({
      title: " ",
      dueDate: "2026-13-01",
      estimatedHours: "0",
    });
    expect(result.success).toBe(false);
    const codes = result.error?.issues.map((issue) => issue.message);
    expect(codes).toEqual(["required", "invalid_date", "too_small"]);
  });
});

describe("dueDateProblem", () => {
  it("keeps new deadlines between today and a year ahead", () => {
    expect(dueDateProblem("2026-12-09", "2026-12-10")).toBe("in_past");
    expect(dueDateProblem("2026-12-10", "2026-12-10")).toBeNull();
    expect(dueDateProblem("2028-01-01", "2026-12-10")).toBe("too_far");
  });

  it("lets an existing deadline keep its past date", () => {
    expect(dueDateProblem("2026-12-01", "2026-12-10", "2026-12-01")).toBeNull();
  });
});

describe("profileInputSchema", () => {
  it("deduplicates and sorts work days", () => {
    const result = profileInputSchema.parse({
      displayName: "Rani",
      weeklyHours: "16",
      workDays: ["3", "1", "3"],
    });
    expect(result.workDays).toEqual([1, 3]);
  });

  it("rejects an empty week", () => {
    const result = profileInputSchema.safeParse({
      displayName: "Rani",
      weeklyHours: 16,
      workDays: [],
    });
    expect(result.success).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("allows only paths inside the app", () => {
    expect(safeNextPath("/dashboard/schedule")).toBe("/dashboard/schedule");
    expect(safeNextPath("/dashboard?week=2")).toBe("/dashboard?week=2");
    expect(safeNextPath("https://evil.example")).toBe("/dashboard");
    expect(safeNextPath("//evil.example")).toBe("/dashboard");
    expect(safeNextPath("/dashboardevil")).toBe("/dashboard");
    expect(safeNextPath(null)).toBe("/dashboard");
  });
});
