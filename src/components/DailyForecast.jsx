import { useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import {
  formatTemp,
  formatWind,
  formatDayName,
  formatDateShort,
  formatHour,
} from '../utils/weatherThemes';
import WeatherIcon from './WeatherIcon';

export default function DailyForecast({ daily, lang, unit, t }) {
  const [expandedIdx, setExpandedIdx] = useState(0);

  if (!daily || daily.length === 0) return null;

  const weekMin = Math.min(...daily.map((d) => d.tempMin));
  const weekMax = Math.max(...daily.map((d) => d.tempMax));
  const span = Math.max(weekMax - weekMin, 1);
  const windUnit = unit === 'F' ? t.mph : t.kmh;

  return (
    <section className="glass-panel daily-panel fade-up" aria-label={t.dailyTitle}>
      <div className="panel-header">
        <div className="panel-title-group">
          <h2 className="panel-title">
            <CalendarDays size={18} style={{ opacity: 0.8 }} />
            {t.dailyTitle}
          </h2>
          <p className="panel-subtitle">{t.dailySub}</p>
        </div>
      </div>

      <div className="daily-list">
        {daily.map((day, idx) => {
          const isOpen = expandedIdx === idx;
          const leftPct = ((day.tempMin - weekMin) / span) * 100;
          const widthPct = Math.max(((day.tempMax - day.tempMin) / span) * 100, 10);

          return (
            <div key={day.date} className="daily-item">
              <button
                type="button"
                className={`daily-row ${isOpen ? 'expanded' : ''}`}
                onClick={() => setExpandedIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
              >
                <div className="daily-day-col">
                  <span className="daily-day-name">
                    {idx === 0 ? t.today : formatDayName(day.date, lang)}
                  </span>
                  <span className="daily-date-sub">{formatDateShort(day.date, lang)}</span>
                </div>

                <div className="daily-icon-col">
                  <WeatherIcon code={day.code} isDay={1} size={22} />
                  {day.precipProb >= 15 && (
                    <span className="daily-rain-pct">{day.precipProb}%</span>
                  )}
                </div>

                <div className="daily-range-col">
                  <span className="daily-temp-min">{formatTemp(day.tempMin, unit)}°</span>
                  <div className="range-track" aria-hidden="true">
                    <div
                      className="range-fill"
                      style={{
                        insetInlineStart: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    />
                  </div>
                  <span className="daily-temp-max">{formatTemp(day.tempMax, unit)}°</span>
                </div>

                <span className={`daily-chevron ${isOpen ? 'open' : ''}`}>
                  <ChevronDown size={16} />
                </span>
              </button>

              {isOpen && (
                <div className="daily-details">
                  <div className="daily-detail-item">
                    <span className="daily-detail-label">{t.maxWind}</span>
                    <span className="daily-detail-val">
                      {formatWind(day.windMax, unit)} {windUnit}
                    </span>
                  </div>
                  <div className="daily-detail-item">
                    <span className="daily-detail-label">{t.maxUv}</span>
                    <span className="daily-detail-val">{Math.round(day.uvMax)}</span>
                  </div>
                  <div className="daily-detail-item">
                    <span className="daily-detail-label">{t.precipSum}</span>
                    <span className="daily-detail-val">
                      {Number(day.precipSum).toFixed(1)} {t.mm}
                    </span>
                  </div>
                  <div className="daily-detail-item">
                    <span className="daily-detail-label">{t.metrics.sunrise} / {t.metrics.sunset}</span>
                    <span className="daily-detail-val" style={{ fontSize: '0.76rem' }}>
                      {formatHour(day.sunrise, lang, true)} · {formatHour(day.sunset, lang, true)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
