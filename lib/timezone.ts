import { TIMEZONE } from "./cities";

export function getTorontoDateTime(
  date: Date = new Date()
): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return (
    `${get("year")}-${get("month")}-${get("day")}` +
    `T${get("hour")}:${get("minute")}:${get("second")}`
  );
}

export function getTorontoDate(
  date: Date = new Date()
): string {
  return getTorontoDateTime(date).slice(0, 10);
}

export function isFutureSlot(
  date: string,
  startTime: string,
  now: Date = new Date()
): boolean {
  return (
    `${date}T${startTime.slice(0, 5)}:00` >
    getTorontoDateTime(now)
  );
}
