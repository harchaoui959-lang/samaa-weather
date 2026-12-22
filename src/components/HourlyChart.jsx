import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Clock } from 'lucide-react';
import { convertTempNumber, formatTemp, formatWind, formatHour } from '../utils/weatherThemes';
import WeatherIcon from './WeatherIcon';

const TAB_CONFIG = {
  temp: { stroke: '#ffd166', fillId: 'gradTemp', startColor: '#ffd166', endColor: '#ffd166' },
  rain: { stroke: '#60a5fa', fillId: 'gradRain', startColor: '#60a5fa', endColor: '#60a5fa' },
  wind: { stroke: '#5eead4', fillId: 'gradWind', startColor: '#5eead4', endColor: '#5eead4' },
};

function CustomTooltip({ active, payload, activeTab, unit, t }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  const windUnit = unit === 'F' ? t.mph : t.kmh;

  let displayVal = `${Math.round(point.tempVal)}°${unit}`;
  if (activeTab === 'rain') displayVal = `${point.precipProb}%`;
  if (activeTab === 'wind') displayVal = `${point.windVal} ${windUnit}`;

  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-time">{point.label}</span>
      <span className="chart-tooltip-val">{displayVal}</span>
    </div>
  );
}

export default function HourlyChart({ hourly, lang, unit, t }) {
  const [activeTab, setActiveTab] = useState('temp');

  const chartData = useMemo(
    () =>
      hourly.map((h, idx) => ({
        ...h,
        label: idx === 0 ? t.now : formatHour(h.time, lang),
        tempVal: convertTempNumber(h.temp, unit),
        windVal: formatWind(h.windSpeed, unit),
      })),
    [hourly, lang, unit, t.now]
  );

  const dataKey =
    activeTab === 'temp' ? 'tempVal' : activeTab === 'rain' ? 'precipProb' : 'windVal';
  const cfg = TAB_CONFIG[activeTab];

  return (
    <section className="glass-panel hourly-panel fade-up" aria-label={t.hourlyTitle}>
      <div className="panel-header">
        <div className="panel-title-group">
          <h2 className="panel-title">
            <Clock size={18} style={{ opacity: 0.8 }} />
            {t.hourlyTitle}
          </h2>
          <p className="panel-subtitle">{t.hourlySub}</p>
        </div>

        <div className="chart-tabs" role="tablist">
          {['temp', 'rain', 'wind'].map((tab) => (
            <button
              key={tab}
              id={`chart-tab-${tab}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`chart-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {t.tabs[tab]}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id={cfg.fillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={cfg.startColor} stopOpacity={0.44} />
                <stop offset="95%" stopColor={cfg.endColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 4"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: 'rgba(255,255,255,0.68)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval={3}
            />
            <YAxis
              tick={{ fill: 'rgba(255,255,255,0.62)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              domain={activeTab === 'rain' ? [0, 100] : ['auto', 'auto']}
              tickFormatter={(v) =>
                activeTab === 'temp' ? `${Math.round(v)}°` : activeTab === 'rain' ? `${v}%` : `${v}`
              }
            />
            <Tooltip
              content={<CustomTooltip activeTab={activeTab} unit={unit} t={t} />}
              cursor={{ stroke: 'rgba(255,255,255,0.28)', strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={cfg.stroke}
              strokeWidth={2.5}
              fill={`url(#${cfg.fillId})`}
              activeDot={{ r: 5, fill: '#fff', stroke: cfg.stroke, strokeWidth: 2 }}
              animationDuration={550}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="hourly-strip">
        {hourly.slice(0, 18).map((h, idx) => (
          <div key={h.time} className={`hourly-item ${idx === 0 ? 'current' : ''}`}>
            <span className="hourly-time">{idx === 0 ? t.now : formatHour(h.time, lang)}</span>
            <WeatherIcon code={h.code} isDay={h.isDay} size={21} />
            <span className="hourly-temp">{formatTemp(h.temp, unit)}°</span>
            <span className="hourly-rain">{h.precipProb > 0 ? `${h.precipProb}%` : ''}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
