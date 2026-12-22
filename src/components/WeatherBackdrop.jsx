import { useMemo } from 'react';

function seededRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export default function WeatherBackdrop({ effect = 'sun' }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${seededRandom(i + 1) * 100}%`,
        top: `${seededRandom(i + 51) * 65}%`,
        size: `${1.5 + seededRandom(i + 101) * 2.2}px`,
        duration: `${2.8 + seededRandom(i + 151) * 4.2}s`,
        delay: `-${seededRandom(i + 201) * 4}s`,
      })),
    []
  );

  const raindrops = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: `${seededRandom(i + 301) * 112}%`,
        height: `${28 + seededRandom(i + 351) * 40}px`,
        duration: `${0.75 + seededRandom(i + 401) * 0.55}s`,
        delay: `-${seededRandom(i + 451) * 2}s`,
        opacity: 0.25 + seededRandom(i + 501) * 0.45,
      })),
    []
  );

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 38 }, (_, i) => ({
        id: i,
        left: `${seededRandom(i + 601) * 100}%`,
        size: `${2.5 + seededRandom(i + 651) * 4.5}px`,
        duration: `${6 + seededRandom(i + 701) * 7}s`,
        delay: `-${seededRandom(i + 751) * 8}s`,
        opacity: 0.35 + seededRandom(i + 801) * 0.55,
      })),
    []
  );

  return (
    <div className="sky-backdrop" aria-hidden="true">
      {(effect === 'sun' || effect === 'glow') && <div className="ambient-sun" />}

      {(effect === 'clouds' || effect === 'rain' || effect === 'snow') && (
        <>
          <div className="ambient-cloud c1" />
          <div className="ambient-cloud c2" />
          <div className="ambient-cloud c3" />
        </>
      )}

      {effect === 'stars' &&
        stars.map((s) => (
          <span
            key={s.id}
            className="ambient-star"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDuration: s.duration,
              animationDelay: s.delay,
            }}
          />
        ))}

      {effect === 'rain' &&
        raindrops.map((r) => (
          <span
            key={r.id}
            className="ambient-rain"
            style={{
              left: r.left,
              height: r.height,
              opacity: r.opacity,
              animationDuration: r.duration,
              animationDelay: r.delay,
            }}
          />
        ))}

      {effect === 'snow' &&
        snowflakes.map((f) => (
          <span
            key={f.id}
            className="ambient-snow"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: f.duration,
              animationDelay: f.delay,
            }}
          />
        ))}
    </div>
  );
}
