import { NextRequest, NextResponse } from "next/server";
import { isValidCity } from "@/lib/cities";
import { getWeather } from "@/lib/weather-cache";
import {
  generateRecommendations,
} from "@/lib/recommendations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams
    .get("city")
    ?.trim()
    .toLowerCase();

  if (!city || !isValidCity(city)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_CITY",
          message:
            "Select a supported Greater Toronto Area city.",
        },
      },
      { status: 400 }
    );
  }

  try {
    const weather = await getWeather(city);

    const recommendations =
      generateRecommendations(weather.forecast);

    const bestSlot = recommendations[0] ?? null;

    const rankedDays = weather.forecast.daily.time
      .map((date) => {
        const slots = recommendations.filter(
          (slot) => slot.date === date
        );

        return {
          date,
          bestSlot: slots[0] ?? null,
          availableSlots: slots.length,
        };
      })
      .sort(
        (a, b) =>
          (b.bestSlot?.score ?? -1) -
          (a.bestSlot?.score ?? -1) ||
          a.date.localeCompare(b.date)
      );

    return NextResponse.json(
      {
        success: true,
        data: {
          ...weather,
          recommendations,
          bestSlot,
          rankedDays,
          totalSlots: recommendations.length,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Weather request failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "WEATHER_UNAVAILABLE",
          message:
            "Weather information is temporarily unavailable. Please try again.",
        },
      },
      { status: 503 }
    );
  }
}

