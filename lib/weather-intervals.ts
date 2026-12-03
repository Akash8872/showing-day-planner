export function getPrecipitationIndices(
  times: string[],
  date: string,
  startTime: string,
  endTime: string
): number[] {
  const start = `${date}T${startTime}`;
  const end = `${date}T${endTime}`;

  return times
    .map((time, index) => ({ time, index }))
    .filter(
      ({ time }) => time > start && time <= end
    )
    .map(({ index }) => index);
}
