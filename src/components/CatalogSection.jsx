import { useMemo, useState } from 'react';
import { Search, Phone, ShieldAlert, Check, Sparkles, X } from 'lucide-react';
import { PRODUCT_CATEGORIES, STORE_INFO } from '../data/storeData';

export default function CatalogSection({ activeCategory, onSelectCategory }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModalCat, setSelectedModalCat] = useState(null);

  const filteredCategories = useMemo(() => {
    return PRODUCT_CATEGORIES.filter((cat) => {
      const matchesTab = activeCategory === 'all' || cat.id === activeCategory;
      if (!matchesTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.summary.toLowerCase().includes(q) ||
        cat.items.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  return (
    <section
      id="catalog"
      className="stage-section"
      style={{ minHeight: '115vh', justifyContent: 'flex-start', paddingTop: '110px' }}
    >
      {/* Header & filter controls */}
      <div
        className="glass-panel glass-specular"
        style={{
          padding: 'clamp(22px, 3.2vw, 34px)',
          marginBottom: '26px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '20px',
            marginBottom: '22px',
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '10px',
                color: '#7dd3fc',
              }}
            >
              <Sparkles size={15} />
              <span className="mono-tag">04 · Inside the Glass Aisles</span>
            </div>
            <h2
              className="heading-display"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', marginBottom: '10px' }}
            >
              What We&apos;re Selling
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.96rem' }}>
              Browse every department inside our refreshed Brampton store—from newly added cold beer
              and everyday snacks to glassware, vapour hardware, and humidors. All purchases are
              completed in-store at the counter (19+ ID required).
            </p>
          </div>

          {/* Search box */}
          <div
            style={{
              position: 'relative',
              minWidth: 'min(320px, 100%)',
              flex: '0 1 340px',
            }}
          >
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'rgba(226, 232, 240, 0.65)',
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search beer, Zippo, VUSE, grinder..."
              aria-label="Search store departments and products"
              style={{
                width: '100%',
                padding: '12px 16px 12px 42px',
                borderRadius: '999px',
                border: '1px solid rgba(255, 255, 255, 0.24)',
                background: 'rgba(15, 23, 42, 0.56)',
                color: '#f8fafc',
                fontSize: '0.88rem',
                outline: 'none',
                backdropFilter: 'blur(12px)',
              }}
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`nav-link-btn ${activeCategory === 'all' ? 'active' : ''}`}
            style={{
              border: '1px solid rgba(255,255,255,0.16)',
              background:
                activeCategory === 'all'
                  ? 'rgba(255,255,255,0.22)'
                  : 'rgba(15,23,42,0.38)',
            }}
          >
            All Departments ({PRODUCT_CATEGORIES.length})
          </button>

          {PRODUCT_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`nav-link-btn ${isSelected ? 'active' : ''}`}
                style={{
                  border: `1px solid ${
                    isSelected ? cat.accent : 'rgba(255,255,255,0.14)'
                  }`,
                  background: isSelected
                    ? 'rgba(255,255,255,0.2)'
                    : 'rgba(15,23,42,0.34)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: cat.accent,
                    boxShadow: `0 0 8px ${cat.accent}`,
                  }}
                />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Glass Cards Grid */}
      {filteredCategories.length === 0 ? (
        <div
          className="glass-panel-subtle"
          style={{ padding: '42px 24px', textAlign: 'center', color: 'var(--text-secondary)' }}
        >
          No shelf items matched &ldquo;{searchQuery}&rdquo;. Try clearing your search or calling{' '}
          <a href={STORE_INFO.phoneHref} style={{ color: '#7dd3fc' }}>
            {STORE_INFO.phone}
          </a>
          .
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '18px',
          }}
        >
          {filteredCategories.map((cat) => (
            <article
              key={cat.id}
              onClick={() => setSelectedModalCat(cat)}
              className="glass-panel glass-specular glass-product-card"
              style={{
                padding: '24px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginBottom: '14px',
                  }}
                >
                  <span
                    className="mono-tag"
                    style={{
                      color: cat.accent,
                      background: 'rgba(15, 23, 42, 0.55)',
                      border: `1px solid ${cat.accent}55`,
                      padding: '4px 10px',
                      borderRadius: '999px',
                    }}
                  >
                    {cat.aisle}
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: 'rgba(226, 232, 240, 0.85)',
                      background: 'rgba(255, 255, 255, 0.1)',
                      padding: '4px 10px',
                      borderRadius: '999px',
                    }}
                  >
                    {cat.badge}
                  </span>
                </div>

                <h3
                  className="heading-display"
                  style={{ fontSize: '1.35rem', marginBottom: '10px' }}
                >
                  {cat.name}
                </h3>

                <p
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.55,
                    marginBottom: '16px',
                  }}
                >
                  {cat.summary}
                </p>

                <ul
                  style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                  }}
                >
                  {cat.items.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.84rem',
                        color: '#f1f5f9',
                      }}
                    >
                      <Check size={14} color={cat.accent} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  paddingTop: '14px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span>Click for aisle details</span>
                <span style={{ color: '#e2e8f0', fontWeight: 600 }}>In-Store →</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Ontario compliance & call-ahead strip */}
      <div
        className="glass-panel-subtle"
        style={{
          marginTop: '22px',
          padding: '18px 22px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '720px' }}>
          <ShieldAlert size={20} color="#fbbf24" style={{ flexShrink: 0 }} />
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Per Canadian &amp; Ontario regulations, specific tobacco &amp; vapour brands and prices
            are not displayed online. Need to confirm if a specific brand or piece is on the shelf?
          </p>
        </div>

        <a href={STORE_INFO.phoneHref} className="glass-btn">
          <Phone size={15} />
          <span>Call {STORE_INFO.phone}</span>
        </a>
      </div>

      {/* Frosted Glass Detail Modal for inspecting a department */}
      {selectedModalCat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedModalCat.name}
          onClick={() => setSelectedModalCat(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(3, 7, 18, 0.65)',
            backdropFilter: 'blur(10px)',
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
              maxWidth: '540px',
              width: '100%',
              padding: '28px',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedModalCat(null)}
              aria-label="Close department details"
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(15,23,42,0.5)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>

            <span
              className="mono-tag"
              style={{ color: selectedModalCat.accent, display: 'block', marginBottom: '8px' }}
            >
              {selectedModalCat.aisle} · {selectedModalCat.badge}
            </span>
            <h3 className="heading-display" style={{ fontSize: '1.75rem', marginBottom: '12px' }}>
              {selectedModalCat.name}
            </h3>
            <p
              style={{
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                marginBottom: '18px',
                fontSize: '0.94rem',
              }}
            >
              {selectedModalCat.summary}
            </p>

            <div
              className="glass-panel-subtle"
              style={{ padding: '16px', marginBottom: '18px' }}
            >
              <div className="mono-tag" style={{ color: '#94a3b8', marginBottom: '10px' }}>
                Stocked Highlights
              </div>
              <div style={{ display: 'grid', gap: '8px' }}>
                {selectedModalCat.items.map((item) => (
                  <div
                    key={item}
                    style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '0.9rem' }}
                  >
                    <Check size={15} color={selectedModalCat.accent} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <p
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                marginBottom: '20px',
                lineHeight: 1.5,
              }}
            >
              {selectedModalCat.note}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <a href={STORE_INFO.phoneHref} className="glass-btn glass-btn-primary">
                <Phone size={15} />
                <span>Call to Check Stock</span>
              </a>
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="glass-btn"
              >
                <span>Visit at 1 Bartley Bull Pkwy</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
