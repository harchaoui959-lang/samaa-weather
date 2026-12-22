import { X } from 'lucide-react';
import { getCityDisplayName } from '../services/weatherApi';
import { formatTemp } from '../utils/weatherThemes';
import WeatherIcon from './WeatherIcon';

export default function SavedCities({
  cities,
  summaries,
  activeCityId,
  lang,
  unit,
  onSelect,
  onRemove,
}) {
  if (!cities || cities.length === 0) return null;

  return (
    <nav className="favorites-strip" aria-label="Saved cities">
      {cities.map((city) => {
        const isActive = city.id === activeCityId;
        const summary = summaries[city.id];
        return (
          <div key={city.id} className={`fav-chip ${isActive ? 'active' : ''}`}>
            <button
              type="button"
              className="fav-chip-select"
              onClick={() => onSelect(city)}
            >
              {summary && (
                <WeatherIcon code={summary.code} isDay={summary.isDay} size={17} />
              )}
              <span className="fav-chip-name">{getCityDisplayName(city, lang)}</span>
              <span className="fav-chip-temp">
                {summary && summary.temp != null ? `${formatTemp(summary.temp, unit)}°` : '--'}
              </span>
            </button>
            {cities.length > 1 && (
              <button
                type="button"
                className="fav-chip-remove"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(city.id);
                }}
                aria-label={`Remove ${getCityDisplayName(city, lang)}`}
              >
                <X size={12} />
              </button>
            )}
          </div>
        );
      })}
    </nav>
  );
}
