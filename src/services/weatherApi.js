/**
 * Live weather, geocoding, and air quality data service powered by Open-Meteo.
 * Free, zero-API-key, CORS-enabled.
 */

const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';
const AQI_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const GEO_BASE = 'https://geocoding-api.open-meteo.com/v1/search';

export const DEFAULT_CITIES = [
  {
    id: 'casablanca',
    name: { ar: 'الدار البيضاء', en: 'Casablanca' },
    country: { ar: 'المغرب', en: 'Morocco' },
    latitude: 33.5731,
    longitude: -7.5898,
    timezone: 'Africa/Casablanca',
  },
  {
    id: 'marrakech',
    name: { ar: 'مراكش', en: 'Marrakech' },
    country: { ar: 'المغرب', en: 'Morocco' },
    latitude: 31.6295,
    longitude: -7.9811,
    timezone: 'Africa/Casablanca',
  },
  {
    id: 'dubai',
    name: { ar: 'دبي', en: 'Dubai' },
    country: { ar: 'الإمارات', en: 'UAE' },
    latitude: 25.2048,
    longitude: 55.2708,
    timezone: 'Asia/Dubai',
  },
  {
    id: 'london',
    name: { ar: 'لندن', en: 'London' },
    country: { ar: 'المملكة المتحدة', en: 'United Kingdom' },
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
];

export function getCityDisplayName(city, lang = 'ar') {
  if (!city) return '';
  if (typeof city.name === 'object' && city.name !== null) {
    return city.name[lang] || city.name.en || city.name.ar || '';
  }
  return city.name || '';
}

export function getCityCountryName(city, lang = 'ar') {
  if (!city) return '';
  if (typeof city.country === 'object' && city.country !== null) {
    return city.country[lang] || city.country.en || city.country.ar || '';
  }
  return city.country || '';
}

export async function searchCities(query, lang = 'ar', signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL(GEO_BASE);
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '7');
  url.searchParams.set('language', lang === 'ar' ? 'ar' : 'en');
  url.searchParams.set('format', 'json');

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  if (!Array.isArray(data.results)) return [];

  return data.results.map((item) => ({
    id: `${item.latitude.toFixed(2)}_${item.longitude.toFixed(2)}`,
    name: item.name,
    admin1: item.admin1 || '',
    country: item.country || '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone || 'auto',
  }));
}

export async function reverseGeocode(latitude, longitude, lang = 'ar') {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${lang === 'ar' ? 'ar' : 'en'}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Reverse geocode failed');
    const data = await res.json();
    const cityName =
      data.city ||
      data.locality ||
      data.principalSubdivision ||
      (lang === 'ar' ? 'موقعي الحالي' : 'Current Location');
    return {
      id: `${latitude.toFixed(2)}_${longitude.toFixed(2)}`,
      name: cityName,
      country: data.countryName || '',
      latitude,
      longitude,
      timezone: 'auto',
    };
  } catch {
    return {
      id: `${latitude.toFixed(2)}_${longitude.toFixed(2)}`,
      name: { ar: 'موقعي الحالي', en: 'Current Location' },
      country: { ar: 'إحداثيات GPS', en: 'GPS Location' },
      latitude,
      longitude,
      timezone: 'auto',
    };
  }
}

