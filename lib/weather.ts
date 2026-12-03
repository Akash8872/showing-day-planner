import { z } from "zod";
import { CITIES, TIMEZONE, type CityId } from "./cities";
import type { WeatherResult } from "./types";

const WEATHER_API =
  "https://api.open-meteo.com/v1/forecast";

const numbers = z.array(z.number());

const forecastSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.string(),

  hourly: z.object({
    time: z.array(z.string()),
    temperature_2m: numbers,
    precipitation_probability: numbers,
    precipitation: numbers,
    snowfall: numbers,
    weather_code: numbers,
    wind_speed_10m: numbers,
    wind_gusts_10m: numbers,
    is_day: numbers,
  }),

  daily: z.object({
    time: z.array(z.string()),
    weather_code: numbers,
    temperature_2m_max: numbers,
    temperature_2m_min: numbers,
    precipitation_probability_max: numbers,
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
  }),
});

export async function fetchWeather(
  city: CityId
): Promise<WeatherResult> {
  const location = CITIES[city];

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),

    hourly: [
      "temperature_2m",
      "precipitation_probability",
      "precipitation",
      "snowfall",
      "weather_code",
      "wind_speed_10m",
      "wind_gusts_10m",
      "is_day",
    ].join(","),

    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
      "sunrise",
      "sunset",
    ].join(","),

    timezone: TIMEZONE,
    forecast_days: "7",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm",
  });

  const response = await fetch(
    `${WEATHER_API}?${params.toString()}`,
    {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    }
  );

  if (response.status === 429) {
    throw new Error(
      "Weather provider rate limit reached. Please try again later."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Weather provider returned HTTP ${response.status}`
    );
  }

  const result = forecastSchema.safeParse(
    await response.json()
  );

  if (!result.success) {
    throw new Error("Invalid weather provider response");
  }

  const { hourly, daily } = result.data;

  if (
    hourly.time.length === 0 ||
    daily.time.length !== 7 ||
    Object.values(hourly).some(
      (values) => values.length !== hourly.time.length
    ) ||
    Object.values(daily).some(
      (values) => values.length !== daily.time.length
    )
  ) {
    throw new Error("Incomplete weather forecast");
  }

  return {
    city,
    cityName: location.name,
    forecast: result.data,
    fetchedAt: new Date().toISOString(),
    cached: false,
    stale: false,
  };
}

