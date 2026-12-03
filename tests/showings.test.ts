import { describe, expect, it } from "vitest";

import {
  bookingSchema,
  getWeatherStatus,
  isUpcoming,
} from "../lib/showings";

const validBooking = {
  city: "toronto",
  propertyAddress: "123 Example Street",
  agentName: "Alex Morgan",
  date: "2026-12-05",
  startTime: "12:00",
  endTime: "14:00",
};

describe("Showing booking validation", () => {
  it("accepts a valid booking", () => {
    expect(
      bookingSchema.safeParse(validBooking).success
    ).toBe(true);
  });

  it("rejects unsupported cities", () => {
    expect(
      bookingSchema.safeParse({
        ...validBooking,
        city: "delhi",
      }).success
    ).toBe(false);
  });

  it("rejects a short property address", () => {
    expect(
      bookingSchema.safeParse({
        ...validBooking,
        propertyAddress: "abc",
      }).success
    ).toBe(false);
  });

  it("rejects an empty agent name", () => {
    expect(
      bookingSchema.safeParse({
        ...validBooking,
        agentName: "",
      }).success
    ).toBe(false);
  });

  it("rejects invalid calendar dates", () => {
    expect(
      bookingSchema.safeParse({
        ...validBooking,
        date: "2026-02-30",
      }).success
    ).toBe(false);
  });

  it("rejects unsupported start times", () => {
    expect(
      bookingSchema.safeParse({
        ...validBooking,
        startTime: "03:00",
      }).success
    ).toBe(false);
  });

  it("rejects mismatched slot end times", () => {
    expect(
      bookingSchema.safeParse({
        ...validBooking,
        endTime: "16:00",
      }).success
    ).toBe(false);
  });

  it("rejects past showing slots", () => {
    expect(
      isUpcoming(
        "2026-12-03",
        "10:00",
        new Date("2026-12-03T17:00:00Z")
      )
    ).toBe(false);
  });

  it("accepts future showing slots", () => {
    expect(
      isUpcoming(
        "2026-12-03",
        "14:00",
        new Date("2026-12-03T17:00:00Z")
      )
    ).toBe(true);
  });
});

describe("Weather change alerts", () => {
  it("marks good weather as suitable", () => {
    expect(
      getWeatherStatus(95, 90)
    ).toBe("suitable");
  });

  it("detects deteriorating weather", () => {
    expect(
      getWeatherStatus(90, 45)
    ).toBe("worsened");
  });

  it("detects severe deterioration", () => {
    expect(
      getWeatherStatus(85, 20)
    ).toBe("worsened");
  });

  it("distinguishes originally poor conditions", () => {
    expect(
      getWeatherStatus(45, 40)
    ).toBe("poor");
  });

  it("handles unavailable forecasts", () => {
    expect(
      getWeatherStatus(90, null)
    ).toBe("unavailable");
  });

  it("does not trust stale forecasts", () => {
    expect(
      getWeatherStatus(90, 30, true)
    ).toBe("unavailable");
  });

  it("treats score 60 as acceptable", () => {
    expect(
      getWeatherStatus(90, 60)
    ).toBe("suitable");
  });

  it("detects deterioration below threshold", () => {
    expect(
      getWeatherStatus(60, 59)
    ).toBe("worsened");
  });
});