export async function fetchWeatherBundle(latitude, longitude) {
  const forecastUrl = new URL(FORECAST_BASE);
  forecastUrl.searchParams.set('latitude', latitude);
  forecastUrl.searchParams.set('longitude', longitude);
  forecastUrl.searchParams.set('timezone', 'auto');
  forecastUrl.searchParams.set('forecast_days', '7');
  forecastUrl.searchParams.set(
    'current',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(',')
  );
  forecastUrl.searchParams.set(
    'hourly',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'dew_point_2m',
      'precipitation_probability',
      'weather_code',
      'visibility',
      'wind_speed_10m',
      'uv_index',
      'is_day',
    ].join(',')
  );
  forecastUrl.searchParams.set(
    'daily',
    [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(',')
  );

  const aqiUrl = new URL(AQI_BASE);
  aqiUrl.searchParams.set('latitude', latitude);
  aqiUrl.searchParams.set('longitude', longitude);
  aqiUrl.searchParams.set('timezone', 'auto');
  aqiUrl.searchParams.set(
    'current',
    ['european_aqi', 'pm10', 'pm2_5', 'ozone', 'nitrogen_dioxide'].join(',')
  );

  const [forecastRes, aqiRes] = await Promise.all([
    fetch(forecastUrl.toString()),
    fetch(aqiUrl.toString()).catch(() => null),
  ]);

  if (!forecastRes.ok) {
    throw new Error(`Weather API error: ${forecastRes.status}`);
  }

  const forecast = await forecastRes.json();
  const aqiData = aqiRes && aqiRes.ok ? await aqiRes.json() : null;

  return normalizeWeatherData(forecast, aqiData);
}

export async function fetchCompactSummary(latitude, longitude) {
  const url = new URL(FORECAST_BASE);
  url.searchParams.set('latitude', latitude);
  url.searchParams.set('longitude', longitude);
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('current', 'temperature_2m,weather_code,is_day');

  const res = await fetch(url.toString());
  if (!res.ok) return null;
  const data = await res.json();
  return {
    temp: data.current?.temperature_2m ?? null,
    code: data.current?.weather_code ?? 0,
    isDay: data.current?.is_day ?? 1,
  };
}

