/**
 * Maps WMO weather codes and day/twilight/night state to visual themes,
 * icon keys, and ambient background effects.
 */

export function isTwilightTime(currentTimeIso, sunriseIso, sunsetIso) {
  if (!currentTimeIso || !sunriseIso || !sunsetIso) return false;
  const now = new Date(currentTimeIso).getTime();
  const sunrise = new Date(sunriseIso).getTime();
  const sunset = new Date(sunsetIso).getTime();
  const windowMs = 45 * 60 * 1000; // 45 minutes around sunrise/sunset
  return Math.abs(now - sunrise) <= windowMs || Math.abs(now - sunset) <= windowMs;
}

export function getWeatherTheme(code, isDay = 1, twilight = false) {
  const c = Number(code ?? 0);
  const daytime = Boolean(isDay);

  if (c === 0 || c === 1) {
    if (twilight) return { theme: 'sunset', effect: 'glow' };
    return daytime
      ? { theme: 'clear-day', effect: 'sun' }
      : { theme: 'clear-night', effect: 'stars' };
  }

  if (c === 2) {
    if (twilight) return { theme: 'sunset', effect: 'glow' };
    return daytime
      ? { theme: 'partly-cloudy-day', effect: 'clouds' }
      : { theme: 'partly-cloudy-night', effect: 'stars' };
  }

  if (c === 3) {
    return { theme: 'overcast', effect: 'clouds' };
  }

  if (c === 45 || c === 48) {
    return { theme: 'fog', effect: 'clouds' };
  }

  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) {
    return { theme: 'rain', effect: 'rain' };
  }

  if ((c >= 71 && c <= 77) || c === 85 || c === 86) {
    return { theme: 'snow', effect: 'snow' };
  }

  if (c >= 95) {
    return { theme: 'storm', effect: 'rain' };
  }

  return daytime
    ? { theme: 'clear-day', effect: 'sun' }
    : { theme: 'clear-night', effect: 'stars' };
}

export function getWeatherIconKind(code, isDay = 1) {
  const c = Number(code ?? 0);
  const daytime = Boolean(isDay);

  if (c === 0) return daytime ? 'sun' : 'moon';
  if (c === 1) return daytime ? 'sun' : 'moon';
  if (c === 2) return daytime ? 'cloud-sun' : 'cloud-moon';
  if (c === 3) return 'cloud';
  if (c === 45 || c === 48) return 'fog';
  if (c >= 51 && c <= 57) return 'drizzle';
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if (c >= 95) return 'storm';
  return daytime ? 'sun' : 'moon';
}

export function formatTemp(celsius, unit = 'C') {
  if (celsius == null || Number.isNaN(celsius)) return '--';
  const val = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(val);
}

export function convertTempNumber(celsius, unit = 'C') {
  if (celsius == null || Number.isNaN(celsius)) return 0;
  return Math.round((unit === 'F' ? (celsius * 9) / 5 + 32 : celsius) * 10) / 10;
}

export function formatWind(kmh, unit = 'C') {
  if (kmh == null || Number.isNaN(kmh)) return '--';
  return unit === 'F' ? Math.round(kmh * 0.621371) : Math.round(kmh);
}

export function formatHour(isoString, lang = 'ar', includeMinutes = false) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const locale = lang === 'ar' ? 'ar-MA' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: includeMinutes ? '2-digit' : undefined,
    hour12: true,
  }).format(date);
}

export function formatDayName(isoString, lang = 'ar', short = false) {
  if (!isoString) return '';
  const date = new Date(`${isoString}T12:00:00`);
  const locale = lang === 'ar' ? 'ar-MA' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    weekday: short ? 'short' : 'long',
  }).format(date);
}

export function formatDateShort(isoString, lang = 'ar') {
  if (!isoString) return '';
  const date = new Date(`${isoString}T12:00:00`);
  const locale = lang === 'ar' ? 'ar-MA' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatLocalTime(timezone, lang = 'ar') {
  try {
    const locale = lang === 'ar' ? 'ar-MA' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      timeZone: timezone || undefined,
      weekday: 'long',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return '';
  }
}

export function getDaylightDuration(sunriseIso, sunsetIso) {
  if (!sunriseIso || !sunsetIso) return { hours: 12, minutes: 0 };
  const diffMin = Math.max(0, Math.round((new Date(sunsetIso) - new Date(sunriseIso)) / 60000));
  return {
    hours: Math.floor(diffMin / 60),
    minutes: diffMin % 60,
  };
}
