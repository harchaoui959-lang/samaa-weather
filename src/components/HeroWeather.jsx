import { Bookmark, BookmarkCheck, Droplets, Wind, Eye } from 'lucide-react';
import { getCityDisplayName, getCityCountryName } from '../services/weatherApi';
import { formatTemp, formatWind, formatLocalTime } from '../utils/weatherThemes';
import WeatherIcon from './WeatherIcon';

export default function HeroWeather({
  city,
  weather,
  themeKey,
  lang,
  unit,
  t,
  isSaved,
  onToggleSave,
}) {
  const { current, daily, timezone } = weather;
  const today = daily[0] || {};
  const conditionText = t.weatherCodes[current.code] || t.weatherCodes[0];
  const localTimeStr = formatLocalTime(timezone, lang);
  const countryName = getCityCountryName(city, lang);
  const windUnit = unit === 'F' ? t.mph : t.kmh;

  return (
    <section className="glass-panel hero-section fade-up" aria-label="Current weather">
      <div className="hero-main">
        <div className="hero-location-row">
          <div className="hero-city-block">
            <h1 className="hero-city">{getCityDisplayName(city, lang)}</h1>
            <p className="hero-country-time">
              {countryName && <span>{countryName}</span>}
              {countryName && localTimeStr && <span className="hero-dot-sep">•</span>}
              {localTimeStr && <span>{localTimeStr}</span>}
            </p>
          </div>

          <button
            id="toggle-favorite-btn"
            type="button"
            className={`hero-fav-btn ${isSaved ? 'saved' : ''}`}
            onClick={onToggleSave}
          >
            {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            <span>{isSaved ? t.removeFromFavorites : t.addToFavorites}</span>
          </button>
        </div>

        <div className="hero-temp-row">
          <div className="hero-temp">
            <span>{formatTemp(current.temp, unit)}</span>
            <span className="hero-temp-unit">°{unit}</span>
          </div>

          <div className="hero-condition-stack">
            <span className="hero-condition-text">{conditionText}</span>
            <div className="hero-hl-row">
              <span>
                {t.feelsLike}: <span dir="ltr">{formatTemp(current.feelsLike, unit)}°</span>
              </span>
              <span className="hero-dot-sep">•</span>
              <span>
                {t.high}: <span dir="ltr">{formatTemp(today.tempMax, unit)}°</span>
              </span>
              <span>
                {t.low}: <span dir="ltr">{formatTemp(today.tempMin, unit)}°</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-side">
        <div className="hero-visual-wrap">
          <WeatherIcon
            code={current.code}
            isDay={current.isDay}
            size={88}
            strokeWidth={1.35}
            className="hero-weather-icon"
          />
          <span className="theme-tag">{t.themeLabel[themeKey] || ''}</span>
        </div>

        <div className="hero-quick-stats">
          <div className="quick-stat">
            <span className="quick-stat-label">
              <Droplets size={13} />
              {t.metrics.humidity}
            </span>
            <span className="quick-stat-value">{current.humidity}%</span>
          </div>
          <div className="quick-stat">
            <span className="quick-stat-label">
              <Wind size={13} />
              {t.metrics.wind}
            </span>
            <span className="quick-stat-value">
              {formatWind(current.windSpeed, unit)} {windUnit}
            </span>
          </div>
          <div className="quick-stat">
            <span className="quick-stat-label">
              <Eye size={13} />
              {t.metrics.visibility}
            </span>
            <span className="quick-stat-value">
              {Math.round(current.visibility)} {t.km}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
