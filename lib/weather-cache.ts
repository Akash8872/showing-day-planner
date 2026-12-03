import "server-only";

import { CITIES, type CityId } from "./cities";
import { fetchWeather } from "./weather";
import { getSupabase } from "./supabase";
import { getTorontoDate } from "./timezone";

import type {
  WeatherForecast,
  WeatherResult,
} from "./types";

const CACHE_DURATION = 60 * 60 * 1000;
const MAX_STALE_AGE = 24 * 60 * 60 * 1000;

interface CacheRecord {
  city: CityId;
  forecast_data: WeatherForecast;
  fetched_at: string;
  expires_at: string;
}

function fromCache(
  record: CacheRecord,
  stale: boolean
): WeatherResult {
  return {
    city: record.city,
    cityName: CITIES[record.city].name,
    forecast: record.forecast_data,
    fetchedAt: new Date(record.fetched_at).toISOString(),
    cached: true,
    stale,
  };
}

export async function getWeather(
  city: CityId
): Promise<WeatherResult> {
  let cached: CacheRecord | null = null;

  try {
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("weather_cache")
      .select("*")
      .eq("city", city)
      .maybeSingle();

    if (error) {
      throw error;
    }

    cached = data as CacheRecord | null;

    if (
      cached &&
      new Date(cached.expires_at).getTime() > Date.now() &&
      cached.forecast_data.daily.time[0] === getTorontoDate()
    ) {
      return fromCache(cached, false);
    }
  } catch (error) {
    console.error("Weather cache read failed:", error);
  }

  try {
    const weather = await fetchWeather(city);

    try {
      const supabase = getSupabase();

      const expiresAt = new Date(
        new Date(weather.fetchedAt).getTime() +
          CACHE_DURATION
      ).toISOString();

      const { error } = await supabase
        .from("weather_cache")
        .upsert(
          {
            city,
            forecast_data: weather.forecast,
            fetched_at: weather.fetchedAt,
            expires_at: expiresAt,
          },
          {
            onConflict: "city",
          }
        );

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Weather cache write failed:", error);
    }

    return weather;
  } catch (error) {
    if (
      cached &&
      Date.now() -
        new Date(cached.fetched_at).getTime() <= MAX_STALE_AGE &&
      cached.forecast_data.daily.time.includes(
        getTorontoDate()
      )
    ) {
      return fromCache(cached, true);
    }

    throw error;
  }
}

