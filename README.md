# Smoke Plus · Brampton — 3D Spatial Glass Storefront

A scroll-driven 3D WebGL storefront built with React, Vite, and Three.js for **Smoke Plus** (`1 Bartley Bull Pkwy, Brampton, ON L6W 3T7, Canada`).

## Features
- **Aerial Geo-Descent to Storefront**: Starts above Brampton (`43.6677° N, 79.7338° W`) with real-time satellite imagery and descends smoothly along a `CatmullRomCurve3` flight path through animated glass entrance doors into the interior showroom.
- **Google Maps / Google Earth & Live Satellite Background**: Streams live Esri World Imagery + Transportation overlays out of the box, with an in-app option (`Earth / Maps`) to plug in a Google Maps Platform API key (`VITE_GOOGLE_MAPS_API_KEY`) for Google Map Tiles and a 360° Google Street View panorama.
- **Frosted Glass UI & Navigation**: Floating glass navbar, spatial depth rail, live Brampton (`America/Toronto`) open/closed status, About section, Visit & Hours card, and interactive **What We're Selling** department filter/search with detail modals.

## Getting Started

```bash
npm install
npm run dev
```

To enable Google Map Tiles & Street View in Three.js, optionally set `VITE_GOOGLE_MAPS_API_KEY` in `.env` or paste it via the **Earth / Maps** button in the app.
