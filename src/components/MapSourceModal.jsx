import { useState } from 'react';
import { Globe, KeyRound, CheckCircle2, ExternalLink, X, Eye } from 'lucide-react';
import { STORE_INFO } from '../data/storeData';

export default function MapSourceModal({
  isOpen,
  onClose,
  googleApiKey,
  onSaveKey,
  mapStatus,
}) {
  const [draftKey, setDraftKey] = useState(googleApiKey || '');
  const [showEmbed, setShowEmbed] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveKey(draftKey.trim());
    onClose();
  };

  const googleEarthUrl = `https://earth.google.com/web/search/1+Bartley+Bull+Pkwy,+Brampton,+ON+L6W+3T7/@${STORE_INFO.coordinates.lat},${STORE_INFO.coordinates.lng},225a,380d,35y,0h,45t,0r`;
  const googleEmbedUrl = `https://maps.google.com/maps?q=${STORE_INFO.coordinates.lat},${STORE_INFO.coordinates.lng}&t=k&z=19&ie=UTF8&iwloc=&output=embed`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Real-time Satellite & Google Maps Source"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(3, 7, 18, 0.68)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        className="glass-panel glass-specular"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '580px',
          width: '100%',
          padding: '28px',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close imagery settings"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.22)',
            background: 'rgba(15,23,42,0.55)',
            color: '#fff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: '#7dd3fc',
            marginBottom: '10px',
          }}
        >
          <Globe size={16} />
          <span className="mono-tag">Real-Time Earth &amp; Maps Background</span>
        </div>

        <h3 className="heading-display" style={{ fontSize: '1.6rem', marginBottom: '10px' }}>
          Satellite &amp; Street View Source
        </h3>

        <p
          style={{
            color: 'var(--text-secondary)',
            fontSize: '0.9rem',
            lineHeight: 1.58,
            marginBottom: '16px',
          }}
        >
          The 3D ground right now streams real-time high-resolution aerial imagery centered on{' '}
          <strong>1 Bartley Bull Pkwy, Brampton</strong> ({STORE_INFO.coordinates.label}).
        </p>

        {/* Active source status */}
        <div
          className="glass-panel-subtle"
          style={{
            padding: '14px 16px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle2 size={18} color="#34d399" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                {mapStatus.source === 'google'
                  ? 'Google Map Tiles + Street View Active'
                  : 'Live Brampton Satellite + Road Overlay Active'}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {mapStatus.streetViewActive
                  ? '360° Google Street View panorama projected around plaza'
                  : 'Zoom 16 wide city + Zoom 18 plaza orthophoto streamed live'}
              </div>
            </div>
          </div>
        </div>

        {/* Optional Google Maps Platform API Key form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: '18px' }}>
          <label
            htmlFor="gmaps-key-input"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '0.82rem',
              fontWeight: 600,
              marginBottom: '8px',
              color: '#e2e8f0',
            }}
          >
            <KeyRound size={14} color="#7dd3fc" />
            <span>Upgrade to Google Map Tiles &amp; 360° Street View (Optional API Key)</span>
          </label>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              id="gmaps-key-input"
              type="password"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="Paste Google Maps Platform API Key (Map Tiles + Street View)"
              style={{
                flex: '1 1 260px',
                padding: '10px 14px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(15,23,42,0.65)',
                color: '#fff',
                fontSize: '0.84rem',
                outline: 'none',
              }}
            />
            <button type="submit" className="glass-btn glass-btn-primary" style={{ padding: '10px 18px' }}>
              Apply Source
            </button>
          </div>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            Saved only in your browser&apos;s localStorage (or set{' '}
            <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>.env</code>). Clear to revert to
            key-free live satellite imagery.
          </p>
        </form>

        {/* Live Google Maps Satellite Preview & Google Earth Jump */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: showEmbed ? '14px' : '0' }}>
          <button
            type="button"
            onClick={() => setShowEmbed((prev) => !prev)}
            className="glass-btn"
            style={{ fontSize: '0.82rem', padding: '9px 15px' }}
          >
            <Eye size={14} />
            <span>{showEmbed ? 'Hide Live Google Maps' : 'Preview Live Google Maps'}</span>
          </button>

          <a
            href={googleEarthUrl}
            target="_blank"
            rel="noreferrer"
            className="glass-btn"
            style={{ fontSize: '0.82rem', padding: '9px 15px' }}
          >
            <ExternalLink size={14} />
            <span>Open in Google Earth 3D</span>
          </a>
        </div>

        {showEmbed && (
          <div
            style={{
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.22)',
              height: '240px',
            }}
          >
            <iframe
              title="Live Google Maps Satellite View — 1 Bartley Bull Pkwy"
              src={googleEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        )}
      </div>
    </div>
  );
}
