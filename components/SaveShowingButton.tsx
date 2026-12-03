"use client";

import { useState } from "react";
import { CalendarCheck, LoaderCircle } from "lucide-react";

import type { CityId } from "@/lib/cities";
import type { Recommendation } from "@/lib/recommendations";

interface Props {
  city: CityId;
  selected: Recommendation | null;
  address: string;
  agent: string;
  stale: boolean;
}

export default function SaveShowingButton({
  city,
  selected,
  address,
  agent,
  stale,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const disabled =
    saving ||
    !selected ||
    address.trim().length < 5 ||
    agent.trim().length < 2 ||
    stale;

  async function saveShowing() {
    if (disabled || !selected) return;

    setSaving(true);
    setMessage("");
    setFailed(false);

    try {
      const response = await fetch("/api/showings", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          city,
          propertyAddress: address,
          agentName: agent,
          date: selected.date,
          startTime: selected.startTime,
          endTime: selected.endTime,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error?.message ??
            "Unable to save showing."
        );
      }

      setMessage("Showing saved successfully.");

      window.dispatchEvent(
        new Event("showings-updated")
      );
    } catch (error) {
      setFailed(true);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      {stale && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Booking is disabled until a fresh forecast
          becomes available.
        </p>
      )}

      {selected && selected.score < 60 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          This slot has poor weather conditions.
          Consider selecting a better time.
        </p>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={saveShowing}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {saving ? (
          <LoaderCircle
            size={20}
            className="animate-spin"
          />
        ) : (
          <CalendarCheck size={20} />
        )}

        {saving ? "Saving showing..." : "Save showing"}
      </button>

      {message && (
        <p
          role={failed ? "alert" : "status"}
          className={
            failed
              ? "rounded-lg bg-red-50 p-3 text-sm text-red-700"
              : "rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
          }
        >
          {message}
        </p>
      )}

      {!selected && (
        <p className="text-xs text-slate-500">
          Select a recommended time slot to continue.
        </p>
      )}
    </div>
  );
}
