import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
} from "lucide-react";

export default function WeatherIcon({
  code,
  size = 32,
}: {
  code: number;
  size?: number;
}) {
  if (code === 0)
    return <Sun size={size} className="text-amber-500" />;

  if (code === 1 || code === 2)
    return <CloudSun size={size} className="text-amber-500" />;

  if (code === 3)
    return <Cloud size={size} className="text-slate-500" />;

  if ([45, 48].includes(code))
    return <CloudFog size={size} className="text-slate-500" />;

  if (code >= 51 && code <= 57)
    return <CloudDrizzle size={size} className="text-blue-500" />;

  if ([71, 73, 75, 77, 85, 86].includes(code))
    return <CloudSnow size={size} className="text-sky-500" />;

  if (code >= 95)
    return <CloudLightning size={size} className="text-purple-600" />;

  return <CloudRain size={size} className="text-blue-600" />;
}
