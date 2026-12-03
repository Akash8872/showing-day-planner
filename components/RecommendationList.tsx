"use client";

import { useState } from "react";
import type { Recommendation } from "@/lib/recommendations";
import ScoreBadge from "./ScoreBadge";

export default function RecommendationList({
  recommendations,
  onSelect,
}: {
  recommendations: Recommendation[];
  onSelect: (slot: Recommendation) => void;
}) {
  const [showAll, setShowAll] = useState(false);

  const visible = showAll
    ? recommendations
    : recommendations.slice(0, 6);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">
        Ranked showing times
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        {recommendations.length} future slots ranked by weather suitability.
      </p>

      {recommendations.length === 0 && (
        <p className="mt-5 rounded-xl bg-slate-50 p-4 text-slate-600">
          No future showing slots are currently available.
        </p>
      )}

      <div className="mt-5 space-y-3">
        {visible.map((slot, index) => (
          <article
            key={`${slot.date}-${slot.startTime}`}
            className="rounded-xl border border-slate-200 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-teal-700">
                  RANK #{index + 1}
                </p>

                <p className="mt-1 font-bold text-slate-900">
                  {slot.date} | {slot.label}
                </p>

                <p className="text-sm text-slate-500">
                  {slot.weatherDescription}
                </p>
              </div>

              <ScoreBadge
                score={slot.score}
                suitability={slot.suitability}
              />
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  slot.score >= 80
                    ? "bg-emerald-500"
                    : slot.score >= 60
                    ? "bg-lime-500"
                    : slot.score >= 40
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${slot.score}%` }}
              />
            </div>

            <p className="mt-3 text-sm text-slate-600">
              {slot.reasons.join(". ")}.
            </p>

            <button
              type="button"
              onClick={() => onSelect(slot)}
              className="mt-3 rounded-lg border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50"
            >
              Select showing
            </button>
          </article>
        ))}
      </div>

      {recommendations.length > 6 && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="mt-5 w-full rounded-xl bg-slate-100 p-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          {showAll
            ? "Show fewer recommendations"
            : `View all ${recommendations.length} recommendations`}
        </button>
      )}
    </section>
  );
}
