export function canUseStaleForecast(
  fetchedAt: string,
  forecastDates: string[],
  today: string,
  now: number = Date.now()
): boolean {
  const timestamp = new Date(fetchedAt).getTime();

  if (!Number.isFinite(timestamp)) {
    return false;
  }

  const age = now - timestamp;
  const maxAge = 24 * 60 * 60 * 1000;

  return (
    age >= 0 &&
    age <= maxAge &&
    forecastDates.includes(today)
  );
}
