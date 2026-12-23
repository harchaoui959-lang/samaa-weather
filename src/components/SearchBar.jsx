import { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  LocateFixed,
  RefreshCw,
  MapPin,
  CloudSun,
  Loader2,
  Download,
} from 'lucide-react';
import { searchCities } from '../services/weatherApi';

export default function SearchBar({
  t,
  lang,
  unit,
  onToggleUnit,
  onToggleLang,
  onSelectCity,
  onLocateMe,
  isLocating,
  onRefresh,
  isRefreshing,
  canInstall,
  onInstall,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const list = await searchCities(trimmed, lang, controller.signal);
        setResults(list);
        setActiveIndex(-1);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, lang]);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function pickCity(city) {
    onSelectCity(city);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  }

  function handleKeyDown(e) {
    if (!isOpen || results.length === 0) {
      if (e.key === 'Escape') setIsOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      pickCity(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  const showDropdown = isOpen && query.trim().length >= 2;

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <CloudSun size={22} strokeWidth={2} color="#ffd166" />
        </div>
        <div className="brand-text">
          <span className="brand-name">{t.brandName}</span>
          <span className="brand-sub">{t.brandSub}</span>
        </div>
      </div>

      <div className="search-wrapper" ref={wrapperRef}>
        <div className="search-box">
          <Search size={18} strokeWidth={2} style={{ opacity: 0.72, flexShrink: 0 }} />
          <input
            id="city-search-input"
            type="text"
            className="search-input"
            value={query}
            placeholder={t.searchPlaceholder}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            aria-label={t.searchPlaceholder}
          />
          {query && (
            <button
              id="city-search-clear"
              type="button"
              className="search-clear"
              onClick={() => {
                setQuery('');
                setResults([]);
              }}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {showDropdown && (
          <div className="search-dropdown" role="listbox">
            {isSearching ? (
              <div className="search-state">
                <Loader2 size={16} className="spin" style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                {t.searching}
              </div>
            ) : results.length === 0 ? (
              <div className="search-state">{t.searchEmpty}</div>
            ) : (
              results.map((city, idx) => (
                <button
                  key={`${city.id}-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={`search-option ${idx === activeIndex ? 'active' : ''}`}
                  onClick={() => pickCity(city)}
                >
                  <div>
                    <div className="search-option-name">{city.name}</div>
                    <div className="search-option-meta">
                      {[city.admin1, city.country].filter(Boolean).join(', ')}
                    </div>
                  </div>
                  <MapPin size={15} style={{ opacity: 0.55, flexShrink: 0 }} />
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="topbar-controls">
        <button
          id="locate-me-btn"
          type="button"
          className="control-pill"
          onClick={onLocateMe}
          disabled={isLocating}
          title={t.locateMe}
        >
          {isLocating ? (
            <Loader2 size={16} className="spin" />
          ) : (
            <LocateFixed size={16} />
          )}
          <span className="hide-mobile">{isLocating ? t.locating : t.locateMe}</span>
        </button>

        <div className="segmented-toggle" dir="ltr" role="group" aria-label="Temperature unit">
          <button
            id="unit-c-btn"
            type="button"
            className={`segmented-btn ${unit === 'C' ? 'active' : ''}`}
            onClick={() => unit !== 'C' && onToggleUnit()}
          >
            °C
          </button>
          <button
            id="unit-f-btn"
            type="button"
            className={`segmented-btn ${unit === 'F' ? 'active' : ''}`}
            onClick={() => unit !== 'F' && onToggleUnit()}
          >
            °F
          </button>
        </div>

        <button
          id="lang-toggle-btn"
          type="button"
          className="control-pill"
          onClick={onToggleLang}
          aria-label="Switch language"
        >
          {lang === 'ar' ? 'EN' : 'ع'}
        </button>

        {canInstall && (
          <button
            id="install-app-btn"
            type="button"
            className="control-pill control-install"
            onClick={onInstall}
            title={t.installAppTitle}
          >
            <Download size={15} />
            <span className="hide-mobile">{t.installApp}</span>
          </button>
        )}

        <button
          id="refresh-weather-btn"
          type="button"
          className="control-pill control-icon-only"
          onClick={onRefresh}
          title={t.refresh}
          aria-label={t.refresh}
        >
          <RefreshCw size={16} className={isRefreshing ? 'spin' : ''} />
        </button>
      </div>
    </header>
  );
}
