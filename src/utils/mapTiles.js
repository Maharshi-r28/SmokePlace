import * as THREE from 'three';

export const BRAMPTON_LAT = 43.6677;
export const BRAMPTON_LNG = -79.7338;

/**
 * Convert lat/lng to fractional Slippy Map tile coordinates at zoom z.
 */
export function latLngToTileFraction(lat, lng, zoom) {
  const n = Math.pow(2, zoom);
  const xFloat = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const yFloat =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { xFloat, yFloat, x: Math.floor(xFloat), y: Math.floor(yFloat) };
}

/**
 * Compute real-world meters per 256px tile at given latitude and zoom.
 */
export function metersPerTile(lat, zoom) {
  const earthCircumference = 40075016.686;
  const latRad = (lat * Math.PI) / 180;
  return (earthCircumference * Math.cos(latRad)) / Math.pow(2, zoom);
}

function loadImageCORS(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

let cachedGoogleSession = { key: '', session: '' };

async function getGoogleMapSession(apiKey, mapType = 'satellite') {
  if (cachedGoogleSession.key === apiKey && cachedGoogleSession.session) {
    return cachedGoogleSession.session;
  }
  const resp = await fetch(
    `https://tile.googleapis.com/v1/createSession?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mapType,
        language: 'en-CA',
        region: 'CA',
        overlay: mapType === 'satellite',
      }),
    }
  );
  if (!resp.ok) {
    throw new Error(`Google Map Tiles session error: ${resp.status}`);
  }
  const data = await resp.json();
  cachedGoogleSession = { key: apiKey, session: data.session };
  return data.session;
}

/**
 * Fetches a 5x5 stitched satellite CanvasTexture centered precisely on (lat, lng).
 * Uses Google Map Tiles API when a Google Maps Platform API key is supplied,
 * otherwise falls back to live Esri World Imagery + Transportation overlay tiles.
 */
export async function buildSatelliteGroundTexture({
  lat = BRAMPTON_LAT,
  lng = BRAMPTON_LNG,
  zoom = 18,
  gridRadius = 2,
  googleApiKey = '',
  includeRoadLabels = true,
}) {
  const tileSize = 256;
  const gridCount = gridRadius * 2 + 1;
  const canvasSize = gridCount * tileSize;

  const canvas = document.createElement('canvas');
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext('2d');

  // Deep fallback fill while tiles paint
  ctx.fillStyle = '#0b1322';
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  const { xFloat, yFloat, x: centerX, y: centerY } = latLngToTileFraction(
    lat,
    lng,
    zoom
  );

  // Offset so the exact store coordinate sits right at the center of the canvas
  const fracX = xFloat - centerX;
  const fracY = yFloat - centerY;
  const pixelShiftX = (0.5 - fracX) * tileSize;
  const pixelShiftY = (0.5 - fracY) * tileSize;

  let googleSession = '';
  let sourceUsed = 'esri';

  if (googleApiKey && googleApiKey.trim()) {
    try {
      googleSession = await getGoogleMapSession(googleApiKey.trim(), 'satellite');
      sourceUsed = 'google';
    } catch (err) {
      console.warn('Falling back to Esri live satellite imagery:', err);
      sourceUsed = 'esri';
    }
  }

  const tilePromises = [];

  for (let dy = -gridRadius; dy <= gridRadius; dy++) {
    for (let dx = -gridRadius; dx <= gridRadius; dx++) {
      const tx = centerX + dx;
      const ty = centerY + dy;
      const drawX = (dx + gridRadius) * tileSize + pixelShiftX;
      const drawY = (dy + gridRadius) * tileSize + pixelShiftY;

      const baseUrl =
        sourceUsed === 'google'
          ? `https://tile.googleapis.com/v1/2dtiles/${zoom}/${tx}/${ty}?session=${encodeURIComponent(
              googleSession
            )}&key=${encodeURIComponent(googleApiKey.trim())}`
          : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`;

      tilePromises.push(
        loadImageCORS(baseUrl)
          .then((img) => {
            ctx.drawImage(img, drawX, drawY, tileSize, tileSize);
          })
          .catch(() => null)
      );
    }
  }

  await Promise.all(tilePromises);

  // Composite real road lines & street names on top
  if (includeRoadLabels) {
    const labelPromises = [];
    for (let dy = -gridRadius; dy <= gridRadius; dy++) {
      for (let dx = -gridRadius; dx <= gridRadius; dx++) {
        const tx = centerX + dx;
        const ty = centerY + dy;
        const drawX = (dx + gridRadius) * tileSize + pixelShiftX;
        const drawY = (dy + gridRadius) * tileSize + pixelShiftY;

        const overlayUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/${zoom}/${ty}/${tx}`;
        labelPromises.push(
          loadImageCORS(overlayUrl)
            .then((img) => {
              ctx.save();
              ctx.globalAlpha = 0.78;
              ctx.drawImage(img, drawX, drawY, tileSize, tileSize);
              ctx.restore();
            })
            .catch(() => null)
        );
      }
    }
    await Promise.all(labelPromises);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const spanMeters = metersPerTile(lat, zoom) * gridCount;
  return { texture, spanMeters, sourceUsed };
}

/**
 * Fetches a stitched 360-degree Google Street View panorama texture around 1 Bartley Bull Pkwy
 * when a Google Maps Platform API key is provided.
 */
export async function buildStreetViewPanoramaTexture({
  lat = BRAMPTON_LAT,
  lng = BRAMPTON_LNG,
  googleApiKey = '',
}) {
  if (!googleApiKey || !googleApiKey.trim()) return null;

  const headings = [0, 90, 180, 270];
  const tileW = 640;
  const tileH = 480;
  const canvas = document.createElement('canvas');
  canvas.width = tileW * headings.length;
  canvas.height = tileH;
  const ctx = canvas.getContext('2d');

  try {
    const images = await Promise.all(
      headings.map((heading) =>
        loadImageCORS(
          `https://maps.googleapis.com/maps/api/streetview?size=${tileW}x${tileH}&location=${lat},${lng}&heading=${heading}&pitch=6&fov=92&key=${encodeURIComponent(
            googleApiKey.trim()
          )}`
        )
      )
    );
    images.forEach((img, idx) => {
      ctx.drawImage(img, idx * tileW, 0, tileW, tileH);
    });
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.needsUpdate = true;
    return texture;
  } catch (err) {
    console.warn('Could not load Street View panorama:', err);
    return null;
  }
}

/**
 * Generates a soft radial alpha mask so satellite terrain fades gracefully into the horizon.
 */
export function createRadialFadeAlphaTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.16,
    size / 2,
    size / 2,
    size * 0.5
  );
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.65, '#d4d4d4');
  grad.addColorStop(1, '#000000');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
