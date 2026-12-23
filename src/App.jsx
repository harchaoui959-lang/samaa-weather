import { useState, useEffect, useCallback, useMemo } from 'react';
import { AlertCircle, WifiOff, X } from 'lucide-react';
import { translations } from './i18n/translations';
import {
  DEFAULT_CITIES,
  fetchWeatherBundle,
  fetchCompactSummary,
  reverseGeocode,
  buildDemoWeatherBundle,
  getCityDisplayName,
} from './services/weatherApi';
import {
  getWeatherTheme,
  isTwilightTime,
  formatHour,
} from './utils/weatherThemes';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePwaInstall } from './hooks/usePwaInstall';
import WeatherBackdrop from './components/WeatherBackdrop';
import SearchBar from './components/SearchBar';
import SavedCities from './components/SavedCities';
import HeroWeather from './components/HeroWeather';
import HourlyChart from './components/HourlyChart';
import DailyForecast from './components/DailyForecast';
import MetricsGrid from './components/MetricsGrid';
import LoadingSkeleton from './components/LoadingSkeleton';

export default function App() {
  const [lang, setLang] = useLocalStorage('samaa_lang', 'ar');
  const [unit, setUnit] = useLocalStorage('samaa_unit', 'C');
  const [savedCities, setSavedCities] = useLocalStorage('samaa_favorites', DEFAULT_CITIES);
  const [activeCity, setActiveCity] = useLocalStorage('samaa_active_city', DEFAULT_CITIES[0]);

  const [weather, setWeather] = useState(null);
  const [summaries, setSummaries] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const { canInstall, isIosHint, promptInstall } = usePwaInstall();

  const t = translations[lang] || translations.ar;

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Keep HTML dir, lang, and title synced with active language & city
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    if (!weather || !activeCity) return;
    const cityLabel = getCityDisplayName(activeCity, lang);
    const tempVal =
      unit === 'F'
        ? Math.round((weather.current.temp * 9) / 5 + 32)
        : Math.round(weather.current.temp);
    document.title = `${cityLabel} ${tempVal}°${unit} — ${t.brandName}`;
  }, [weather, activeCity, lang, unit, t.brandName]);

  // Load main weather bundle for active city
  const loadCityWeather = useCallback(
    async (city, { silent = false } = {}) => {
      if (!city) return;
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setNotice(null);

      try {
        const bundle = await fetchWeatherBundle(city.latitude, city.longitude);
        setWeather(bundle);
        setSummaries((prev) => ({
          ...prev,
          [city.id]: {
            temp: bundle.current.temp,
            code: bundle.current.code,
            isDay: bundle.current.isDay,
          },
        }));
      } catch {
        const fallback = buildDemoWeatherBundle();
        setWeather(fallback);
        setNotice({ type: 'warning', text: t.demoModeBanner });
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [t.demoModeBanner]
  );

  useEffect(() => {
    loadCityWeather(activeCity);
  }, [activeCity?.id, activeCity?.latitude, activeCity?.longitude]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch compact temperatures for all saved favorite cities
  useEffect(() => {
    let cancelled = false;
    async function loadSummaries() {
      const results = await Promise.all(
        savedCities.map(async (city) => {
          try {
            const s = await fetchCompactSummary(city.latitude, city.longitude);
            return s ? [city.id, s] : null;
          } catch {
            return null;
          }
        })
      );
      if (cancelled) return;
      const next = {};
      for (const entry of results) {
        if (entry) next[entry[0]] = entry[1];
      }
      setSummaries((prev) => ({ ...prev, ...next }));
    }
    if (savedCities.length > 0) loadSummaries();
    return () => {
      cancelled = true;
    };
  }, [savedCities]);

  // Compute dynamic visual theme & ambient effect from weather state
  const { theme, effect } = useMemo(() => {
    if (!weather) return { theme: 'clear-day', effect: 'sun' };
    const today = weather.daily[0];
    const twilight = isTwilightTime(weather.current.time, today?.sunrise, today?.sunset);
    return getWeatherTheme(weather.current.code, weather.current.isDay, twilight);
  }, [weather]);

  const isSaved = useMemo(
    () => savedCities.some((c) => c.id === activeCity?.id),
    [savedCities, activeCity]
  );

  function handleSelectCity(city) {
    setActiveCity(city);
    setNotice(null);
  }

  function handleToggleFavorite() {
    if (!activeCity) return;
    if (isSaved) {
      if (savedCities.length <= 1) return;
      setSavedCities((prev) => prev.filter((c) => c.id !== activeCity.id));
    } else {
      setSavedCities((prev) => [activeCity, ...prev].slice(0, 8));
    }
  }

  function handleRemoveFavorite(cityId) {
    setSavedCities((prev) => {
      const next = prev.filter((c) => c.id !== cityId);
      if (cityId === activeCity?.id && next.length > 0) {
        setActiveCity(next[0]);
      }
      return next;
    });
  }

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setNotice({ type: 'warning', text: t.errorGeoUnavailable });
      return;
    }
    setIsLocating(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const city = await reverseGeocode(latitude, longitude, lang);
          setActiveCity(city);
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        setNotice({ type: 'warning', text: t.errorGeoDenied });
      },
      { enableHighAccuracy: false, timeout: 9000 }
    );
  }

  async function handleInstallApp() {
    if (canInstall) {
      await promptInstall();
    } else if (isIosHint) {
      setNotice({ type: 'info', text: t.iosInstallDesc });
    }
  }

  return (
    <div className="app-root" data-theme={theme}>
      <WeatherBackdrop effect={effect} />

      <div className="app-container">
        <SearchBar
          t={t}
          lang={lang}
          unit={unit}
          onToggleUnit={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
          onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
          onSelectCity={handleSelectCity}
          onLocateMe={handleLocateMe}
          isLocating={isLocating}
          onRefresh={() => loadCityWeather(activeCity, { silent: true })}
          isRefreshing={isRefreshing}
          canInstall={canInstall || isIosHint}
          onInstall={handleInstallApp}
        />

        {!isOnline && (
          <div className="status-banner warning" role="status">
            <div className="status-banner-content">
              <WifiOff size={17} />
              <span>{t.offlineBanner}</span>
            </div>
          </div>
        )}

        {notice && (
          <div className={`status-banner ${notice.type}`} role="status">
            <div className="status-banner-content">
              <AlertCircle size={17} />
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              className="status-banner-action"
              onClick={() => setNotice(null)}
              aria-label={t.dismiss}
            >
              <X size={14} />
            </button>
          </div>
        )}

        <SavedCities
          cities={savedCities}
          summaries={summaries}
          activeCityId={activeCity?.id}
          lang={lang}
          unit={unit}
          onSelect={handleSelectCity}
          onRemove={handleRemoveFavorite}
        />

        {isLoading || !weather ? (
          <LoadingSkeleton />
        ) : (
          <main style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <HeroWeather
              city={activeCity}
              weather={weather}
              themeKey={theme}
              lang={lang}
              unit={unit}
              t={t}
              isSaved={isSaved}
              onToggleSave={handleToggleFavorite}
            />

            <div className="main-grid">
              <div className="stack-col">
                <HourlyChart
                  hourly={weather.hourly}
                  lang={lang}
                  unit={unit}
                  t={t}
                />
                <MetricsGrid
                  weather={weather}
                  lang={lang}
                  unit={unit}
                  t={t}
                />
              </div>

              <DailyForecast
                daily={weather.daily}
                lang={lang}
                unit={unit}
                t={t}
              />
            </div>
          </main>
        )}

        <footer className="app-footer">
          <span>
            {t.footerNote} ·{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              open-meteo.com
            </a>
          </span>
          {weather?.fetchedAt && (
            <span>
              {t.updatedAt}: {formatHour(weather.fetchedAt, lang, true)}
            </span>
          )}
        </footer>
      </div>
    </div>
  );
}
