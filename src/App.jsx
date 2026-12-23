import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  DoorOpen,
  Globe,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Store,
} from 'lucide-react';
import Store3DCanvas from './components/Store3DCanvas';
import Navbar from './components/Navbar';
import SpatialRail from './components/SpatialRail';
import CatalogSection from './components/CatalogSection';
import MapSourceModal from './components/MapSourceModal';
import { JOURNEY_STAGES, STORE_INFO } from './data/storeData';
import { getBramptonOpenStatus, smoothScrollToProgress } from './utils/storeHours';

const STORAGE_KEY = 'smoke_plus_gmaps_key';

export default function App() {
  const scrollProgressRef = useRef(0);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [ageBannerDismissed, setAgeBannerDismissed] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [googleApiKey, setGoogleApiKey] = useState(() => {
    const envKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
    if (envKey) return envKey;
    try {
      return localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [mapStatus, setMapStatus] = useState({
    loading: true,
    source: 'satellite',
    streetViewActive: false,
  });

  const handleSaveKey = useCallback((nextKey) => {
    setGoogleApiKey(nextKey);
    try {
      if (nextKey) {
        localStorage.setItem(STORAGE_KEY, nextKey);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage quota/privacy restrictions
    }
  }, []);

  const openStatus = useMemo(() => getBramptonOpenStatus(), []);

  useEffect(() => {
    let ticking = false;

    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = progress;
      setScrollPercent(progress);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeStage = useMemo(() => {
    if (scrollPercent < 0.16) return JOURNEY_STAGES[0];
    if (scrollPercent < 0.36) return JOURNEY_STAGES[1];
    if (scrollPercent < 0.58) return JOURNEY_STAGES[2];
    if (scrollPercent < 0.86) return JOURNEY_STAGES[3];
    return JOURNEY_STAGES[4];
  }, [scrollPercent]);

  return (
    <>
      {/* Fixed 3D WebGL Scroll-Through Experience */}
      <Store3DCanvas
        scrollProgressRef={scrollProgressRef}
        activeCategory={activeCategory}
        googleApiKey={googleApiKey}
        onMapStatusChange={setMapStatus}
      />
      <div className="scene-vignette" aria-hidden="true" />

      {/* Top Glass Navigation Dock & Side Spatial Depth Rail */}
      <Navbar
        activeStageId={activeStage.id}
        openStatus={openStatus}
        mapStatus={mapStatus}
        onOpenMapModal={() => setMapModalOpen(true)}
      />
      <SpatialRail activeStage={activeStage} scrollPercent={scrollPercent} />
      <MapSourceModal
        isOpen={mapModalOpen}
        onClose={() => setMapModalOpen(false)}
        googleApiKey={googleApiKey}
        onSaveKey={handleSaveKey}
        mapStatus={mapStatus}
      />

      {/* Foreground Glass Content Stages */}
      <main className="scroll-content-layer">
        {/* ================================================================
            STAGE 01: HOME — AERIAL GEO-LOCATION OVER BRAMPTON
           ================================================================ */}
        <section id="home" className="stage-section" style={{ minHeight: '110vh' }}>
          <div style={{ maxWidth: '580px' }}>
            <div
              className="glass-panel glass-specular"
              style={{ padding: 'clamp(24px, 3.6vw, 40px)' }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  background: 'rgba(15, 23, 42, 0.58)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  marginBottom: '18px',
                }}
              >
                <span className="beacon-dot" />
                <span className="mono-tag" style={{ color: '#e0f2fe' }}>
                  {STORE_INFO.coordinates.label} · Brampton, ON
                </span>
              </div>

              <h1
                className="heading-display"
                style={{
                  fontSize: 'clamp(2.35rem, 5vw, 3.85rem)',
                  marginBottom: '14px',
                }}
              >
                Smoke Plus
                <span
                  style={{
                    display: 'block',
                    fontSize: 'clamp(1.15rem, 2.2vw, 1.55rem)',
                    fontWeight: 600,
                    color: '#7dd3fc',
                    marginTop: '6px',
                  }}
                >
                  1 Bartley Bull Pkwy · Canada
                </span>
              </h1>

              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1.02rem',
                  lineHeight: 1.62,
                  marginBottom: '24px',
                }}
              >
                Serving Brampton&apos;s corner for over 20 years—now refreshed with a bright
                modern interior, cold beer coolers, snacks, Ontario lottery, glassware, vapour
                systems, and specialty accessories. Scroll to descend from the sky and step right
                through our glass doors.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '22px',
                }}
              >
                <button
                  type="button"
                  onClick={() => smoothScrollToProgress(0.47)}
                  className="glass-btn glass-btn-primary"
                >
                  <span>Step Inside Virtually</span>
                  <ArrowDown size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => smoothScrollToProgress(0.72)}
                  className="glass-btn"
                >
                  <span>See What We&apos;re Selling</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMapModalOpen(true)}
                  className="glass-btn"
                  title="Switch between Live Satellite & Google Maps / Street View"
                >
                  <Globe size={15} color="#7dd3fc" />
                  <span>Earth / Maps</span>
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '14px',
                  paddingTop: '16px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.14)',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                  <span className={openStatus.isOpen ? 'open-dot' : 'closed-dot'} />
                  {openStatus.label}
                </span>
                <span style={{ opacity: 0.4 }}>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={15} color="#fbbf24" />
                  19+ In-Store Only (No Cannabis)
                </span>
              </div>
            </div>

            {/* Subtle floating scroll indicator */}
            <div
              className="float-slow"
              style={{
                marginTop: '18px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 16px',
                borderRadius: '999px',
                background: 'rgba(15, 23, 42, 0.42)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                backdropFilter: 'blur(14px)',
                fontSize: '0.8rem',
                color: '#cbd5e1',
              }}
            >
              <Navigation size={14} color="#7dd3fc" />
              <span>Scroll down to descend into 1 Bartley Bull Pkwy</span>
            </div>
          </div>
        </section>

        {/* ================================================================
            STAGE 02: APPROACH — DESCENDING TO THE GLASS ENTRANCE
           ================================================================ */}
        <section
          id="approach"
          className="stage-section"
          style={{ minHeight: '95vh', alignItems: 'flex-end' }}
        >
          <div
            className="glass-panel glass-specular"
            style={{
              maxWidth: '470px',
              padding: 'clamp(22px, 3vw, 32px)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#fca5a5',
                marginBottom: '10px',
              }}
            >
              <DoorOpen size={16} />
              <span className="mono-tag">02 · Threshold Entry</span>
            </div>

            <h2
              className="heading-display"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.4rem)', marginBottom: '12px' }}
            >
              Look for the Red &ldquo;Smoke +&rdquo; Sign
            </h2>

            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '0.95rem',
                lineHeight: 1.6,
                marginBottom: '18px',
              }}
            >
              As you glide down onto the Bartley Bull plaza, our double glass doors open directly
              into a brighter, newly renovated storefront. Convenient neighbourhood corner access
              just off Hurontario Street.
            </p>

            <div
              className="glass-panel-subtle"
              style={{
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                fontSize: '0.84rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{STORE_INFO.addressLine1}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                  {STORE_INFO.addressLine2}
                </div>
              </div>
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="glass-btn"
                style={{ padding: '8px 14px', fontSize: '0.78rem' }}
              >
                <MapPin size={14} />
                <span>Map</span>
              </a>
            </div>
          </div>
        </section>

        {/* ================================================================
            STAGE 03: ABOUT — INSIDE THE REFRESHED BRAMPTON CORNER STORE
           ================================================================ */}
        <section id="about" className="stage-section" style={{ minHeight: '105vh' }}>
          <div style={{ maxWidth: '1040px', width: '100%' }}>
            <div
              className="glass-panel glass-specular"
              style={{
                padding: 'clamp(24px, 3.4vw, 38px)',
                marginBottom: '20px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#7dd3fc',
                  marginBottom: '10px',
                }}
              >
                <Store size={16} />
                <span className="mono-tag">03 · Inside Smoke Plus · About Us</span>
              </div>

              <h2
                className="heading-display"
                style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.9rem)', marginBottom: '14px' }}
              >
                Twenty Years in Brampton, Refreshed for Today
              </h2>

              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  lineHeight: 1.65,
                  maxWidth: '780px',
                }}
              >
                Smoke Plus (also known locally as Bartley Smoke Plus) has anchored this corner for
                roughly two decades. Now under new ownership, we&apos;ve modernized the shop with
                brighter lighting, clean glass displays, and chilled beer coolers—keeping every
                trusted specialty item you expect while making quick everyday stops effortless.
              </p>
            </div>

            {/* 3 Highlights Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '16px',
                marginBottom: '18px',
              }}
            >
              {STORE_INFO.aboutHighlights.map((item) => (
                <div
                  key={item.label}
                  className="glass-panel glass-specular"
                  style={{ padding: '22px' }}
                >
                  <div
                    className="heading-display"
                    style={{
                      fontSize: '2.2rem',
                      color: '#7dd3fc',
                      marginBottom: '6px',
                    }}
                  >
                    {item.metric}
                  </div>
                  <h3
                    className="heading-display"
                    style={{ fontSize: '1.12rem', marginBottom: '8px' }}
                  >
                    {item.label}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            {/* 3 Ontario Store Policies */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '14px',
              }}
            >
              {STORE_INFO.policies.map((policy) => (
                <div
                  key={policy.title}
                  className="glass-panel-subtle"
                  style={{ padding: '18px 20px' }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.92rem',
                      marginBottom: '6px',
                      color: '#f8fafc',
                    }}
                  >
                    {policy.title}
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                    {policy.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            STAGE 04: WHAT WE'RE SELLING — INTERACTIVE GLASS CATALOG
           ================================================================ */}
        <CatalogSection
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* ================================================================
            STAGE 05: VISIT & HOURS — COUNTER & CONTACT
           ================================================================ */}
        <section id="visit" className="stage-section" style={{ minHeight: '90vh' }}>
          <div
            className="glass-panel glass-specular"
            style={{
              padding: 'clamp(26px, 4vw, 44px)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '28px',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#7dd3fc',
                  marginBottom: '12px',
                }}
              >
                <Clock size={16} />
                <span className="mono-tag">05 · Visit Smoke Plus · Brampton</span>
              </div>

              <h2
                className="heading-display"
                style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.8rem)', marginBottom: '12px' }}
              >
                Stop By the Counter Today
              </h2>

              <p
                style={{
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  fontSize: '0.95rem',
                  marginBottom: '22px',
                }}
              >
                All purchases are completed in-store at 1 Bartley Bull Pkwy. Have a question about a
                specific cigar, beer pack, or glass piece? Give our front desk a quick ring before
                heading over.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <a href={STORE_INFO.phoneHref} className="glass-btn glass-btn-primary">
                  <Phone size={15} />
                  <span>Call {STORE_INFO.phone}</span>
                </a>
                <a
                  href={STORE_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-btn"
                >
                  <MapPin size={15} />
                  <span>Open in Google Maps</span>
                </a>
                <button
                  type="button"
                  onClick={() => smoothScrollToProgress(0, 1400)}
                  className="glass-btn"
                >
                  <ArrowUp size={15} />
                  <span>Back to Aerial Geo</span>
                </button>
              </div>
            </div>

            {/* Hours & Location Glass Bento */}
            <div style={{ display: 'grid', gap: '14px' }}>
              <div className="glass-panel-subtle" style={{ padding: '20px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px',
                  }}
                >
                  <span className="mono-tag" style={{ color: '#94a3b8' }}>
                    Store Hours (Eastern Time)
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      color: openStatus.isOpen ? '#6ee7b7' : '#fcd34d',
                    }}
                  >
                    <span className={openStatus.isOpen ? 'open-dot' : 'closed-dot'} />
                    {openStatus.isOpen ? 'Open Now' : 'Closed'}
                  </span>
                </div>

                <div style={{ display: 'grid', gap: '10px' }}>
                  {STORE_INFO.hours.map((row) => (
                    <div
                      key={row.days}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.92rem',
                        paddingBottom: '8px',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      <span style={{ color: 'var(--text-secondary)' }}>{row.days}</span>
                      <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                        {row.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel-subtle" style={{ padding: '20px' }}>
                <div className="mono-tag" style={{ color: '#94a3b8', marginBottom: '8px' }}>
                  Address &amp; Intersection
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
                  {STORE_INFO.addressLine1}, {STORE_INFO.addressLine2}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {STORE_INFO.coordinates.intersection} · {STORE_INFO.country}
                </div>
              </div>
            </div>
          </div>

          <footer
            style={{
              marginTop: '28px',
              textAlign: 'center',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              paddingBottom: '28px',
            }}
          >
            Smoke Plus · Brampton, Ontario · 19+ Valid Photo ID Required · In-Store Purchases Only
            · No Cannabis Sold
          </footer>
        </section>
      </main>

      {/* Non-blocking 19+ Ontario Compliance Pill */}
      {!ageBannerDismissed && (
        <div
          className="glass-pill"
          style={{
            position: 'fixed',
            bottom: '18px',
            right: '22px',
            zIndex: 45,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 10px 8px 14px',
            maxWidth: 'calc(100vw - 32px)',
            fontSize: '0.76rem',
            color: 'var(--text-secondary)',
          }}
        >
          <ShieldCheck size={15} color="#fbbf24" style={{ flexShrink: 0 }} />
          <span>19+ Ontario · ID checked under 25 · In-store only</span>
          <button
            type="button"
            onClick={() => setAgeBannerDismissed(true)}
            style={{
              border: 'none',
              background: 'rgba(255,255,255,0.16)',
              color: '#fff',
              borderRadius: '999px',
              padding: '4px 10px',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Got it
          </button>
        </div>
      )}
    </>
  );
}
