"use client";

import { useCallback, useEffect, useState } from "react";

import {
  CalendarDays,
  MapPin,
  Clock,
  UserRound,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  CloudOff,
} from "lucide-react";

import { CITIES, type CityId } from "@/lib/cities";

import type {
  Recommendation,
} from "@/lib/recommendations";

import type {
  WeatherStatus,
} from "@/lib/showings";

interface Showing {
  id: string;
  city: CityId;
  propertyAddress: string;
  agentName: string;
  date: string;
  startTime: string;
  endTime: string;
  bookedScore: number;
  currentScore: number | null;
  currentForecast: Recommendation | null;
  weatherStatus: WeatherStatus;
  stale: boolean;
  forecastUpdatedAt: string | null;
}

const STATUS = {
  suitable: {
    label: "Suitable weather",
    style: "bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },

  worsened: {
    label: "Weather has worsened",
    style: "bg-red-50 text-red-800",
    icon: AlertTriangle,
  },

  poor: {
    label: "Poor weather conditions",
    style: "bg-amber-50 text-amber-800",
    icon: AlertTriangle,
  },

  unavailable: {
    label: "Current forecast unavailable",
    style: "bg-slate-100 text-slate-700",
    icon: CloudOff,
  },
};

export default function SavedShowings() {
  const [showings, setShowings] =
    useState<Showing[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadShowings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/showings", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error?.message ??
            "Unable to load showings."
        );
      }

      setShowings(result.data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load showings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadShowings();
    }, 0);

    function refresh() {
      void loadShowings();
    }

    window.addEventListener(
      "showings-updated",
      refresh
    );

    return () => {
      window.clearTimeout(timer);

      window.removeEventListener(
        "showings-updated",
        refresh
      );
    };
  }, [loadShowings]);

  const warnings = showings.filter(
    (showing) => showing.weatherStatus === "worsened"
  ).length;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Upcoming showings
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Saved appointments and current weather alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadShowings}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {loading && (
        <p role="status" className="mt-6 text-sm text-slate-500">
          Loading saved showings...
        </p>
      )}

      {error && (
        <div role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}

          <button
            type="button"
            onClick={loadShowings}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && showings.length === 0 && (
        <div className="mt-5 rounded-xl bg-slate-50 p-8 text-center">
          <CalendarDays
            size={36}
            className="mx-auto text-slate-400"
          />

          <p className="mt-3 font-semibold text-slate-700">
            No upcoming showings
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Select a recommended time and save your
            first property showing.
          </p>
        </div>
      )}

      {!loading && !error && warnings > 0 && (
        <div role="alert" className="mt-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <AlertTriangle size={22} />

          <p className="text-sm font-semibold">
            {warnings} showing(s) need attention
            because weather conditions have worsened.
          </p>
        </div>
      )}

      {!loading && !error && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {showings.map((showing) => {
            const status =
              STATUS[showing.weatherStatus];

            const StatusIcon = status.icon;

            return (
              <article
                key={showing.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <h3 className="break-words font-bold text-slate-900">
                  {showing.propertyAddress}
                </h3>

                <div className="mt-3 space-y-2 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <MapPin size={16} />
                    {CITIES[showing.city].name}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {showing.date}
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock size={16} />
                    {showing.startTime} - {showing.endTime}
                    {" "}Toronto time
                  </p>

                  <p className="flex items-center gap-2">
                    <UserRound size={16} />
                    {showing.agentName}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">
                      Original score
                    </p>

                    <p className="text-2xl font-bold">
                      {showing.bookedScore}/100
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">
                      Current score
                    </p>

                    <p className="text-2xl font-bold">
                      {showing.currentScore === null
                        ? "N/A"
                        : `${showing.currentScore}/100`}
                    </p>
                  </div>
                </div>

                <div className={`mt-4 flex items-center gap-2 rounded-lg p-3 text-sm font-semibold ${status.style}`}>
                  <StatusIcon size={18} />
                  {status.label}
                </div>

                {showing.currentForecast && (
                  <div className="mt-3 text-sm text-slate-600">
                    <p className="font-medium">
                      {showing.currentForecast.weatherDescription}
                    </p>

                    <p className="mt-1">
                      {showing.currentForecast.reasons.join(". ")}
                    </p>
                  </div>
                )}

                {showing.weatherStatus === "worsened" && (
                  <p className="mt-3 text-sm font-medium text-red-700">
                    Consider rescheduling this showing.
                  </p>
                )}

                {showing.stale && (
                  <p className="mt-3 text-xs text-slate-500">
                    A fresh forecast is not currently
                    available. Check again later.
                  </p>
                )}

                {showing.forecastUpdatedAt && (
                  <p className="mt-3 text-xs text-slate-500">
                    Forecast updated:{" "}
                    {new Date(
                      showing.forecastUpdatedAt
                    ).toLocaleString("en-CA", {
                      timeZone: "America/Toronto",
                    })}
                    {" "}ET
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
