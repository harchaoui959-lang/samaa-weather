# سماء | Samaa Weather

**Live Demo:** [https://harchaoui959-lang.github.io/samaa-weather/](https://harchaoui959-lang.github.io/samaa-weather/)

A modern, responsive **React** weather application crafted for portfolio presentation. It delivers real-time forecasts, interactive hourly visualizations, air quality monitoring, and dynamic atmospheric themes that automatically shift based on live weather conditions and day/twilight/night time — with zero API keys required.

## Highlights & Features

- **Dynamic Atmospheric Themes**: 10 weather- and time-reactive palettes (`clear-day`, `clear-night`, `sunset`, `partly-cloudy-day`, `partly-cloudy-night`, `overcast`, `fog`, `rain`, `storm`, `snow`) paired with subtle procedural animations (stars, drifting clouds, rain streaks, snowfall, sun halo). Respects `prefers-reduced-motion`.
- **Interactive Hourly Forecast**: Smooth **Recharts** area chart with tab switching across **Temperature**, **Rain Probability (%)**, and **Wind Speed**, custom hover tooltips, and a scrollable 18-hour timeline strip.
- **7-Day Forecast**: Proportional min/max temperature range bars and expandable per-day details (max wind, peak UV, precipitation sum, sunrise & sunset).
- **Advanced Environmental Metrics**:
  - **Air Quality (AQI)** with European AQI gauge and pollutant breakdown (`PM2.5`, `PM10`, `O₃`, `NO₂`).
  - **UV Index** with visual scale indicator and sun-protection advice.
  - **Live Sunrise & Sunset Arc** plotting current sun progress along a curved SVG path plus daylight duration.
  - **Wind Compass** showing speed, gusts, and a live rotating direction needle.
  - **Humidity & Dew Point**, **Atmospheric Pressure**, **Visibility**, and **Cloud Cover**.
- **Global Search, Geolocation & Favorites**:
  - Debounced city autocomplete with `AbortController` race-condition protection and full keyboard navigation.
  - One-click browser geolocation with reverse geocoding.
  - Saved favorite cities persisted in `localStorage` with live mini weather previews.
- **Bilingual RTL/LTR & Units**: Instant switching between **Arabic (RTL)** and **English (LTR)**, plus **°C / km/h** and **°F / mph**.
- **Installable PWA & Offline Support**: Full Web App Manifest (`standalone` mode, custom maskable icons, iOS home-screen meta tags), Workbox service worker caching the app shell and latest Open-Meteo API responses (`NetworkFirst`), and a native install prompt button (`beforeinstallprompt` + iOS Safari tip).

## Tech Stack

- **Frontend**: React 19, Vite
- **Charts & Icons**: Recharts, Lucide React
- **Styling**: Vanilla CSS (CSS Custom Properties, Glassmorphism, Grid/Flexbox, Responsive Breakpoints)
- **APIs (Free, No Key Required)**:
  - [Open-Meteo Forecast API](https://open-meteo.com/)
  - [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
  - [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
  - [BigDataCloud Client Reverse Geocoding](https://www.bigdatacloud.com/)

## Project Structure

```text
src/
├── components/
│   ├── DailyForecast.jsx     # 7-day forecast with proportional bars & expandable details
│   ├── HeroWeather.jsx       # Primary current weather showcase & quick stats
│   ├── HourlyChart.jsx       # Interactive Recharts area chart + hourly strip
│   ├── LoadingSkeleton.jsx   # Shimmer loading skeleton matching layout
│   ├── MetricsGrid.jsx       # AQI, UV, SVG sun arc, wind compass & secondary metrics
│   ├── SavedCities.jsx       # Saved favorite cities strip with live summaries
│   ├── SearchBar.jsx         # Autocomplete city search, geolocation & toggles
│   ├── WeatherBackdrop.jsx   # Procedural sky effects (stars, rain, snow, clouds, sun)
│   └── WeatherIcon.jsx       # WMO code to color-tinted icon mapper
├── hooks/
│   └── useLocalStorage.js    # Persistent React state hook
├── i18n/
│   └── translations.js       # Bilingual AR/EN strings and AQI/UV metadata helpers
├── services/
│   └── weatherApi.js         # Open-Meteo API integration, normalization & fallback data
├── utils/
│   └── weatherThemes.js      # WMO theme engine, time & unit formatters
├── App.jsx                   # Main application state & composition
├── index.css                 # Dynamic design system & responsive styling
└── main.jsx                  # Entry point
```

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Resume Bullet Ideas

- Built **Samaa Weather**, a responsive bilingual (Arabic RTL / English LTR) React & Vite weather app powered by Open-Meteo APIs with real-time forecasts, air quality indexing (PM2.5/PM10/O₃/NO₂), and zero-key deployment.
- Engineered a dynamic atmospheric theme engine that adapts UI color palettes and CSS animations across 10 weather/time states, paired with interactive Recharts visualizations and an SVG sunrise/sunset trajectory tracker.
- Implemented debounced city autocomplete (`AbortController` cancellation, keyboard navigation), browser geolocation with reverse geocoding, and `localStorage`-persisted favorite cities with live mini-summaries.
