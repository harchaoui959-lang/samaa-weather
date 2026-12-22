export default function LoadingSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} aria-busy="true">
      <div className="glass-panel hero-section">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton-line" style={{ width: '48%', height: 34 }} />
          <div className="skeleton-line" style={{ width: '32%', height: 16 }} />
          <div className="skeleton-line" style={{ width: '60%', height: 76, marginTop: 8 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <div className="skeleton-line" style={{ width: 92, height: 92, borderRadius: '50%' }} />
          <div className="skeleton-line" style={{ width: '100%', height: 42 }} />
        </div>
      </div>

      <div className="main-grid">
        <div className="stack-col">
          <div className="glass-panel" style={{ padding: 24, height: 330 }}>
            <div className="skeleton-line" style={{ width: '36%', height: 22, marginBottom: 18 }} />
            <div className="skeleton-line" style={{ width: '100%', height: 195 }} />
          </div>
          <div className="metrics-grid">
            <div className="glass-panel span-2" style={{ padding: 22, height: 180 }}>
              <div className="skeleton-line" style={{ width: '30%', height: 18, marginBottom: 18 }} />
              <div className="skeleton-line" style={{ width: '50%', height: 34 }} />
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 22, height: 460 }}>
          <div className="skeleton-line" style={{ width: '44%', height: 22, marginBottom: 20 }} />
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="skeleton-line"
              style={{ width: '100%', height: 38, marginBottom: 14 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
