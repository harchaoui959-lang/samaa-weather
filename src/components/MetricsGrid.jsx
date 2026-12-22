import {
  Leaf,
  SunMedium,
  Sunrise,
  Wind,
  Droplets,
  Gauge,
  Cloud,
  Navigation2,
  Eye,
} from 'lucide-react';
import { getAqiMeta, getUvMeta, getDirectionLabel } from '../i18n/translations';
import {
  formatTemp,
  formatWind,
  formatHour,
  getDaylightDuration,
} from '../utils/weatherThemes';

function computeSunProgress(currentIso, sunriseIso, sunsetIso) {
  if (!currentIso || !sunriseIso || !sunsetIso) return { progress: 0.5, isDaytime: true };
  const now = new Date(currentIso).getTime();
  const rise = new Date(sunriseIso).getTime();
  const set = new Date(sunsetIso).getTime();
  if (now <= rise) return { progress: 0, isDaytime: false };
  if (now >= set) return { progress: 1, isDaytime: false };
  return { progress: (now - rise) / Math.max(set - rise, 1), isDaytime: true };
}

function getArcPoint(t) {
  // Quadratic Bezier from (14, 82) -> control (120, -10) -> (226, 82)
  const p0 = { x: 14, y: 82 };
  const p1 = { x: 120, y: -12 };
  const p2 = { x: 226, y: 82 };
  const inv = 1 - t;
  return {
    x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
    y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
  };
}

