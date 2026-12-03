import { describe, expect, it } from "vitest";
import {
  scoreConditions,
  getSuitability,
  generateRecommendations,
  type SlotConditions,
} from "../lib/recommendations";
import { isFutureSlot } from "../lib/timezone";
import { isValidCity } from "../lib/cities";
import type { WeatherForecast } from "../lib/types";

const goodWeather: SlotConditions = {
  temperature: 20,
  minTemperature: 19,
  maxTemperature: 21,
  precipitationProbability: 5,
  precipitation: 0,
  snowfall: 0,
  windSpeed: 10,
  windGusts: 15,
  daylight: true,
  weatherCodes: [0, 0],
};

describe("Weather recommendation engine", () => {
  it("scores ideal weather as 100", () => {
    const result = scoreConditions(goodWeather);
    expect(result.score).toBe(100);
    expect(result.suitability).toBe("Excellent");
  });

  it("penalizes moderate precipitation risk", () => {
    const result = scoreConditions({
      ...goodWeather,
      precipitationProbability: 45,
    });
    expect(result.score).toBe(85);
  });

  it("penalizes high precipitation risk", () => {
    const result = scoreConditions({
      ...goodWeather,
      precipitationProbability: 85,
    });
    expect(result.score).toBe(65);
  });

  it("penalizes snowfall", () => {
    const result = scoreConditions({
      ...goodWeather,
      snowfall: 2,
    });
    expect(result.score).toBe(70);
  });

  it("penalizes strong wind", () => {
    const result = scoreConditions({
      ...goodWeather,
      windSpeed: 45,
    });
    expect(result.score).toBe(70);
  });

  it("penalizes freezing temperatures", () => {
    const result = scoreConditions({
      ...goodWeather,
      temperature: -5,
      minTemperature: -6,
      maxTemperature: -4,
    });
    expect(result.score).toBe(80);
  });

  it("penalizes limited daylight", () => {
    const result = scoreConditions({
      ...goodWeather,
      daylight: false,
    });
    expect(result.score).toBe(85);
  });

  it("caps hazardous weather at 39", () => {
    const result = scoreConditions({
      ...goodWeather,
      weatherCodes: [95, 95],
    });
    expect(result.score).toBeLessThanOrEqual(39);
    expect(result.suitability).toBe("Avoid");
  });

  it("never returns a negative score", () => {
    const result = scoreConditions({
      ...goodWeather,
      precipitationProbability: 100,
      precipitation: 10,
      snowfall: 5,
      minTemperature: -10,
      windSpeed: 60,
      daylight: false,
      weatherCodes: [95],
    });
    expect(result.score).toBe(0);
  });

  it("classifies score boundaries correctly", () => {
    expect(getSuitability(80)).toBe("Excellent");
    expect(getSuitability(79)).toBe("Acceptable");
    expect(getSuitability(60)).toBe("Acceptable");
    expect(getSuitability(59)).toBe("Poor");
    expect(getSuitability(40)).toBe("Poor");
    expect(getSuitability(39)).toBe("Avoid");
  });

  it("excludes past slots using Toronto time", () => {
    const now = new Date("2026-12-03T17:00:00Z");

    expect(
      isFutureSlot("2026-12-03", "10:00", now)
    ).toBe(false);

    expect(
      isFutureSlot("2026-12-03", "14:00", now)
    ).toBe(true);
  });

  it("rejects unsupported cities", () => {
    expect(isValidCity("toronto")).toBe(true);
    expect(isValidCity("delhi")).toBe(false);
    expect(isValidCity("__proto__")).toBe(false);
  });

  it("ranks future slots and penalizes early sunset", () => {
    const date = "2026-12-03";

    const time = Array.from(
      { length: 24 },
      (_, i) => `${date}T${String(i).padStart(2, "0")}:00`
    );

    const fill = (value: number) =>
      Array(24).fill(value);

    const forecast: WeatherForecast = {
      latitude: 43.65,
      longitude: -79.38,
      timezone: "America/Toronto",
      hourly: {
        time,
        temperature_2m: fill(20),
        precipitation_probability: fill(5),
        precipitation: fill(0),
        snowfall: fill(0),
        weather_code: fill(0),
        wind_speed_10m: fill(10),
        wind_gusts_10m: fill(15),
        is_day: fill(1),
      },
      daily: {
        time: [date],
        weather_code: [0],
        temperature_2m_max: [20],
        temperature_2m_min: [20],
        precipitation_probability_max: [5],
        sunrise: [`${date}T07:30`],
        sunset: [`${date}T16:40`],
      },
    };

    const result = generateRecommendations(
      forecast,
      new Date("2026-12-03T17:00:00Z")
    );

    expect(result).toHaveLength(2);
    expect(result[0].startTime).toBe("14:00");
    expect(result[0].score).toBe(100);
    expect(result[1].score).toBe(85);
  });
});
