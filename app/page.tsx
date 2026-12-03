"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  RefreshCw,
  CloudRain,
  Thermometer,
  Wind,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";

import { CITIES, type CityId } from "@/lib/cities";
import type { WeatherResult } from "@/lib/types";
import type { Recommendation } from "@/lib/recommendations";

import ScoreBadge from "@/components/ScoreBadge";
import WeekForecast from "@/components/WeekForecast";
import RecommendationList from "@/components/RecommendationList";

interface DashboardData extends WeatherResult {
  recommendations: Recommendation[];
  bestSlot: Recommendation | null;
  totalSlots: number;
  rankedDays: {
    date: string;
    bestSlot: Recommendation | null;
    availableSlots: number;
  }[];
}

export default function Home() {
  const [city, setCity] = useState<CityId>("toronto");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [selected, setSelected] =
    useState<Recommendation | null>(null);

  const [address, setAddress] = useState("");
  const [agent, setAgent] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadWeather() {
      setLoading(true);
      setError("");
      setData(null);
      setSelected(null);

      try {
        const response = await fetch(
          `/api/weather?city=${city}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.error?.message ||
              "Unable to retrieve weather forecast."
          );
        }

        if (!controller.signal.aborted) {
          setData(result.data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "An unexpected error occurred."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadWeather();

    return () => controller.abort();
  }, [city, refresh]);

  function selectSlot(slot: Recommendation) {
    setSelected(slot);

    document
      .getElementById("booking-form")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const best = data?.bestSlot;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-500 p-3">
              <CalendarDays size={24} />
            </div>

            <div>
              <p className="text-lg font-bold">
                Showing Day Planner
              </p>
              <p className="text-xs text-slate-400">
                Weather-powered real estate planning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Clock size={16} />
            America/Toronto
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">

        <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-teal-900 p-6 text-white sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-300">
            Greater Toronto Area
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            Plan smarter. Show better.
          </h1>

          <p className="mt-4 max-w-2xl text-slate-300">
            Find the best time to show a property using
            seven-day weather forecasts and transparent
            weather suitability recommendations.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">

            <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-slate-900">
              <MapPin size={20} className="text-teal-700" />

              <select
                aria-label="Select GTA city"
                value={city}
                onChange={(event) =>
                  setCity(event.target.value as CityId)
                }
                className="bg-white font-semibold outline-none"
              >
                {Object.entries(CITIES).map(([id, item]) => (
                  <option key={id} value={id}>
                    {item.name}, Ontario
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => setRefresh((value) => value + 1)}
              className="flex items-center gap-2 rounded-xl border border-white/30 px-4 py-3 font-semibold hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
              Refresh forecast
            </button>

          </div>
        </section>

        {loading && (
          <section
            role="status"
            className="rounded-2xl border bg-white p-10 text-center"
          >
            <RefreshCw
              className="mx-auto animate-spin text-teal-600"
              size={32}
            />
            <p className="mt-4 font-semibold">
              Loading weather forecast...
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Calculating the best showing times.
            </p>
          </section>
        )}

        {error && (
          <section
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <div className="flex items-center gap-3 text-red-800">
              <AlertCircle />
              <h2 className="font-bold">
                Weather forecast unavailable
              </h2>
            </div>

            <p className="mt-3 text-sm text-red-700">
              {error}
            </p>

            <button
              onClick={() => setRefresh((value) => value + 1)}
              className="mt-4 rounded-lg bg-red-700 px-5 py-2 font-semibold text-white"
            >
              Try again
            </button>
          </section>
        )}

        {data && !loading && (
          <>
            <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
              <span>
                Weather source: Open-Meteo
              </span>

              <span>
                Updated:{" "}
                {new Date(data.fetchedAt).toLocaleString(
                  "en-CA",
                  { timeZone: "America/Toronto" }
                )}{" "}
                Toronto time
              </span>
            </div>

            {data.stale && (
              <div role="alert" className="rounded-xl bg-amber-100 p-4 text-sm text-amber-900">
                Showing an older cached forecast.
                Conditions may have changed.
              </div>
            )}

            {best ? (
              <section className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-5">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
                      Best available showing
                    </p>

                    <h2 className="mt-3 text-3xl font-bold">
                      {best.date}
                    </h2>

                    <p className="mt-2 text-xl text-slate-600">
                      {best.label}
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      {data.cityName}, Ontario
                    </p>
                  </div>

                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-8 border-teal-500 bg-teal-50">
                    <span className="text-3xl font-bold text-teal-800">
                      {best.score}
                    </span>
                    <span className="text-xs text-teal-700">
                      out of 100
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <ScoreBadge
                    score={best.score}
                    suitability={best.suitability}
                  />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Thermometer className="text-orange-500" />
                    <p className="mt-2 text-xs text-slate-500">
                      Temperature
                    </p>
                    <p className="text-xl font-bold">
                      {best.conditions.temperature}°C
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <CloudRain className="text-blue-500" />
                    <p className="mt-2 text-xs text-slate-500">
                      Precipitation probability
                    </p>
                    <p className="text-xl font-bold">
                      {best.conditions.precipitationProbability}%
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Wind className="text-slate-500" />
                    <p className="mt-2 text-xs text-slate-500">
                      Maximum wind speed
                    </p>
                    <p className="text-xl font-bold">
                      {best.conditions.windSpeed} km/h
                    </p>
                  </div>

                </div>

                <h3 className="mt-6 font-bold">
                  Why this showing time?
                </h3>

                <div className="mt-3 space-y-2">
                  {best.reasons.map((reason) => (
                    <div
                      key={reason}
                      className="flex items-center gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 size={16} className="shrink-0 text-teal-600" />
                      {reason}
                    </div>
                  ))}
                </div>

                {best.score < 60 && (
                  <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    Even the highest-ranked slot has poor
                    weather suitability. Consider another day.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => selectSlot(best)}
                  className="mt-6 rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800"
                >
                  Select this showing
                </button>
              </section>
            ) : (
              <section className="rounded-xl border bg-white p-6">
                No future showing slots are available.
              </section>
            )}

            <WeekForecast forecast={data.forecast} />

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-bold">
                Ranked showing days
              </h2>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.rankedDays.map((day, index) => (
                  <article
                    key={day.date}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <p className="text-xs font-semibold text-teal-700">
                      DAY RANK #{index + 1}
                    </p>

                    <p className="mt-2 font-bold">
                      {day.date}
                    </p>

                    <p className="my-2 text-sm text-slate-500">
                      {day.bestSlot?.label || "No future slots"}
                    </p>

                    {day.bestSlot && (
                      <ScoreBadge
                        score={day.bestSlot.score}
                        suitability={day.bestSlot.suitability}
                      />
                    )}
                  </article>
                ))}
              </div>
            </section>

            <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">

              <RecommendationList
                recommendations={data.recommendations}
                onSelect={selectSlot}
              />

              <section
                id="booking-form"
                className="scroll-mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-xl font-bold">
                  Plan a property showing
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Select a recommended time and enter
                  your property details.
                </p>

                <div className="mt-5 space-y-4">

                  <label className="block text-sm font-medium">
                    Property address
                    <input
                      value={address}
                      onChange={(event) =>
                        setAddress(event.target.value)
                      }
                      placeholder="123 Example Street"
                      maxLength={250}
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-600"
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Agent name
                    <input
                      value={agent}
                      onChange={(event) =>
                        setAgent(event.target.value)
                      }
                      placeholder="Enter agent name"
                      maxLength={100}
                      className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-600"
                    />
                  </label>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-500">
                      SELECTED SHOWING
                    </p>

                    {selected ? (
                      <>
                        <p className="mt-2 font-bold">
                          {selected.date}
                        </p>
                        <p className="mb-3 text-sm text-slate-600">
                          {selected.label}
                        </p>
                        <ScoreBadge
                          score={selected.score}
                          suitability={selected.suitability}
                        />
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-slate-500">
                        Select a time from the recommendations.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled
                    className="w-full rounded-xl bg-slate-400 py-3 font-semibold text-white"
                  >
                    Save showing
                  </button>

                  <p className="text-xs text-slate-500">
                    Saving will be enabled when database
                    integration is completed.
                  </p>

                </div>
              </section>

            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold">
                Upcoming showings
              </h2>

              <div className="mt-5 rounded-xl bg-slate-50 p-8 text-center">
                <CalendarDays
                  size={36}
                  className="mx-auto text-slate-400"
                />

                <p className="mt-3 font-semibold text-slate-600">
                  Database integration pending
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Saved showings and weather change alerts
                  will appear here.
                </p>
              </div>
            </section>

          </>
        )}

        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
          Showing Day Planner | Weather data by Open-Meteo.
          Suitability scores are planning guidance,
          not weather safety guarantees.
        </footer>

      </div>
    </main>
  );
}
