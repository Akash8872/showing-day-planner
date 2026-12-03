import type { WeatherForecast } from "@/lib/types";
import { getWeatherDescription } from "@/lib/weather-codes";
import WeatherIcon from "./WeatherIcon";

export default function WeekForecast({
  forecast,
}: {
  forecast: WeatherForecast;
}) {
  const daily = forecast.daily;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">
        Seven-day weather outlook
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Local forecast in Toronto time
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {daily.time.map((date, index) => (
          <article
            key={date}
            className="flex flex-col items-center rounded-xl border border-slate-100 bg-slate-50 p-3 text-center"
          >
            <p className="text-sm font-semibold text-slate-700">
              {new Date(`${date}T12:00:00Z`).toLocaleDateString(
                "en-CA",
                {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  timeZone: "America/Toronto",
                }
              )}
            </p>

            <div className="my-4">
              <WeatherIcon code={daily.weather_code[index]} />
            </div>

            <p className="text-2xl font-bold text-slate-900">
              {Math.round(daily.temperature_2m_max[index])}°C
            </p>

            <p className="text-sm text-slate-500">
              Low {Math.round(daily.temperature_2m_min[index])}°C
            </p>

            <p className="mt-2 text-xs text-slate-600">
              {getWeatherDescription(daily.weather_code[index])}
            </p>

            <p className="mt-3 text-xs font-medium text-blue-700">
              {daily.precipitation_probability_max[index]}% precip.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
