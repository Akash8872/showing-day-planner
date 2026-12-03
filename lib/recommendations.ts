import { getPrecipitationIndices } from "./weather-intervals";
import type { WeatherForecast } from "./types";
import { isFutureSlot } from "./timezone";
import {
  getWeatherDescription,
  isHazardousWeather,
} from "./weather-codes";

export const SHOWING_SLOTS = [
  { start: "10:00", end: "12:00", label: "10 AM - 12 PM" },
  { start: "12:00", end: "14:00", label: "12 PM - 2 PM" },
  { start: "14:00", end: "16:00", label: "2 PM - 4 PM" },
  { start: "16:00", end: "18:00", label: "4 PM - 6 PM" },
] as const;

export type Suitability =
  | "Excellent"
  | "Acceptable"
  | "Poor"
  | "Avoid";

export interface SlotConditions {
  temperature: number;
  minTemperature: number;
  maxTemperature: number;
  precipitationProbability: number;
  precipitation: number;
  snowfall: number;
  windSpeed: number;
  windGusts: number;
  daylight: boolean;
  weatherCodes: number[];
}

export interface Recommendation {
  date: string;
  startTime: string;
  endTime: string;
  label: string;
  score: number;
  suitability: Suitability;
  reasons: string[];
  conditions: SlotConditions;
  weatherDescription: string;
}

export function getSuitability(
  score: number
): Suitability {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Acceptable";
  if (score >= 40) return "Poor";
  return "Avoid";
}

export function scoreConditions(
  conditions: SlotConditions
) {
  let score = 100;
  const reasons: string[] = [];

  if (conditions.precipitationProbability >= 60) {
    score -= 35;
    reasons.push("High chance of precipitation");
  } else if (
    conditions.precipitationProbability >= 30
  ) {
    score -= 15;
    reasons.push("Moderate chance of precipitation");
  }

  if (conditions.precipitation > 0) {
    score -= 15;
    reasons.push("Measurable precipitation expected");
  }

  if (conditions.snowfall > 0) {
    score -= 30;
    reasons.push("Snowfall expected during showing");
  }

  if (conditions.windSpeed >= 40) {
    score -= 30;
    reasons.push("Strong winds expected");
  } else if (conditions.windSpeed >= 25) {
    score -= 15;
    reasons.push("Moderate winds expected");
  }

  if (conditions.minTemperature < 0) {
    score -= 20;
    reasons.push("Freezing outdoor temperatures");
  } else if (conditions.minTemperature < 10) {
    score -= 10;
    reasons.push("Cool outdoor temperatures");
  }

  if (conditions.maxTemperature > 30) {
    score -= 15;
    reasons.push("Hot outdoor temperatures");
  }

  if (!conditions.daylight) {
    score -= 15;
    reasons.push("Limited natural daylight");
  }

  if (
    conditions.weatherCodes.some(isHazardousWeather) ||
    conditions.windGusts >= 60
  ) {
    score = Math.min(score, 39);
    reasons.push("Potentially hazardous weather");
  }

  if (reasons.length === 0) {
    reasons.push(
      "Comfortable weather with low precipitation risk"
    );
  }

  score = Math.max(0, Math.min(100, score));

  return {
    score,
    suitability: getSuitability(score),
    reasons,
  };
}

export function generateRecommendations(
  forecast: WeatherForecast,
  now: Date = new Date()
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const hourly = forecast.hourly;

  for (const date of forecast.daily.time) {
    for (const slot of SHOWING_SLOTS) {
      if (!isFutureSlot(date, slot.start, now)) {
        continue;
      }

      const start = `${date}T${slot.start}`;
      const end = `${date}T${slot.end}`;

      const indexes = hourly.time
        .map((time, index) => ({ time, index }))
        .filter(
          ({ time }) => time >= start && time < end
        )
        .map(({ index }) => index);

      if (indexes.length !== 2) continue;

      const precipitationIndices =
        getPrecipitationIndices(
          hourly.time,
          date,
          slot.start,
          slot.end
        );

      if (precipitationIndices.length !== 2) {
        continue;
      }

      const temperatures = indexes.map(
        (i) => hourly.temperature_2m[i]
      );

      const weatherCodes = indexes.map(
        (i) => hourly.weather_code[i]
      );

      const dailyIndex =
        forecast.daily.time.indexOf(date);

      const conditions: SlotConditions = {
        temperature: Math.round(
          temperatures.reduce((a, b) => a + b, 0) /
            temperatures.length
        ),

        minTemperature: Math.min(...temperatures),
        maxTemperature: Math.max(...temperatures),

        precipitationProbability: Math.max(
          ...precipitationIndices.map(
            (i) => hourly.precipitation_probability[i]
          )
        ),

        precipitation: precipitationIndices.reduce(
          (total, i) =>
            total + hourly.precipitation[i],
          0
        ),

        snowfall: precipitationIndices.reduce(
          (total, i) =>
            total + hourly.snowfall[i],
          0
        ),

        windSpeed: Math.max(
          ...indexes.map(
            (i) => hourly.wind_speed_10m[i]
          )
        ),

        windGusts: Math.max(
          ...indexes.map(
            (i) => hourly.wind_gusts_10m[i]
          )
        ),

        daylight:
          indexes.every(
            (i) => hourly.is_day[i] === 1
          ) &&
          start >= forecast.daily.sunrise[dailyIndex] &&
          end <= forecast.daily.sunset[dailyIndex],

        weatherCodes,
      };

      const result = scoreConditions(conditions);

      const representativeCode =
        weatherCodes.find(isHazardousWeather) ??
        Math.max(...weatherCodes);

      recommendations.push({
        date,
        startTime: slot.start,
        endTime: slot.end,
        label: slot.label,
        ...result,
        conditions,
        weatherDescription:
          getWeatherDescription(representativeCode),
      });
    }
  }

  return recommendations.sort(
    (a, b) =>
      b.score - a.score ||
      a.date.localeCompare(b.date) ||
      a.startTime.localeCompare(b.startTime)
  );
}
