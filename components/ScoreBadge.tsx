import type { Suitability } from "@/lib/recommendations";

const colors: Record<Suitability, string> = {
  Excellent: "bg-emerald-100 text-emerald-800",
  Acceptable: "bg-lime-100 text-lime-800",
  Poor: "bg-amber-100 text-amber-800",
  Avoid: "bg-red-100 text-red-800",
};

export default function ScoreBadge({
  score,
  suitability,
}: {
  score: number;
  suitability: Suitability;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colors[suitability]}`}
    >
      {score}/100 - {suitability}
    </span>
  );
}
