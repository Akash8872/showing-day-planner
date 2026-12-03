import { z } from "zod";
import { isValidCity } from "./cities";
import { SHOWING_SLOTS } from "./recommendations";
import { isFutureSlot } from "./timezone";

export const bookingSchema = z.object({
  city: z.string().refine(isValidCity, {
    message: "Unsupported city",
  }),

  propertyAddress: z.string().trim().min(5).max(250),

  agentName: z.string().trim().min(2).max(100),

  date: z.iso.date(),

  startTime: z.string(),

  endTime: z.string(),
}).superRefine((data, ctx) => {
  const validSlot = SHOWING_SLOTS.some(
    (slot) =>
      slot.start === data.startTime &&
      slot.end === data.endTime
  );

  if (!validSlot) {
    ctx.addIssue({
      code: "custom",
      path: ["startTime"],
      message: "Invalid showing time slot",
    });
  }
});

export function isUpcoming(
  date: string,
  startTime: string,
  now = new Date()
) {
  return isFutureSlot(date, startTime, now);
}

export type WeatherStatus =
  | "suitable"
  | "worsened"
  | "poor"
  | "unavailable";

export function getWeatherStatus(
  bookedScore: number,
  currentScore: number | null,
  stale = false
): WeatherStatus {
  if (currentScore === null || stale) {
    return "unavailable";
  }

  if (bookedScore >= 60 && currentScore < 60) {
    return "worsened";
  }

  if (currentScore < 60) {
    return "poor";
  }

  return "suitable";
}
