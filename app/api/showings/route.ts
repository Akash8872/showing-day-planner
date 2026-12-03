import { NextRequest, NextResponse } from "next/server";

import { isValidCity, type CityId } from "@/lib/cities";
import { getSupabase } from "@/lib/supabase";
import { getWeather } from "@/lib/weather-cache";

import {
  generateRecommendations,
  type Recommendation,
} from "@/lib/recommendations";

import {
  bookingSchema,
  isUpcoming,
  getWeatherStatus,
} from "@/lib/showings";

import { getTorontoDate } from "@/lib/timezone";

export const dynamic = "force-dynamic";

interface ShowingRow {
  id: string;
  city: CityId;
  property_address: string;
  agent_name: string;
  showing_date: string;
  start_time: string;
  end_time: string;
  booked_score: number;
  booked_forecast: Recommendation;
  created_at: string;
}

function failure(
  code: string,
  message: string,
  status: number
) {
  return NextResponse.json(
    {
      success: false,
      error: { code, message },
    },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    }
  );
}

function serializeShowing(row: ShowingRow) {
  return {
    id: row.id,
    city: row.city,
    propertyAddress: row.property_address,
    agentName: row.agent_name,
    date: row.showing_date,
    startTime: row.start_time.slice(0, 5),
    endTime: row.end_time.slice(0, 5),
    bookedScore: row.booked_score,
    bookedForecast: row.booked_forecast,
    createdAt: row.created_at,
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return failure(
      "INVALID_JSON",
      "Request body must be valid JSON.",
      400
    );
  }

  const parsed = bookingSchema.safeParse(body);

  if (!parsed.success) {
    return failure(
      "VALIDATION_ERROR",
      parsed.error.issues
        .map((issue) => issue.message)
        .join("; "),
      400
    );
  }

  const input = parsed.data;

  if (!isValidCity(input.city)) {
    return failure(
      "INVALID_CITY",
      "Unsupported city.",
      400
    );
  }

  if (!isUpcoming(input.date, input.startTime)) {
    return failure(
      "PAST_SHOWING",
      "Please select a future showing time.",
      400
    );
  }

  try {
    let weather;

    try {
      weather = await getWeather(input.city);
    } catch {
      return failure(
        "WEATHER_UNAVAILABLE",
        "Weather is unavailable. Please try again later.",
        503
      );
    }

    if (weather.stale) {
      return failure(
        "STALE_WEATHER",
        "A fresh forecast is required before booking.",
        503
      );
    }

    const recommendations =
      generateRecommendations(weather.forecast);

    const selected = recommendations.find(
      (slot) =>
        slot.date === input.date &&
        slot.startTime === input.startTime &&
        slot.endTime === input.endTime
    );

    if (!selected) {
      return failure(
        "SLOT_UNAVAILABLE",
        "The selected slot is outside the available forecast.",
        400
      );
    }

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("showings")
      .insert({
        city: input.city,
        property_address: input.propertyAddress,
        agent_name: input.agentName,
        showing_date: input.date,
        start_time: input.startTime,
        end_time: input.endTime,
        booked_score: selected.score,
        booked_forecast: selected,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(
      {
        success: true,
        data: serializeShowing(data as ShowingRow),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Showing creation failed:", error);

    return failure(
      "DATABASE_ERROR",
      "Unable to save the showing.",
      500
    );
  }
}

export async function GET() {
  try {
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("showings")
      .select("*")
      .gte("showing_date", getTorontoDate())
      .order("showing_date", { ascending: true })
      .order("start_time", { ascending: true });

    if (error) {
      throw error;
    }

    const rows = ((data ?? []) as ShowingRow[])
      .filter((row) =>
        isUpcoming(row.showing_date, row.start_time)
      );

    const cities = [
      ...new Set(rows.map((row) => row.city)),
    ];

    const forecasts = await Promise.all(
      cities.map(async (city) => {
        try {
          const weather = await getWeather(city);

          return {
            city,
            stale: weather.stale,
            fetchedAt: weather.fetchedAt,
            recommendations:
              generateRecommendations(weather.forecast),
          };
        } catch {
          return {
            city,
            stale: true,
            fetchedAt: null,
            recommendations: [] as Recommendation[],
          };
        }
      })
    );

    const result = rows.map((row) => {
      const forecast = forecasts.find(
        (item) => item.city === row.city
      );

      const current = forecast?.recommendations.find(
        (slot) =>
          slot.date === row.showing_date &&
          slot.startTime === row.start_time.slice(0, 5) &&
          slot.endTime === row.end_time.slice(0, 5)
      );

      const stale = forecast?.stale ?? true;

      const currentScore =
        stale ? null : current?.score ?? null;

      return {
        ...serializeShowing(row),

        currentScore,

        currentForecast:
          stale ? null : current ?? null,

        weatherStatus: getWeatherStatus(
          row.booked_score,
          currentScore,
          stale
        ),

        stale,

        forecastUpdatedAt:
          forecast?.fetchedAt ?? null,
      };
    });

    return NextResponse.json(
      {
        success: true,
        data: result,
        total: result.length,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("Showing retrieval failed:", error);

    return failure(
      "DATABASE_ERROR",
      "Unable to retrieve saved showings.",
      500
    );
  }
}
