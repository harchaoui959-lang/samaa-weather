import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
} from 'lucide-react';
import { getWeatherIconKind } from '../utils/weatherThemes';

const ICON_COLORS = {
  sun: '#ffd166',
  moon: '#dbeafe',
  'cloud-sun': '#fde68a',
  'cloud-moon': '#cbd5e1',
  cloud: '#e2e8f0',
  fog: '#cbd5e1',
  drizzle: '#bae6fd',
  rain: '#7dd3fc',
  snow: '#e0f2fe',
  storm: '#fbbf24',
};

const ICON_COMPONENTS = {
  sun: Sun,
  moon: Moon,
  'cloud-sun': CloudSun,
  'cloud-moon': CloudMoon,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
};

export default function WeatherIcon({ code, isDay = 1, size = 24, strokeWidth = 1.8, className = '' }) {
  const kind = getWeatherIconKind(code, isDay);
  const Icon = ICON_COMPONENTS[kind] || Sun;
  const color = ICON_COLORS[kind] || '#ffffff';

  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      color={color}
      className={className}
      aria-hidden="true"
    />
  );
}
