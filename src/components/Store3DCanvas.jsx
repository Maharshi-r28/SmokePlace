import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BRAMPTON_LAT,
  BRAMPTON_LNG,
  buildSatelliteGroundTexture,
  buildStreetViewPanoramaTexture,
  createRadialFadeAlphaTexture,
} from '../utils/mapTiles';

function createSignTexture(text, subtext, bgColor = '#b91c1c') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#7f1d1d');
  grad.addColorStop(0.5, bgColor);
  grad.addColorStop(1, '#991b1b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 108px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255,255,255,0.65)';
  ctx.shadowBlur = 22;
  ctx.fillText(text, 512, 112);

  ctx.shadowBlur = 8;
  ctx.fillStyle = 'rgba(254, 226, 226, 0.92)';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText(subtext, 512, 198);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createStreetLabelTexture(title) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, 20, 480, 88, 44);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '600 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function Store3DCanvas({
  scrollProgressRef,
  activeCategory,
  googleApiKey = '',
  onMapStatusChange,
}) {
  const containerRef = useRef(null);
  const categoryAccentRef = useRef(activeCategory);
  const terrainRefs = useRef({
    wideMat: null,
    wideMesh: null,
    detailMat: null,
    detailMesh: null,
    streetDomeMat: null,
    streetDomeMesh: null,
  });

  useEffect(() => {
    categoryAccentRef.current = activeCategory;
  }, [activeCategory]);

  // Load / reload real-time Google Maps, Google Earth, or Live Satellite imagery whenever key changes
  useEffect(() => {
    let cancelled = false;

    async function loadLiveEarthImagery() {
      onMapStatusChange?.({
        loading: true,
        source: googleApiKey ? 'google' : 'satellite',
        streetViewActive: false,
      });

      try {
        const [wideResult, detailResult, streetTex] = await Promise.all([
          buildSatelliteGroundTexture({
            lat: BRAMPTON_LAT,
            lng: BRAMPTON_LNG,
            zoom: 16,
            gridRadius: 2,
            googleApiKey,
            includeRoadLabels: false,
          }),
          buildSatelliteGroundTexture({
            lat: BRAMPTON_LAT,
            lng: BRAMPTON_LNG,
            zoom: 18,
            gridRadius: 2,
            googleApiKey,
            includeRoadLabels: true,
          }),
          buildStreetViewPanoramaTexture({
            lat: BRAMPTON_LAT,
            lng: BRAMPTON_LNG,
            googleApiKey,
          }),
        ]);

        if (cancelled) return;

        const {
          wideMat,
          wideMesh,
          detailMat,
          detailMesh,
          streetDomeMat,
          streetDomeMesh,
        } = terrainRefs.current;

        if (wideMat && wideMesh) {
          wideMat.map = wideResult.texture;
          wideMat.needsUpdate = true;
          wideMesh.scale.set(wideResult.spanMeters, wideResult.spanMeters, 1);
        }

        if (detailMat && detailMesh) {
          detailMat.map = detailResult.texture;
          detailMat.needsUpdate = true;
          detailMesh.scale.set(detailResult.spanMeters, detailResult.spanMeters, 1);
        }

        if (streetDomeMat && streetDomeMesh) {
          if (streetTex) {
            streetDomeMat.map = streetTex;
            streetDomeMat.opacity = 0.85;
            streetDomeMat.needsUpdate = true;
            streetDomeMesh.visible = true;
          } else {
            streetDomeMesh.visible = false;
          }
        }

        onMapStatusChange?.({
          loading: false,
          source: detailResult.sourceUsed === 'google' ? 'google' : 'satellite',
          streetViewActive: Boolean(streetTex),
        });
      } catch (err) {
        if (!cancelled) {
          console.warn('Live satellite load warning:', err);
          onMapStatusChange?.({
            loading: false,
            source: 'fallback',
            streetViewActive: false,
          });
        }
      }
    }

    loadLiveEarthImagery();
    return () => {
      cancelled = true;
    };
  }, [googleApiKey, onMapStatusChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color('#071021');
    const interiorFogColor = new THREE.Color('#0c1526');
    scene.background = skyColor.clone();
    scene.fog = new THREE.FogExp2('#071021', 0.0042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.15,
      1200
    );

    // Lights
    const hemiLight = new THREE.HemisphereLight('#dbeafe', '#1e293b', 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#f8fafc', 1.45);
    sunLight.position.set(35, 65, 42);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 160;
    sunLight.shadow.camera.left = -36;
    sunLight.shadow.camera.right = 36;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -36;
    scene.add(sunLight);

    const storeMainLight = new THREE.PointLight('#ffdca8', 24, 24, 1.5);
    storeMainLight.position.set(0, 4.4, 0.5);
    scene.add(storeMainLight);

    const storeBackLight = new THREE.PointLight('#ffe4c4', 20, 22, 1.5);
    storeBackLight.position.set(-0.5, 4.3, -5.8);
    scene.add(storeBackLight);

    const coolerLight = new THREE.PointLight('#7dd3fc', 16, 14, 1.6);
    coolerLight.position.set(4.5, 2.8, -1.5);
    scene.add(coolerLight);

    const signGlowLight = new THREE.PointLight('#ef4444', 12, 15, 1.7);
    signGlowLight.position.set(0, 4.2, 8.2);
    scene.add(signGlowLight);

    // Shared materials
    const sidewalkMat = new THREE.MeshPhysicalMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.12,
      transparent: true,
      opacity: 0.88,
    });
    const cityGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#7dd3fc',
      emissive: '#0c4a6e',
      emissiveIntensity: 0.18,
      roughness: 0.14,
      metalness: 0.12,
      transparent: true,
      opacity: 0.28,
    });
    const storefrontGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      roughness: 0.06,
      metalness: 0.05,
      transmission: 0.82,
      thickness: 0.25,
      ior: 1.5,
      reflectivity: 0.95,
      transparent: true,
      opacity: 0.92,
    });
    const vitrineGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#f0f9ff',
      roughness: 0.05,
      metalness: 0.04,
      transmission: 0.85,
      thickness: 0.15,
      ior: 1.48,
      transparent: true,
      opacity: 0.85,
    });
    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.24,
      metalness: 0.88,
    });
    const darkFrameMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.36,
      metalness: 0.7,
    });
    const warmOakMat = new THREE.MeshStandardMaterial({
      color: '#b07b4f',
      roughness: 0.52,
      metalness: 0.06,
    });
    const interiorFloorMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.28,
      metalness: 0.14,
    });
    const interiorWallMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.65,
      metalness: 0.05,
    });

    // =========================================================================
    // 1. REAL-TIME SATELLITE / GOOGLE EARTH TERRAIN LAYERS (BRAMPTON, ON)
    // =========================================================================
    const districtGroup = new THREE.Group();
    scene.add(districtGroup);

    const radialAlphaTex = createRadialFadeAlphaTexture();

    // Wide Brampton aerial satellite horizon (Zoom 16, ~2.2km across)
    const wideMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.92,
      metalness: 0.04,
      alphaMap: radialAlphaTex,
      transparent: true,
    });
    const wideMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wideMat);
    wideMesh.rotation.x = -Math.PI / 2;
    wideMesh.position.y = -0.14;
    wideMesh.scale.set(1800, 1800, 1);
    wideMesh.receiveShadow = true;
    districtGroup.add(wideMesh);

    // High-resolution Plaza & Intersection satellite ground (Zoom 18, ~550m across)
    const detailMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.88,
      metalness: 0.05,
      alphaMap: radialAlphaTex,
      transparent: true,
    });
    const detailMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), detailMat);
    detailMesh.rotation.x = -Math.PI / 2;
    detailMesh.position.y = -0.06;
    detailMesh.scale.set(520, 520, 1);
    detailMesh.receiveShadow = true;
    districtGroup.add(detailMesh);

    // 360-Degree Google Street View Panorama Cylinder (active when Google API key is provided)
    const streetDomeMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.85,
    });
    const streetDomeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(72, 72, 34, 48, 1, true),
      streetDomeMat
    );
    streetDomeMesh.position.set(0, 13, 0);
    streetDomeMesh.visible = false;
    districtGroup.add(streetDomeMesh);

    terrainRefs.current = {
      wideMat,
      wideMesh,
      detailMat,
      detailMesh,
      streetDomeMat,
      streetDomeMesh,
    };

    // Floating street label badges over the real satellite roads
    const bartleySprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createStreetLabelTexture('BARTLEY BULL PKWY'),
        transparent: true,
        opacity: 0.92,
      })
    );
    bartleySprite.position.set(16, 3.2, 16);
    bartleySprite.scale.set(12, 3, 1);
    districtGroup.add(bartleySprite);

    const hurontarioSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createStreetLabelTexture('HURONTARIO ST'),
        transparent: true,
        opacity: 0.92,
      })
    );
    hurontarioSprite.position.set(-34, 3.5, -4);
    hurontarioSprite.scale.set(11.5, 2.8, 1);
    districtGroup.add(hurontarioSprite);

    // Storefront architectural pad right on top of the satellite lot
    const plazaPad = new THREE.Mesh(new THREE.BoxGeometry(19, 0.14, 24), sidewalkMat);
    plazaPad.position.set(0, 0.01, -1);
    plazaPad.receiveShadow = true;
    districtGroup.add(plazaPad);

    // Translucent glass neighbourhood volume silhouettes so real satellite imagery stays visible below
    const glassVolumeCoords = [
      [-15, -4, 8, 4.4, 11],
      [15, -4, 8, 4.6, 11],
      [-46, -12, 14, 10, 16],
      [-12, 36, 16, 6, 12],
      [22, 34, 15, 8.5, 13],
      [38, -8, 14, 7, 15],
      [16, -38, 18, 11, 14],
    ];
    glassVolumeCoords.forEach(([bx, bz, bw, bh, bd]) => {
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), cityGlassMat);
      bMesh.position.set(bx, bh / 2, bz);
      districtGroup.add(bMesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(bw, bh, bd)),
        new THREE.LineBasicMaterial({
          color: '#7dd3fc',
          transparent: true,
          opacity: 0.28,
        })
      );
      edges.position.copy(bMesh.position);
      districtGroup.add(edges);
    });

    // =========================================================================
    // 2. AERIAL GEO-LOCATION BEACON (Visible from Earth height, fades inside)
    // =========================================================================
    const geoGroup = new THREE.Group();
    geoGroup.position.set(0, 0, 2);
    scene.add(geoGroup);

    const ring1Mat = new THREE.MeshBasicMaterial({
      color: '#ef4444',
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(10.5, 11.2, 64), ring1Mat);
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.y = 6.2;
    geoGroup.add(ring1);

    const ring2Mat = new THREE.MeshBasicMaterial({
      color: '#7dd3fc',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    });
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(17.2, 17.7, 64), ring2Mat);
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = 6.2;
    geoGroup.add(ring2);

    const beamMat = new THREE.MeshBasicMaterial({
      color: '#ef4444',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const geoBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 1.8, 32, 24, 1, true),
      beamMat
    );
    geoBeam.position.y = 22;
    geoGroup.add(geoBeam);

    const pinMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(2.1, 0),
      new THREE.MeshPhysicalMaterial({
        color: '#ef4444',
        emissive: '#dc2626',
        emissiveIntensity: 0.95,
        roughness: 0.12,
        metalness: 0.2,
        transparent: true,
        opacity: 0.92,
      })
    );
    pinMesh.position.y = 12.5;
    geoGroup.add(pinMesh);

    // =========================================================================
    // 3. SMOKE PLUS STOREFRONT & ANIMATED GLASS DOORS
    // =========================================================================
    const storeGroup = new THREE.Group();
    scene.add(storeGroup);

    const storeFloor = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.14, 16.4), interiorFloorMat);
    storeFloor.position.set(0, 0.14, -2);
    storeFloor.receiveShadow = true;
    storeGroup.add(storeFloor);

    const storeCeiling = new THREE.Mesh(
      new THREE.BoxGeometry(13.6, 0.35, 16.8),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 })
    );
    storeCeiling.position.set(0, 5.15, -2);
    storeGroup.add(storeCeiling);

    const ledStripMat = new THREE.MeshBasicMaterial({ color: '#fff7ed' });
    [-3.2, 0, 3.2].forEach((lx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 13.5), ledStripMat);
      strip.position.set(lx, 4.95, -2);
      storeGroup.add(strip);
    });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(13.2, 5.0, 0.3), interiorWallMat);
    backWall.position.set(0, 2.6, -10.1);
    storeGroup.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 16.2), interiorWallMat);
    leftWall.position.set(-6.5, 2.6, -2);
    storeGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 16.2), interiorWallMat);
    rightWall.position.set(6.5, 2.6, -2);
    storeGroup.add(rightWall);

    const leftWindow = new THREE.Mesh(new THREE.BoxGeometry(4.3, 3.6, 0.1), storefrontGlassMat);
    leftWindow.position.set(-4.35, 1.95, 6.0);
    storeGroup.add(leftWindow);

    const rightWindow = new THREE.Mesh(new THREE.BoxGeometry(4.3, 3.6, 0.1), storefrontGlassMat);
    rightWindow.position.set(4.35, 1.95, 6.0);
    storeGroup.add(rightWindow);

    const topTransom = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.35, 0.25), darkFrameMat);
    topTransom.position.set(0, 4.42, 6.05);
    storeGroup.add(topTransom);

    [-2.15, 2.15].forEach((mx) => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.7, 0.2), darkFrameMat);
      mullion.position.set(mx, 1.95, 6.0);
      storeGroup.add(mullion);
    });

    const leftDoorGroup = new THREE.Group();
    leftDoorGroup.position.set(-1.02, 1.92, 5.96);
    const leftDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.02, 3.55, 0.08), storefrontGlassMat);
    const leftDoorHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.15, 12),
      brushedMetalMat
    );
    leftDoorHandle.position.set(0.82, 0, 0.1);
    const leftDoorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.1, 0.11), darkFrameMat);
    leftDoorFrameTop.position.y = 1.75;
    leftDoorGroup.add(leftDoorGlass, leftDoorHandle, leftDoorFrameTop);
    storeGroup.add(leftDoorGroup);

    const rightDoorGroup = new THREE.Group();
    rightDoorGroup.position.set(1.02, 1.92, 5.96);
    const rightDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.02, 3.55, 0.08), storefrontGlassMat);
    const rightDoorHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.15, 12),
      brushedMetalMat
    );
    rightDoorHandle.position.set(-0.82, 0, 0.1);
    const rightDoorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.1, 0.11), darkFrameMat);
    rightDoorFrameTop.position.y = 1.75;
    rightDoorGroup.add(rightDoorGlass, rightDoorHandle, rightDoorFrameTop);
    storeGroup.add(rightDoorGroup);

    const signTexture = createSignTexture('SMOKE +', '1 BARTLEY BULL PKWY · BRAMPTON');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.45, 0.28),
      new THREE.MeshStandardMaterial({
        map: signTexture,
        emissive: '#ef4444',
        emissiveMap: signTexture,
        emissiveIntensity: 0.72,
        roughness: 0.18,
      })
    );
    signBoard.position.set(0, 4.45, 6.26);
    storeGroup.add(signBoard);

    // =========================================================================
    // 4. INTERIOR ARCHITECTURE: COUNTER, COLD BEER VAULT & GLASS VITRINES
    // =========================================================================
    const counterGroup = new THREE.Group();
    counterGroup.position.set(-3.7, 0.2, 0.8);
    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 5.2), warmOakMat);
    counterBase.position.y = 0.525;
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 5.4), vitrineGlassMat);
    counterTop.position.y = 1.09;
    const counterSneezeGuard = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.55, 4.8),
      vitrineGlassMat
    );
    counterSneezeGuard.position.set(0.65, 1.38, 0);
    counterGroup.add(counterBase, counterTop, counterSneezeGuard);

    const backDisplayRack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.1, 5.6), darkFrameMat);
    backDisplayRack.position.set(-2.3, 1.7, 0);
    counterGroup.add(backDisplayRack);
    for (let sy = 0.7; sy <= 2.7; sy += 0.65) {
      const shelfGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.05, 5.2),
        new THREE.MeshBasicMaterial({ color: '#fde68a' })
      );
      shelfGlow.position.set(-2.22, sy, 0);
      counterGroup.add(shelfGlow);
    }
    storeGroup.add(counterGroup);

    const vaultGroup = new THREE.Group();
    vaultGroup.position.set(5.65, 0.2, -1.6);
    const vaultFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.6, 8.2), darkFrameMat);
    vaultFrame.position.y = 1.8;
    vaultGroup.add(vaultFrame);

    const vaultBackdrop = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 3.1, 7.6),
      new THREE.MeshBasicMaterial({ color: '#0ea5e9' })
    );
    vaultBackdrop.position.set(0.35, 1.85, 0);
    vaultGroup.add(vaultBackdrop);

    for (let bz = -2.5; bz <= 2.5; bz += 2.5) {
      const coolerDoor = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 3.0, 2.35),
        vitrineGlassMat
      );
      coolerDoor.position.set(-0.58, 1.8, bz);
      vaultGroup.add(coolerDoor);
    }

    const canColors = ['#f59e0b', '#ef4444', '#38bdf8', '#22c55e', '#e2e8f0'];
    for (let sy = 0.85; sy <= 2.85; sy += 0.65) {
      for (let cz = -3.2; cz <= 3.2; cz += 0.55) {
        const can = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.12, 0.36, 10),
          new THREE.MeshStandardMaterial({
            color: canColors[Math.abs(Math.round(cz * 3 + sy)) % canColors.length],
            metalness: 0.72,
            roughness: 0.25,
          })
        );
        can.position.set(-0.1, sy, cz);
        vaultGroup.add(can);
      }
    }
    storeGroup.add(vaultGroup);

    const displayItems = [];
    const vitrineConfigs = [
      { x: 0.6, z: -4.2, color: '#a78bfa', type: 'glassware' },
      { x: -2.8, z: -6.4, color: '#34d399', type: 'prep' },
      { x: 2.2, z: -7.4, color: '#f97316', type: 'lighters' },
    ];

    vitrineConfigs.forEach(({ x, z, color, type }) => {
      const vitrine = new THREE.Group();
      vitrine.position.set(x, 0.2, z);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.95, 1.5),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.4 })
      );
      plinth.position.y = 0.475;
      vitrine.add(plinth);

      const rim = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.05, 1.3),
        new THREE.MeshBasicMaterial({ color })
      );
      rim.position.y = 0.97;
      vitrine.add(rim);

      const glassCube = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.35, 1.32), vitrineGlassMat);
      glassCube.position.y = 1.66;
      vitrine.add(glassCube);

      const heroGroup = new THREE.Group();
      heroGroup.position.y = 1.48;

      if (type === 'glassware') {
        const beaker = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.55, 24),
          new THREE.MeshPhysicalMaterial({
            color: '#c4b5fd',
            transmission: 0.85,
            roughness: 0.05,
            ior: 1.5,
            thickness: 0.2,
          })
        );
        const neck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.11, 0.65, 20),
          new THREE.MeshPhysicalMaterial({
            color: '#e0f2fe',
            transmission: 0.85,
            roughness: 0.05,
            ior: 1.5,
          })
        );
        neck.position.y = 0.38;
        heroGroup.add(beaker, neck);
      } else if (type === 'prep') {
        const grinder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.26, 0.22, 24),
          new THREE.MeshStandardMaterial({ color: '#34d399', metalness: 0.85, roughness: 0.18 })
        );
        const canister = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.42, 20),
          brushedMetalMat
        );
        canister.position.set(0.45, 0.1, 0);
        heroGroup.add(grinder, canister);
      } else {
        const lighter = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.38, 0.11),
          new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.92, roughness: 0.15 })
        );
        lighter.position.set(-0.35, 0.08, 0);
        const humidor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.36), warmOakMat);
        humidor.position.set(0.28, 0, 0);
        heroGroup.add(lighter, humidor);
      }

      vitrine.add(heroGroup);
      displayItems.push(heroGroup);
      storeGroup.add(vitrine);
    });

    const particleCount = 140;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 1] = 0.6 + Math.random() * 4.0;
      particlePositions[i * 3 + 2] = -9 + Math.random() * 16;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        color: '#e0f2fe',
        size: 0.055,
        transparent: true,
        opacity: 0.55,
      })
    );
    storeGroup.add(particles);

    // =========================================================================
    // 5. CONTINUOUS SCROLL-DRIVEN 3D CAMERA SPLINE (EARTH ALTITUDE -> INSIDE)
    // =========================================================================
    const cameraPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(28, 72, 68),     // 0.00: High Google Earth / Satellite Aerial View
      new THREE.Vector3(12, 18, 32),     // 0.16: Swooping down toward Bartley Bull plaza
      new THREE.Vector3(2.8, 3.8, 15),   // 0.30: Street-level approach to red sign
      new THREE.Vector3(0.0, 2.05, 8.2), // 0.42: Entering through opening glass doors
      new THREE.Vector3(-0.3, 2.05, 3.2), // 0.54: Inside near main counter (About)
      new THREE.Vector3(1.5, 2.0, -1.2), // 0.70: Sweeping past Cold Vault & Glass Vitrines
      new THREE.Vector3(-1.4, 2.1, -4.6), // 0.86: Showroom display showcase
      new THREE.Vector3(0.2, 2.25, -7.8), // 1.00: Looking back out glowing glass facade
    ]);

    const lookAtCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.5, 2),
      new THREE.Vector3(0, 3.2, 5.8),
      new THREE.Vector3(0, 2.5, 5.5),
      new THREE.Vector3(0, 1.9, -1.0),
      new THREE.Vector3(-2.1, 1.75, -1.2),
      new THREE.Vector3(1.6, 1.65, -5.8),
      new THREE.Vector3(1.5, 1.65, -2.5),
      new THREE.Vector3(0, 2.1, 4.8),
    ]);

    const mouse = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    const onPointerMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let smoothedProgress = scrollProgressRef.current || 0;
    const tempPos = new THREE.Vector3();
    const tempLook = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const targetProgress = THREE.MathUtils.clamp(scrollProgressRef.current || 0, 0, 1);
      smoothedProgress += (targetProgress - smoothedProgress) * 0.085;

      mouse.smoothX += (mouse.x - mouse.smoothX) * 0.06;
      mouse.smoothY += (mouse.y - mouse.smoothY) * 0.06;

      cameraPosCurve.getPointAt(smoothedProgress, tempPos);
      lookAtCurve.getPointAt(smoothedProgress, tempLook);

      const parallaxAmp = THREE.MathUtils.lerp(1.1, 0.38, smoothedProgress);
      camera.position.set(
        tempPos.x + mouse.smoothX * parallaxAmp,
        tempPos.y - mouse.smoothY * parallaxAmp * 0.45,
        tempPos.z
      );
      camera.lookAt(
        tempLook.x + mouse.smoothX * 0.32,
        tempLook.y - mouse.smoothY * 0.2,
        tempLook.z
      );

      const targetFov = THREE.MathUtils.lerp(
        42,
        56,
        THREE.MathUtils.smoothstep(smoothedProgress, 0.25, 0.55)
      );
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      const doorOpen = THREE.MathUtils.smoothstep(smoothedProgress, 0.22, 0.42);
      leftDoorGroup.position.x = -1.02 - doorOpen * 1.55;
      rightDoorGroup.position.x = 1.02 + doorOpen * 1.55;

      const geoVisibility = 1 - THREE.MathUtils.smoothstep(smoothedProgress, 0.14, 0.32);
      geoGroup.visible = geoVisibility > 0.02;
      if (geoGroup.visible) {
        ring1.rotation.z = elapsed * 0.35;
        ring2.rotation.z = -elapsed * 0.22;
        const pulse = 1 + Math.sin(elapsed * 2.4) * 0.06;
        ring1.scale.set(pulse, pulse, 1);
        pinMesh.rotation.y = elapsed * 1.1;
        pinMesh.position.y = 12.5 + Math.sin(elapsed * 2.1) * 0.55;

        ring1Mat.opacity = 0.8 * geoVisibility;
        ring2Mat.opacity = 0.62 * geoVisibility;
        beamMat.opacity = 0.24 * geoVisibility;
        bartleySprite.material.opacity = 0.92 * geoVisibility;
        hurontarioSprite.material.opacity = 0.92 * geoVisibility;
      }

      // Fade Street View panorama smoothly when inside or high above Earth
      if (streetDomeMesh.visible) {
        const streetFactor =
          THREE.MathUtils.smoothstep(smoothedProgress, 0.1, 0.24) *
          (1 - THREE.MathUtils.smoothstep(smoothedProgress, 0.55, 0.8));
        streetDomeMat.opacity = 0.88 * Math.max(0.22, streetFactor);
      }

      displayItems.forEach((item, idx) => {
        item.rotation.y = elapsed * (0.45 + idx * 0.12);
      });

      particles.rotation.y = elapsed * 0.03;

      const activeCat = categoryAccentRef.current;
      const targetCoolerIntensity = activeCat === 'beer' ? 28 : 16;
      const targetMainIntensity =
        activeCat === 'tobacco' || activeCat === 'vape' || activeCat === 'snacks' ? 30 : 24;
      coolerLight.intensity += (targetCoolerIntensity - coolerLight.intensity) * 0.08;
      storeMainLight.intensity += (targetMainIntensity - storeMainLight.intensity) * 0.08;

      const indoorFactor = THREE.MathUtils.smoothstep(smoothedProgress, 0.32, 0.52);
      scene.background.copy(skyColor).lerp(interiorFogColor, indoorFactor);
      scene.fog.color.copy(scene.background);
      scene.fog.density = THREE.MathUtils.lerp(0.0022, 0.02, indoorFactor);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return <div ref={containerRef} className="webgl-canvas-layer" aria-hidden="true" />;
}
