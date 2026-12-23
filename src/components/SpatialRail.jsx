import { Compass } from 'lucide-react';
import { JOURNEY_STAGES } from '../data/storeData';
import { smoothScrollToProgress } from '../utils/storeHours';

export default function SpatialRail({ activeStage, scrollPercent }) {
  return (
    <>
      {/* Right-side spatial depth elevator */}
      <aside
        className="depth-rail glass-panel-subtle glass-specular"
        aria-label="Virtual tour depth navigation"
      >
        {JOURNEY_STAGES.map((stage) => {
          const isActive = activeStage.id === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => smoothScrollToProgress(stage.scrollTarget)}
              className={`depth-dot-btn ${isActive ? 'active' : ''}`}
              title={`${stage.label} — ${stage.description}`}
            >
              <span className="depth-label">{stage.shortLabel}</span>
              <span className="depth-dot" />
            </button>
          );
        })}
      </aside>

      {/* Bottom-left live spatial telemetry pill */}
      <div
        className="glass-pill nav-hide-sm"
        style={{
          position: 'fixed',
          left: '22px',
          bottom: '20px',
          zIndex: 35,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 15px',
          fontSize: '0.74rem',
          color: 'var(--text-secondary)',
          pointerEvents: 'none',
        }}
      >
        <Compass size={14} color="#7dd3fc" />
        <span className="mono-tag" style={{ color: '#e2e8f0' }}>
          {activeStage.index} · {activeStage.altitude}
        </span>
        <span style={{ opacity: 0.45 }}>|</span>
        <span className="mono-tag" style={{ color: '#7dd3fc' }}>
          {Math.round(scrollPercent * 100)}% Depth
        </span>
      </div>
    </>
  );
}
