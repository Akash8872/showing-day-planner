import { describe, expect, it } from "vitest";
import { canUseStaleForecast } from "../lib/cache-rules";

const now = Date.parse("2026-12-05T15:00:00Z");
const today = "2026-12-05";

const dates = [
  "2026-12-05",
  "2026-12-06",
  "2026-12-07",
];

describe("Stale weather cache eligibility", () => {
  it("accepts a recent cached forecast", () => {
    expect(
      canUseStaleForecast(
        "2026-12-05T13:00:00Z",
        dates,
        today,
        now
      )
    ).toBe(true);
  });

  it("rejects forecasts older than 24 hours", () => {
    expect(
      canUseStaleForecast(
        "2026-12-04T14:00:00Z",
        dates,
        today,
        now
      )
    ).toBe(false);
  });

  it("rejects forecasts missing today's date", () => {
    expect(
      canUseStaleForecast(
        "2026-12-05T13:00:00Z",
        ["2026-12-06"],
        today,
        now
      )
    ).toBe(false);
  });

  it("rejects invalid timestamps", () => {
    expect(
      canUseStaleForecast(
        "invalid-date",
        dates,
        today,
        now
      )
    ).toBe(false);
  });

  it("rejects future timestamps", () => {
    expect(
      canUseStaleForecast(
        "2026-12-05T16:00:00Z",
        dates,
        today,
        now
      )
    ).toBe(false);
  });
});
