import { Phone, MapPin, Globe } from 'lucide-react';
import { JOURNEY_STAGES, STORE_INFO } from '../data/storeData';
import { smoothScrollToProgress } from '../utils/storeHours';

export default function Navbar({ activeStageId, openStatus, mapStatus, onOpenMapModal }) {
  return (
    <header className="top-nav-wrap glass-pill glass-specular" role="banner">
      {/* Brand mark */}
      <button
        type="button"
        onClick={() => smoothScrollToProgress(0)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: '#fff',
          textAlign: 'left',
        }}
        aria-label="Smoke Plus Home"
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '5px 10px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
            boxShadow: '0 0 18px rgba(239, 68, 68, 0.55)',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '0.78rem',
            letterSpacing: '0.03em',
          }}
        >
          SMOKE +
        </span>
        <span className="nav-hide-sm" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Brampton, ON
        </span>
      </button>

      {/* Center navigation */}
      <nav className="nav-links" aria-label="Store sections">
        {JOURNEY_STAGES.map((stage) => {
          const isActive = activeStageId === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => smoothScrollToProgress(stage.scrollTarget)}
              className={`nav-link-btn ${isActive ? 'active' : ''}`}
            >
              {stage.label}
            </button>
          );
        })}
      </nav>

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          onClick={onOpenMapModal}
          className="glass-btn nav-hide-sm"
          style={{ padding: '7px 12px', fontSize: '0.76rem' }}
          title="Configure Real-Time Satellite / Google Earth & Street View Source"
        >
          <Globe size={14} color="#7dd3fc" />
          <span>
            {mapStatus?.loading
              ? 'Loading Earth...'
              : mapStatus?.source === 'google'
                ? 'Google Earth'
                : 'Live Satellite'}
          </span>
        </button>

        <div
          className="nav-hide-sm"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '6px 12px',
            borderRadius: '999px',
            background: 'rgba(15, 23, 42, 0.45)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            fontSize: '0.74rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span className={openStatus.isOpen ? 'open-dot' : 'closed-dot'} />
          <span>{openStatus.isOpen ? 'Open' : 'Closed'}</span>
        </div>

        <a
          href={STORE_INFO.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="glass-btn nav-hide-sm"
          style={{ padding: '7px 12px', fontSize: '0.78rem' }}
          title="Open 1 Bartley Bull Pkwy in Google Maps"
        >
          <MapPin size={14} />
          <span>Directions</span>
        </a>

        <a
          href={STORE_INFO.phoneHref}
          className="glass-btn glass-btn-primary"
          style={{ padding: '7px 14px', fontSize: '0.78rem' }}
          title={`Call ${STORE_INFO.phone}`}
        >
          <Phone size={13} />
          <span className="nav-hide-sm">{STORE_INFO.phone}</span>
          <span style={{ display: 'none' }} className="show-sm">Call</span>
        </a>
      </div>
    </header>
  );
}