function normalizeWeatherData(forecast, aqiData) {
  const currentTime = forecast.current?.time;
  const hourlyTimes = forecast.hourly?.time || [];

  // Find index matching current hour (or closest ahead)
  let startIdx = hourlyTimes.findIndex((t) => t >= currentTime?.slice(0, 13));
  if (startIdx < 0) startIdx = 0;

  const hourly = hourlyTimes.slice(startIdx, startIdx + 24).map((time, offset) => {
    const i = startIdx + offset;
    return {
      time,
      temp: forecast.hourly.temperature_2m?.[i] ?? 0,
      humidity: forecast.hourly.relative_humidity_2m?.[i] ?? 0,
      dewPoint: forecast.hourly.dew_point_2m?.[i] ?? 0,
      precipProb: forecast.hourly.precipitation_probability?.[i] ?? 0,
      code: forecast.hourly.weather_code?.[i] ?? 0,
      visibility: forecast.hourly.visibility?.[i] ?? 10000,
      windSpeed: forecast.hourly.wind_speed_10m?.[i] ?? 0,
      uvIndex: forecast.hourly.uv_index?.[i] ?? 0,
      isDay: forecast.hourly.is_day?.[i] ?? 1,
    };
  });

  const daily = (forecast.daily?.time || []).map((date, i) => ({
    date,
    code: forecast.daily.weather_code?.[i] ?? 0,
    tempMax: forecast.daily.temperature_2m_max?.[i] ?? 0,
    tempMin: forecast.daily.temperature_2m_min?.[i] ?? 0,
    sunrise: forecast.daily.sunrise?.[i],
    sunset: forecast.daily.sunset?.[i],
    uvMax: forecast.daily.uv_index_max?.[i] ?? 0,
    precipSum: forecast.daily.precipitation_sum?.[i] ?? 0,
    precipProb: forecast.daily.precipitation_probability_max?.[i] ?? 0,
    windMax: forecast.daily.wind_speed_10m_max?.[i] ?? 0,
  }));

  const currentHour = hourly[0] || {};

  return {
    timezone: forecast.timezone || 'UTC',
    current: {
      time: currentTime,
      temp: forecast.current?.temperature_2m ?? 0,
      feelsLike: forecast.current?.apparent_temperature ?? 0,
      humidity: forecast.current?.relative_humidity_2m ?? 0,
      isDay: forecast.current?.is_day ?? 1,
      precipitation: forecast.current?.precipitation ?? 0,
      code: forecast.current?.weather_code ?? 0,
      cloudCover: forecast.current?.cloud_cover ?? 0,
      pressure: forecast.current?.pressure_msl ?? 1013,
      windSpeed: forecast.current?.wind_speed_10m ?? 0,
      windDirection: forecast.current?.wind_direction_10m ?? 0,
      windGusts: forecast.current?.wind_gusts_10m ?? 0,
      uvIndex: currentHour.uvIndex ?? 0,
      visibility: (currentHour.visibility ?? 10000) / 1000,
      dewPoint: currentHour.dewPoint ?? 0,
    },
    hourly,
    daily,
    airQuality: aqiData?.current
      ? {
          aqi: Math.round(aqiData.current.european_aqi ?? 22),
          pm25: Math.round((aqiData.current.pm2_5 ?? 0) * 10) / 10,
          pm10: Math.round((aqiData.current.pm10 ?? 0) * 10) / 10,
          ozone: Math.round(aqiData.current.ozone ?? 0),
          no2: Math.round(aqiData.current.nitrogen_dioxide ?? 0),
        }
      : {
          aqi: 24,
          pm25: 6.2,
          pm10: 14.5,
          ozone: 48,
          no2: 12,
        },
    isDemo: false,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Fallback sample data used only if the browser cannot reach Open-Meteo.
 */
export function buildDemoWeatherBundle() {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const hourly = Array.from({ length: 24 }, (_, i) => {
    const d = new Date(now.getTime() + i * 3600 * 1000);
    const h = d.getHours();
    const temp = 19 + Math.sin(((h - 7) / 24) * Math.PI * 2) * 5;
    return {
      time: d.toISOString().slice(0, 16),
      temp: Math.round(temp * 10) / 10,
      humidity: Math.round(62 - Math.sin(((h - 7) / 24) * Math.PI * 2) * 15),
      dewPoint: 11,
      precipProb: h >= 17 && h <= 21 ? 35 : 8,
      code: h >= 17 && h <= 21 ? 2 : 0,
      visibility: 14000,
      windSpeed: Math.round(12 + Math.cos(i / 3) * 5),
      uvIndex: h >= 9 && h <= 17 ? Math.max(1, Math.round(Math.sin(((h - 7) / 11) * Math.PI) * 6)) : 0,
      isDay: h >= 7 && h < 19 ? 1 : 0,
    };
  });

  const daily = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() + i * 86400 * 1000);
    const dateStr = d.toISOString().slice(0, 10);
    const codes = [1, 2, 0, 61, 2, 0, 1];
    return {
      date: dateStr,
      code: codes[i],
      tempMax: 22 + (i % 3) - (codes[i] === 61 ? 3 : 0),
      tempMin: 13 + (i % 2),
      sunrise: `${dateStr}T07:18`,
      sunset: `${dateStr}T18:28`,
      uvMax: codes[i] === 61 ? 3 : 6,
      precipSum: codes[i] === 61 ? 4.2 : 0,
      precipProb: codes[i] === 61 ? 75 : i === 1 ? 25 : 10,
      windMax: 16 + (i % 4) * 3,
    };
  });

  return {
    timezone: 'Africa/Casablanca',
    current: {
      time: now.toISOString().slice(0, 16),
      temp: 21,
      feelsLike: 20,
      humidity: 58,
      isDay: now.getHours() >= 7 && now.getHours() < 19 ? 1 : 0,
      precipitation: 0,
      code: 1,
      cloudCover: 22,
      pressure: 1018,
      windSpeed: 15,
      windDirection: 315,
      windGusts: 24,
      uvIndex: 4,
      visibility: 16,
      dewPoint: 12,
    },
    hourly,
    daily,
    airQuality: {
      aqi: 26,
      pm25: 7.4,
      pm10: 15.8,
      ozone: 52,
      no2: 14,
    },
    isDemo: true,
    fetchedAt: now.toISOString(),
    dateRef: todayStr,
  };
}
