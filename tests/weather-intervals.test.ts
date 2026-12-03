import { describe, expect, it } from "vitest";
import { getPrecipitationIndices } from "../lib/weather-intervals";

const times = [
  "2026-12-05T09:00",
  "2026-12-05T10:00",
  "2026-12-05T11:00",
  "2026-12-05T12:00",
  "2026-12-05T13:00",
  "2026-12-05T14:00",
];

describe("Precipitation interval alignment", () => {
  it("includes the final hour of a showing", () => {
    expect(
      getPrecipitationIndices(
        times,
        "2026-12-05",
        "10:00",
        "12:00"
      )
    ).toEqual([2, 3]);
  });

  it("excludes rain before the showing", () => {
    const rain = [0, 20, 0, 0, 0, 0];

    const indexes = getPrecipitationIndices(
      times,
      "2026-12-05",
      "10:00",
      "12:00"
    );

    const total = indexes.reduce(
      (sum, i) => sum + rain[i],
      0
    );

    expect(total).toBe(0);
  });

  it("includes rain during the final hour", () => {
    const rain = [0, 0, 0, 12, 0, 0];

    const indexes = getPrecipitationIndices(
      times,
      "2026-12-05",
      "10:00",
      "12:00"
    );

    const total = indexes.reduce(
      (sum, i) => sum + rain[i],
      0
    );

    expect(total).toBe(12);
  });

  it("handles afternoon showing slots", () => {
    expect(
      getPrecipitationIndices(
        times,
        "2026-12-05",
        "12:00",
        "14:00"
      )
    ).toEqual([4, 5]);
  });

  it("excludes hours from another date", () => {
    expect(
      getPrecipitationIndices(
        times,
        "2026-12-06",
        "10:00",
        "12:00"
      )
    ).toEqual([]);
  });
});