export default function MetricsGrid({ weather, lang, unit, t }) {
  const { current, airQuality, daily } = weather;
  const today = daily[0] || {};
  const aqiMeta = getAqiMeta(airQuality.aqi, lang);
  const uvRounded = Math.round(current.uvIndex * 10) / 10;
  const uvMeta = getUvMeta(uvRounded, lang);
  const uvPct = Math.min((uvRounded / 11) * 100, 100);
  const windUnit = unit === 'F' ? t.mph : t.kmh;
  const dirLabel = getDirectionLabel(current.windDirection, lang);

  const { progress, isDaytime } = computeSunProgress(current.time, today.sunrise, today.sunset);
  const sunPos = getArcPoint(progress);
  const daylight = getDaylightDuration(today.sunrise, today.sunset);

  const humidityText =
    current.humidity < 35
      ? t.humidityDesc.dry
      : current.humidity <= 65
        ? t.humidityDesc.comfortable
        : t.humidityDesc.humid;

  const pressureText =
    current.pressure < 1008
      ? t.pressureDesc.low
      : current.pressure <= 1022
        ? t.pressureDesc.normal
        : t.pressureDesc.high;

  return (
    <div className="stack-col">
      <div className="metrics-grid">
        {/* Air Quality Card (Span 2) */}
        <article className="glass-panel metric-card span-2 fade-up">
          <div className="metric-label">
            <Leaf size={15} />
            {t.metrics.airQuality}
          </div>

          <div className="metric-value-row">
            <span className="metric-value">{airQuality.aqi}</span>
            <span
              className="metric-badge"
              style={{ color: aqiMeta.color, background: 'rgba(255,255,255,0.12)' }}
            >
              {aqiMeta.label}
            </span>
          </div>

          <div className="spectrum-bar aqi" aria-hidden="true">
            <div
              className="spectrum-marker"
              style={{ insetInlineStart: `${Math.max(4, Math.min(96, aqiMeta.percent))}%` }}
            />
          </div>

          <p className="metric-desc">{aqiMeta.desc}</p>

          <div className="pollutants-row">
            <div className="pollutant-item">
              <span className="pollutant-label">PM2.5</span>
              <span className="pollutant-val">{airQuality.pm25} µg/m³</span>
            </div>
            <div className="pollutant-item">
              <span className="pollutant-label">PM10</span>
              <span className="pollutant-val">{airQuality.pm10} µg/m³</span>
            </div>
            <div className="pollutant-item">
              <span className="pollutant-label">O₃</span>
              <span className="pollutant-val">{airQuality.ozone} µg/m³</span>
            </div>
            <div className="pollutant-item">
              <span className="pollutant-label">NO₂</span>
              <span className="pollutant-val">{airQuality.no2} µg/m³</span>
            </div>
          </div>
        </article>

        {/* UV Index Card */}
        <article className="glass-panel metric-card fade-up">
          <div className="metric-label">
            <SunMedium size={15} />
            {t.metrics.uvIndex}
          </div>

          <div className="metric-value-row">
            <span className="metric-value">{Math.round(uvRounded)}</span>
            <span className="metric-badge" style={{ color: uvMeta.color }}>
              {uvMeta.label}
            </span>
          </div>

          <div className="spectrum-bar uv" aria-hidden="true">
            <div
              className="spectrum-marker"
              style={{ insetInlineStart: `${Math.max(4, Math.min(96, uvPct))}%` }}
            />
          </div>

          <p className="metric-desc">{uvMeta.desc}</p>
        </article>

        {/* Sunrise & Sunset Arc Card */}
        <article className="glass-panel metric-card fade-up">
          <div className="metric-label">
            <Sunrise size={15} />
            {t.metrics.sunCycle}
          </div>

          <div className="sun-arc-wrap">
            <svg
              viewBox="0 0 240 94"
              className="sun-arc-svg"
              role="img"
              aria-label={t.metrics.sunCycle}
            >
              {/* Horizon line */}
              <line
                x1="8"
                y1="82"
                x2="232"
                y2="82"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
              />
              {/* Full dashed arc */}
              <path
                d="M 14 82 Q 120 -12 226 82"
                fill="none"
                stroke="rgba(255,255,255,0.26)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {/* Daylight glow marker */}
              <circle
                cx={sunPos.x}
                cy={sunPos.y}
                r={isDaytime ? '12' : '8'}
                fill={isDaytime ? 'rgba(255,209,102,0.26)' : 'rgba(147,197,253,0.22)'}
              />
              <circle
                cx={sunPos.x}
                cy={sunPos.y}
                r="5.5"
                fill={isDaytime ? '#ffd166' : '#cbd5e1'}
              />
            </svg>

            <div className="sun-times-row">
              <div className="sun-time-block">
                <span className="sun-time-label">{t.metrics.sunrise}</span>
                <span className="sun-time-val">{formatHour(today.sunrise, lang, true)}</span>
              </div>
              <div className="sun-time-block" style={{ alignItems: 'center' }}>
                <span className="sun-time-label">{t.metrics.daylight}</span>
                <span className="sun-time-val" style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                  {daylight.hours}{t.metrics.hoursUnit} {daylight.minutes}{t.metrics.minutesUnit}
                </span>
              </div>
              <div className="sun-time-block end">
                <span className="sun-time-label">{t.metrics.sunset}</span>
                <span className="sun-time-val">{formatHour(today.sunset, lang, true)}</span>
              </div>
            </div>
          </div>
        </article>

        {/* Wind Compass Card */}
        <article className="glass-panel metric-card fade-up">
          <div className="metric-label">
            <Wind size={15} />
            {t.metrics.wind}
          </div>

          <div className="wind-layout">
            <div>
              <div className="metric-value-row">
                <span className="metric-value">{formatWind(current.windSpeed, unit)}</span>
                <span className="metric-unit">{windUnit}</span>
              </div>
              <p className="metric-desc" style={{ marginTop: 6 }}>
                {dirLabel} · {t.metrics.gusts}: {formatWind(current.windGusts, unit)} {windUnit}
              </p>
            </div>

            <div className="wind-compass" aria-hidden="true">
              <span className="compass-n">N</span>
              <span
                className="compass-arrow"
                style={{ transform: `rotate(${current.windDirection}deg)` }}
              >
                <Navigation2 size={24} fill="currentColor" strokeWidth={1.6} />
              </span>
            </div>
          </div>
        </article>

        {/* Humidity Card */}
        <article className="glass-panel metric-card fade-up">
          <div className="metric-label">
            <Droplets size={15} />
            {t.metrics.humidity}
          </div>

          <div className="metric-value-row">
            <span className="metric-value">{current.humidity}</span>
            <span className="metric-unit">%</span>
          </div>

          <p className="metric-desc">
            {humidityText} {t.metrics.dewPoint}: {formatTemp(current.dewPoint, unit)}°.
          </p>
        </article>
      </div>

      {/* Compact Secondary Metrics */}
      <div className="secondary-row">
        <article className="glass-panel mini-metric-card fade-up">
          <div className="metric-label">
            <Gauge size={14} />
            {t.metrics.pressure}
          </div>
          <div className="metric-value-row">
            <span className="metric-value" style={{ fontSize: '1.55rem' }}>
              {Math.round(current.pressure)}
            </span>
            <span className="metric-unit">{t.hpa}</span>
          </div>
          <p className="metric-desc" style={{ fontSize: '0.76rem' }}>{pressureText}</p>
        </article>

        <article className="glass-panel mini-metric-card fade-up">
          <div className="metric-label">
            <Eye size={14} />
            {t.metrics.visibility}
          </div>
          <div className="metric-value-row">
            <span className="metric-value" style={{ fontSize: '1.55rem' }}>
              {Math.round(current.visibility)}
            </span>
            <span className="metric-unit">{t.km}</span>
          </div>
          <p className="metric-desc" style={{ fontSize: '0.76rem' }}>
            {t.metrics.precipitation}: {Number(current.precipitation).toFixed(1)} {t.mm}
          </p>
        </article>

        <article className="glass-panel mini-metric-card fade-up">
          <div className="metric-label">
            <Cloud size={14} />
            {t.metrics.cloudCover}
          </div>
          <div className="metric-value-row">
            <span className="metric-value" style={{ fontSize: '1.55rem' }}>
              {current.cloudCover}
            </span>
            <span className="metric-unit">%</span>
          </div>
          <p className="metric-desc" style={{ fontSize: '0.76rem' }}>
            {t.weatherCodes[current.code]}
          </p>
        </article>
      </div>
    </div>
  );
}
