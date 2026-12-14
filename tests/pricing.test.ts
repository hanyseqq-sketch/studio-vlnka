import { describe, expect, it } from "vitest";
import {
  addDaysISO,
  buildSlots,
  daysBetween,
  isValidISODate,
  makeAppointmentCode,
  minToTime,
  timeToMin,
  todayISO,
} from "../server/pricing.js";

describe("salon appointment scheduling helpers", () => {
  it("parses and formats appointment times", () => {
    expect(timeToMin("09:30")).toBe(570);
    expect(timeToMin("24:00")).toBeNull();
    expect(timeToMin("9:30")).toBeNull();
    expect(minToTime(570)).toBe("09:30");
  });

  it("uses valid ISO dates and advances dates without local-time drift", () => {
    expect(isValidISODate("2026-02-28")).toBe(true);
    expect(isValidISODate("2026-02-30")).toBe(false);
    expect(addDaysISO("2026-02-28", 1)).toBe("2026-03-01");
    expect(daysBetween("2026-02-28", "2026-03-03")).toBe(3);
    expect(isValidISODate(todayISO())).toBe(true);
  });

  it("builds slots after lead time and excludes appointments that overlap", () => {
    const slots = buildSlots({
      window: { startMin: 540, endMin: 720 },
      durationMin: 60,
      stepMin: 30,
      busy: [{ startMin: 600, endMin: 660 }],
      earliestStartMin: 570,
    });

    expect(slots).toEqual([{ time: "11:00", startMin: 660, endMin: 720 }]);
  });

  it("creates long, high-entropy salon appointment codes", () => {
    const codes = Array.from({ length: 100 }, makeAppointmentCode);
    expect(codes.every((code) => /^VLN-[A-F0-9]{16}$/.test(code))).toBe(true);
    expect(new Set(codes).size).toBe(codes.length);
  });
});
