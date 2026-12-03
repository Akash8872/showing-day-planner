import type { CityId } from "./cities";

export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
  precipitation: number[];
  snowfall: number[];
  weather_code: number[];
  wind_speed_10m: number[];
  wind_gusts_10m: number[];
  is_day: number[];
}

export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: number[];
  sunrise: string[];
  sunset: string[];
}

export interface WeatherForecast {
  latitude: number;
  longitude: number;
  timezone: string;
  hourly: HourlyWeather;
  daily: DailyWeather;
}

export interface WeatherResult {
  city: CityId;
  cityName: string;
  forecast: WeatherForecast;
  fetchedAt: string;
  cached: boolean;
  stale: boolean;
}
