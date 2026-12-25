'use client';
import { useRef, useEffect, useState } from 'react';
import styled, { keyframes, useTheme } from 'styled-components';
import * as THREE from 'three';
import { FiX } from 'react-icons/fi';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import useIsMobile from '@/lib/useIsMobile';

const YT_VIDEO_ID = 'uhibuvIOEBQ';
const YT_THUMB_URL = '/images/yt-monitor-thumb.jpg';

const modalFade = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const modalScale = keyframes`
  from { opacity: 0; transform: scale(0.94) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
`;

const VideoOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(5, 8, 18, 0.94);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`;

const VideoFrameWrap = styled.div`
  position: relative;
  width: min(860px, 100%);
  aspect-ratio: 16 / 9;
  background: #000;
  border: 1px solid rgba(56, 189, 248, 0.45);
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.72);

  iframe {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }
`;

const VideoCloseBtn = styled.button`
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 1210;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f8fafc;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.4);
  cursor: pointer;
`;

const ScrollTrack = styled.section`
  position: relative;
  width: 100%;
  height: 360vh;
  overflow: clip;
  background-color: ${({ theme }) => theme.colors.bg};

  @media (max-width: 768px) {
    height: 300vh;
  }
`;

const StickyViewport = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.bg};
`;

const CanvasContainer = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
`;

const UILayer = styled.div`
  position: relative;
  z-index: 10;
  width: 100%;
  height: 100%;
  pointer-events: none;
  padding: clamp(5rem, 10vh, 6.75rem) clamp(1.25rem, 4vw, 3.5rem) clamp(1.5rem, 4vh, 2.5rem);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  max-width: 1680px;
  margin: 0 auto;
`;

const HeaderBox = styled.div`
  max-width: min(460px, 90vw);
  padding: 1.15rem 1.35rem;
  border-radius: 20px;
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(10, 10, 26, 0.56)' : 'rgba(255, 255, 255, 0.78)'};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);

  @media (max-width: 640px) {
    padding: 0.9rem 1.05rem;
    border-radius: 16px;
  }
`;

const Badge = styled.div`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  margin-bottom: 0.7rem;
  border-radius: 9999px;
  background: ${({ theme }) => theme.colors.accent}18;
  border: 1px solid ${({ theme }) => theme.colors.accent}44;
  color: ${({ theme }) => theme.colors.accentDark || theme.colors.accent};
  font-size: 0.72rem;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: 0.4rem;
`;

const CardIcon = styled.span`
  font-size: clamp(1.5rem, 2.5vw, 2.1rem);
  line-height: 1;
`;

const CardTitle = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(1.35rem, 2.6vw, 2rem);
  font-weight: 800;
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: -0.025em;
  margin: 0;
`;

const CardDesc = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: clamp(0.84rem, 1.15vw, 0.96rem);
  line-height: 1.55;
  margin: 0;
`;

const StageDock = styled.div`
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.55rem;
  border-radius: 9999px;
  max-width: calc(100vw - 24px);
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(10, 10, 26, 0.72)' : 'rgba(255, 255, 255, 0.9)'};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(14px);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);

  @media (max-width: 640px) {
    margin-bottom: 5.2rem;
    gap: 0.25rem;
    padding: 0.34rem 0.42rem;
  }
`;

const StagePill = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 0.3rem 0.7rem;
  border-radius: 9999px;
  color: ${({ $active, theme }) => ($active ? '#ffffff' : theme.colors.textSecondary)};
  background: ${({ $active, theme }) => ($active ? theme.colors.gradient : 'transparent')};
  transition: all 0.3s ease;
  white-space: nowrap;

  @media (max-width: 480px) {
    font-size: 0.62rem;
    padding: 0.25rem 0.5rem;
  }
`;

const STAGES = [
  {
    key: 'overview',
    label: 'Overview',
    badge: 'Interactive 3D Desk',
    icon: '🚀',
    title: 'Interactive Workspace',
    desc: 'Scroll smoothly to take a guided 3D tour — zooming into the live laptop screen, sweeping to the monitor, and zooming back out.',
  },
  {
    key: 'laptop',
    label: 'Laptop',
    badge: 'Stage 01 · Live Showcase',
    icon: '💻',
    title: 'Building Real Products',
    desc: 'Full-stack web development with React, Next.js, Python, SQL, Firebase, and Supabase — turning ideas into fast, deployed experiences.',
  },
  {
    key: 'monitor',
    label: 'Monitor',
    badge: 'Stage 02 · About Uday',
    icon: '🤖',
    title: 'Software Developer & AI',
    desc: 'MCA graduate (2024–2026) · AP PGCET State Rank 38 · Focused on prompt engineering, AI-assisted engineering, and workflow automation.',
  },
  {
    key: 'reset',
    label: 'Zoom Out',
    badge: 'Stage 03 · Next Section',
    icon: '✨',
    title: 'Ready for Impact',
    desc: 'Uttama Vidyardhi Award · GATE 2026 AIR 42151 · SPYPRO Security Solutions Intern. Continue scrolling to explore my technical stack.',
  },
];

// Smooth cubic ease-in-out
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpVec = (out, a, b, t) => out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));

// Exact 8x8 linear solver computing CSS matrix3d that maps a (0,0)-(w,h) rectangle
// onto ANY 4 projected 2D screen corners — glues DOM iframes natively onto 3D monitor glass!
function solveHomography(src, dst) {
  const A = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  const n = 8;
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
    }
    [A[i], A[maxRow]] = [A[maxRow], A[i]];
    const pivot = A[i][i] || 1e-12;
    for (let k = i + 1; k < n; k++) {
      const f = A[k][i] / pivot;
      for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j];
    }
  }
  const h = new Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = A[i][n];
    for (let j = i + 1; j < n; j++) s -= A[i][j] * h[j];
    h[i] = s / (A[i][i] || 1e-12);
  }
  // Column-major 4x4 CSS matrix3d
  return `matrix3d(${h[0].toFixed(6)},${h[3].toFixed(6)},0,${h[6].toFixed(6)},${h[1].toFixed(6)},${h[4].toFixed(6)},0,${h[7].toFixed(6)},0,0,1,0,${h[2].toFixed(3)},${h[5].toFixed(3)},0,1)`;
}

const IFRAME_W = 640;
const IFRAME_H = Math.round((IFRAME_W * 2.84) / 4.84); // 376px — exact monitor 4.84:2.84 aspect ratio

export default function About() {
  const themeContext = useTheme();
  const isMobile = useIsMobile();
  const sectionRef = useRef(null);
  const mountRef = useRef(null);
  const cssMountRef = useRef(null);
  const iframeHostRef = useRef(null);
  const videoRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const sceneElementsRef = useRef({});
  const [activeStage, setActiveStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewportMode, setViewportMode] = useState('desktop');
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;

  // Close mobile/tablet video popup on Escape
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  // Track breakpoint bucket so resizing Laptop <-> Tablet <-> Mobile remounts
  // the cross-origin YouTube iframe cleanly (avoids Chrome OOPIF top-left shrink bug!)
  useEffect(() => {
    const syncMode = () => {
      const w = window.innerWidth;
      const next = w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop';
      setViewportMode((prev) => (prev === next ? prev : next));
    };
    syncMode();
    window.addEventListener('resize', syncMode, { passive: true });
    return () => window.removeEventListener('resize', syncMode);
  }, []);

  // Snap iframe position immediately when playback starts or breakpoint changes
  useEffect(() => {
    if (isPlaying && iframeHostRef.current && sceneElementsRef.current?.updateIframeRect) {
      sceneElementsRef.current.updateIframeRect(iframeHostRef.current);
    }
  }, [isPlaying, viewportMode]);

  // Track scroll progress cleanly inside this 360vh sticky section
  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / maxScroll));
      scrollProgressRef.current = raw;

      const stageIdx = raw < 0.17 ? 0 : raw < 0.49 ? 1 : raw < 0.79 ? 2 : 3;
      setActiveStage((prev) => (prev === stageIdx ? prev : stageIdx));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!mountRef.current || isMobile === undefined) return;

    const initialThemeName = themeContext?.name || 'light';
    const initialBgColor = themeContext?.colors?.bg || '#FAFAFA';

    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(isMobile ? 54 : 36, width / height, 0.1, 120);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(initialBgColor, initialThemeName === 'dark' ? 0.022 : 0.01);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isMobile;
    if (!isMobile) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, initialThemeName === 'dark' ? 0.65 : 0.85);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff4e0, initialThemeName === 'dark' ? 1.25 : 0.95);
    dirLight.position.set(6, 13, 9);
    if (!isMobile) {
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.set(1024, 1024);
      dirLight.shadow.camera.near = 0.5;
      dirLight.shadow.camera.far = 30;
      dirLight.shadow.camera.left = -10;
      dirLight.shadow.camera.right = 10;
      dirLight.shadow.camera.top = 10;
      dirLight.shadow.camera.bottom = -10;
      dirLight.shadow.bias = -0.001;
    }
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    fillLight.position.set(-6, 6, -5);
    scene.add(fillLight);

    // Monitor original YouTube HD thumbnail texture (behind live CSS3D embed)
    const textureLoader = new THREE.TextureLoader();
    const photoTexture = textureLoader.load(YT_THUMB_URL);
    photoTexture.colorSpace = THREE.SRGBColorSpace;

    // Laptop LIVE video texture
    const videoEl = videoRef.current;
    let videoTexture = null;
    if (videoEl) {
      videoEl.play().catch(() => {});
      videoTexture = new THREE.VideoTexture(videoEl);
      videoTexture.colorSpace = THREE.SRGBColorSpace;
      videoTexture.minFilter = THREE.LinearFilter;
      videoTexture.magFilter = THREE.LinearFilter;
    }

    const mats = {
      wood: new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.78 }),
      silver: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.55, roughness: 0.35 }),
      darkSilver: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.42 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 }),
      laptopScreen: videoTexture
        ? new THREE.MeshBasicMaterial({ map: videoTexture })
        : new THREE.MeshStandardMaterial({ color: 0x0f172a }),
      monitorScreen: new THREE.MeshBasicMaterial({ map: photoTexture }),
      white: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }),
      coffee: new THREE.MeshStandardMaterial({ color: 0x3b2818, roughness: 0.12 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 }),
      leaf: new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 }),
      pot: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 }),
    };

    const createMesh = (geo, mat, cast = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = cast;
      m.receiveShadow = true;
      return m;
    };

    // Floor & Grid
    const floorMat = new THREE.MeshStandardMaterial({ color: initialBgColor, roughness: 1 });
    const floor = createMesh(new THREE.PlaneGeometry(70, 70), floorMat, false);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3;
    scene.add(floor);

    const gridHex = initialThemeName === 'dark' ? 0x1e293b : 0xcbd5e1;
    const grid = new THREE.GridHelper(60, 60, gridHex, gridHex);
    grid.material.vertexColors = false;
    grid.material.color.setHex(gridHex);
    grid.position.y = -2.99;
    scene.add(grid);

    const srcQuad = [
      [0, 0],
      [IFRAME_W, 0],
      [IFRAME_W, IFRAME_H],
      [0, IFRAME_H],
    ];

    const updateIframeRect = (host) => {
      if (!host) return;
      const vw = container.clientWidth || window.innerWidth;
      const vh = container.clientHeight || window.innerHeight;
      const dst = monitorCorners.map((c) => {
        tmpCorner.copy(c).project(camera);
        return [(tmpCorner.x * 0.5 + 0.5) * vw, (-tmpCorner.y * 0.5 + 0.5) * vh];
      });

      const iframeEl = host.firstElementChild;
      if (vw < 1024) {
        // Mobile & Tablet: use PURE un-transformed pixel left/top/width/height so
        // Chrome / Safari / DevTools responsive mode NEVER double-shrinks the YouTube iframe
        // into the top-left corner of the monitor bezel!
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const [x, y] of dst) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
        const bw = Math.max(80, Math.round(maxX - minX));
        const bh = Math.max(45, Math.round(maxY - minY));
        host.style.transform = 'none';
        host.style.left = `${Math.round(minX)}px`;
        host.style.top = `${Math.round(minY)}px`;
        host.style.width = `${bw}px`;
        host.style.height = `${bh}px`;
        if (iframeEl) {
          iframeEl.style.width = '100%';
          iframeEl.style.height = '100%';
        }
      } else {
        // Desktop / Laptop: exact 4-corner 3D perspective matrix3d homography!
        host.style.left = '0px';
        host.style.top = '0px';
        host.style.width = `${IFRAME_W}px`;
        host.style.height = `${IFRAME_H}px`;
        host.style.transformOrigin = '0 0';
        host.style.transform = solveHomography(srcQuad, dst);
        if (iframeEl) {
          iframeEl.style.width = `${IFRAME_W}px`;
          iframeEl.style.height = `${IFRAME_H}px`;
        }
      }
    };

    sceneElementsRef.current = {
      scene,
      floorMaterial: floorMat,
      gridMaterial: grid.material,
      ambientLight,
      dirLight,
      updateIframeRect,
    };

    // Desk
    const desk = new THREE.Group();
    const top = createMesh(new THREE.BoxGeometry(14, 0.4, 7), mats.wood);
    top.position.y = -0.2;
    desk.add(top);
    const legGeo = new THREE.CylinderGeometry(0.15, 0.11, 2.8);
    [[-6.4, -1.6, -2.9], [6.4, -1.6, -2.9], [-6.4, -1.6, 2.9], [6.4, -1.6, 2.9]].forEach((pos) => {
      const leg = createMesh(legGeo, mats.dark);
      leg.position.set(...pos);
      desk.add(leg);
    });
    scene.add(desk);

    // Laptop with LIVE Video Screen
    const laptop = new THREE.Group();
    const lBase = createMesh(new THREE.BoxGeometry(2.8, 0.1, 1.9), mats.silver);
    lBase.position.y = 0.05;
    const lKeyboard = createMesh(new THREE.BoxGeometry(2.35, 0.11, 1.05), mats.dark);
    lKeyboard.position.set(0, 0.05, -0.1);
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.08, -0.92);
    lidGroup.rotation.x = -Math.PI / 16;

    const lLid = createMesh(new THREE.BoxGeometry(2.8, 1.75, 0.1), mats.silver);
    lLid.position.set(0, 0.875, 0);
    const lBezel = createMesh(new THREE.BoxGeometry(2.68, 1.63, 0.11), mats.dark);
    lBezel.position.set(0, 0.875, 0.01);
    const lVideoPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.48), mats.laptopScreen);
    lVideoPlane.position.set(0, 0.88, 0.072);

    lidGroup.add(lLid, lBezel, lVideoPlane);
    laptop.add(lBase, lKeyboard, lidGroup);
    laptop.position.set(-3.4, 0, 1.35);
    laptop.rotation.y = Math.PI / 6;
    scene.add(laptop);

    // Monitor with Uday's Corporate Portrait
    const monitor = new THREE.Group();
    const mBase = createMesh(new THREE.BoxGeometry(1.7, 0.1, 1.2), mats.darkSilver);
    mBase.position.y = 0.05;
    const mNeck = createMesh(new THREE.CylinderGeometry(0.11, 0.16, 1.5), mats.darkSilver);
    mNeck.position.set(0, 0.8, -0.2);
    mNeck.rotation.x = Math.PI / 16;
    const mBody = createMesh(new THREE.BoxGeometry(5.1, 3.1, 0.22), mats.dark);
    mBody.position.set(0, 2.05, 0);
    const mPortrait = new THREE.Mesh(new THREE.PlaneGeometry(4.84, 2.84), mats.monitorScreen);
    mPortrait.position.set(0, 2.05, 0.125);
    monitor.add(mBase, mNeck, mBody, mPortrait);
    monitor.position.set(0.1, 0, -1.5);
    scene.add(monitor);

    // Inline 3D CSS3D YouTube screen mounted EXACTLY inside the monitor bezel (NO popup modal!)
    const cssScene = new THREE.Scene();
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(width, height);
    cssRenderer.domElement.style.position = 'absolute';
    cssRenderer.domElement.style.inset = '0';
    cssRenderer.domElement.style.pointerEvents = 'none';
    cssRenderer.domElement.style.zIndex = '2';

    const screenDiv = document.createElement('div');
    const SCREEN_PX_W = 840;
    const SCREEN_PX_H = Math.round((SCREEN_PX_W * 2.84) / 4.84); // exact 4.84 x 2.84 monitor ratio
    screenDiv.style.width = `${SCREEN_PX_W}px`;
    screenDiv.style.height = `${SCREEN_PX_H}px`;
    screenDiv.style.position = 'relative';
    screenDiv.style.overflow = 'hidden';
    screenDiv.style.background = `#000 url(${YT_THUMB_URL}) center/cover no-repeat`;
    screenDiv.style.pointerEvents = 'auto';
    screenDiv.style.cursor = 'pointer';

    // Crisp click-to-play YouTube thumbnail overlay -> swaps instantly to looping YT iframe inside monitor!
    const thumbBtn = document.createElement('button');
    thumbBtn.type = 'button';
    thumbBtn.setAttribute('aria-label', 'Play YouTube video inside monitor');
    thumbBtn.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;margin:0;background:rgba(0,0,0,0.08);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background 0.22s ease;';
    thumbBtn.innerHTML =
      '<span style="width:118px;height:82px;border-radius:20px;background:rgba(255,0,0,0.92);display:flex;align-items:center;justify-content:center;box-shadow:0 16px 40px rgba(0,0,0,0.55);transition:transform 0.2s ease;"><svg width="42" height="42" viewBox="0 0 24 24" fill="#ffffff"><path d="M8 5v14l11-7z"/></svg></span>';

    const playSpan = thumbBtn.querySelector('span');
    thumbBtn.addEventListener('mouseenter', () => {
      thumbBtn.style.background = 'rgba(0,0,0,0.18)';
      if (playSpan) playSpan.style.transform = 'scale(1.08)';
    });
    thumbBtn.addEventListener('mouseleave', () => {
      thumbBtn.style.background = 'rgba(0,0,0,0.08)';
      if (playSpan) playSpan.style.transform = 'scale(1)';
    });

    const mountIframe = () => {
      if (window.innerWidth < 1024) {
        // Mobile & Tablet: keep crisp thumbnail inside monitor and open clean popup player!
        setModalOpen(true);
      } else {
        // Desktop / Laptop: keep inline 3D matrix3d YouTube player untouched!
        setIsPlaying(true);
        requestAnimationFrame(() => {
          if (iframeHostRef.current && sceneElementsRef.current?.updateIframeRect) {
            sceneElementsRef.current.updateIframeRect(iframeHostRef.current);
          }
        });
      }
    };
    thumbBtn.addEventListener('click', mountIframe);
    screenDiv.appendChild(thumbBtn);

    const cssObj = new CSS3DObject(screenDiv);
    const scaleX = 4.84 / SCREEN_PX_W;
    const scaleY = 2.84 / SCREEN_PX_H;
    cssObj.scale.set(scaleX, scaleY, 1);
    cssObj.position.set(0.1, 2.05, -1.5 + 0.132);
    cssScene.add(cssObj);

    const cssMount = cssMountRef.current;
    if (cssMount) cssMount.appendChild(cssRenderer.domElement);

    // 4 exact world-space corners of the monitor screen plane for pixel-perfect iframe projection
    // (avoids Chromium's cross-origin iframe matrix3d(0.0057) overflow bug!)
    const monitorCorners = [
      new THREE.Vector3(0.1 - 2.42, 2.05 + 1.42, -1.5 + 0.135), // top-left
      new THREE.Vector3(0.1 + 2.42, 2.05 + 1.42, -1.5 + 0.135), // top-right
      new THREE.Vector3(0.1 + 2.42, 2.05 - 1.42, -1.5 + 0.135), // bottom-right
      new THREE.Vector3(0.1 - 2.42, 2.05 - 1.42, -1.5 + 0.135), // bottom-left
    ];
    const tmpCorner = new THREE.Vector3();

    // Coffee Mug
    const coffee = new THREE.Group();
    const cCup = createMesh(new THREE.CylinderGeometry(0.35, 0.28, 0.7, 16), mats.white);
    cCup.position.y = 0.35;
    const cHandle = createMesh(new THREE.TorusGeometry(0.18, 0.055, 8, 16), mats.white);
    cHandle.position.set(0.35, 0.35, 0);
    cHandle.rotation.y = Math.PI / 2;
    const cLiquid = createMesh(new THREE.CylinderGeometry(0.31, 0.31, 0.65, 16), mats.coffee);
    cLiquid.position.y = 0.36;
    coffee.add(cCup, cHandle, cLiquid);
    coffee.position.set(3.4, 0, 1.5);
    scene.add(coffee);

    // Trophy
    const trophy = new THREE.Group();
    const tBase = createMesh(new THREE.BoxGeometry(0.8, 0.4, 0.8), mats.dark);
    tBase.position.y = 0.2;
    const tStem = createMesh(new THREE.CylinderGeometry(0.05, 0.15, 0.7), mats.gold);
    tStem.position.y = 0.75;
    const tCup = createMesh(new THREE.CylinderGeometry(0.42, 0.06, 0.62), mats.gold);
    tCup.position.y = 1.4;
    const tHandleL = createMesh(new THREE.TorusGeometry(0.2, 0.04, 8, 16), mats.gold);
    tHandleL.position.set(-0.4, 1.4, 0);
    const tHandleR = createMesh(new THREE.TorusGeometry(0.2, 0.04, 8, 16), mats.gold);
    tHandleR.position.set(0.4, 1.4, 0);
    trophy.add(tBase, tStem, tCup, tHandleL, tHandleR);
    trophy.position.set(4.5, 0, -0.9);
    scene.add(trophy);

    // Plant
    const plant = new THREE.Group();
    const pPot = createMesh(new THREE.CylinderGeometry(0.5, 0.35, 0.8, 12), mats.pot);
    pPot.position.y = 0.4;
    plant.add(pPot);
    const leafGeo = new THREE.DodecahedronGeometry(0.3, 0);
    for (let i = 0; i < 5; i++) {
      const leaf = createMesh(leafGeo, mats.leaf);
      const a = (i / 5) * Math.PI * 2;
      leaf.position.set(Math.cos(a) * 0.22, 0.9 + (i % 2) * 0.2, Math.sin(a) * 0.22);
      leaf.scale.set(1, 1.45, 1);
      plant.add(leaf);
    }
    plant.position.set(-5.1, 0, -1.6);
    scene.add(plant);

    // Exact camera waypoints (Overview -> Laptop close-up -> Monitor close-up -> Overview)
    // Scale camera distance mathematically by viewport aspect ratio so narrow phones NEVER clip the desk!
    const getAspectScale = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      const aspect = w / h;
      return aspect < 1 ? Math.min(2.65, 1.14 / Math.max(aspect, 0.38)) : 1;
    };

    const wpOverviewBasePos = [9.5, 8.6, 14.5];
    const wpOverviewLook = [0, 1.15, 0];

    const wpLaptopLook = [-3.4, 0.98, 0.52];
    const wpLaptopBasePos = [-1.55, 1.45, 4.15];

    const wpMonitorLook = [0.1, 2.05, -1.5];
    const wpMonitorBasePos = [0.1, 2.18, 4.65];

    const scaleFromLook = (base, look, mult) => [
      look[0] + (base[0] - look[0]) * mult,
      look[1] + (base[1] - look[1]) * mult,
      look[2] + (base[2] - look[2]) * mult,
    ];

    let s = getAspectScale();
    let wpOverviewPos = scaleFromLook(wpOverviewBasePos, wpOverviewLook, s);
    let wpLaptopPos = scaleFromLook(wpLaptopBasePos, wpLaptopLook, s);
    let wpMonitorPos = scaleFromLook(wpMonitorBasePos, wpMonitorLook, s);

    const currentPos = new THREE.Vector3(...wpOverviewPos);
    const currentLook = new THREE.Vector3(...wpOverviewLook);
    const targetPos = new THREE.Vector3(...wpOverviewPos);
    const targetLook = new THREE.Vector3(...wpOverviewLook);

    camera.position.copy(currentPos);
    camera.lookAt(currentLook);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;
    let isVisible = true;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const p = scrollProgressRef.current;

      // Scroll-choreographed keyframes
      if (p < 0.25) {
        // Ease from overview -> laptop close-up
        const k = easeInOut(Math.min(1, Math.max(0, (p - 0.04) / 0.21)));
        lerpVec(targetPos, wpOverviewPos, wpLaptopPos, k);
        lerpVec(targetLook, wpOverviewLook, wpLaptopLook, k);
      } else if (p < 0.44) {
        // Hold close-up on playing laptop video
        targetPos.set(...wpLaptopPos);
        targetLook.set(...wpLaptopLook);
      } else if (p < 0.63) {
        // Sweep from laptop -> monitor portrait
        const k = easeInOut((p - 0.44) / 0.19);
        lerpVec(targetPos, wpLaptopPos, wpMonitorPos, k);
        lerpVec(targetLook, wpLaptopLook, wpMonitorLook, k);
      } else if (p < 0.78) {
        // Hold close-up on monitor portrait
        targetPos.set(...wpMonitorPos);
        targetLook.set(...wpMonitorLook);
      } else {
        // Zoom cleanly back out to overview before entering Skills
        const k = easeInOut(Math.min(1, (p - 0.78) / 0.2));
        lerpVec(targetPos, wpMonitorPos, wpOverviewPos, k);
        lerpVec(targetLook, wpMonitorLook, wpOverviewLook, k);
      }

      // Subtle mouse parallax offset
      if (!isMobile) {
        targetPos.x += pointer.x * 0.42;
        targetPos.y -= pointer.y * 0.25;
      }

      const damping = 1 - Math.exp(-dt * 6.5);
      currentPos.lerp(targetPos, damping);
      currentLook.lerp(targetLook, damping);
      camera.position.copy(currentPos);
      camera.lookAt(currentLook);

      // Gentle ambient motion on plant & trophy
      plant.rotation.y = Math.sin(t * 0.5) * 0.06;
      trophy.position.y = Math.sin(t * 1.4) * 0.04;

      renderer.render(scene, camera);
      cssRenderer.render(cssScene, camera);

      // Project the 4 monitor corners to exact viewport pixels for the live YouTube iframe
      const host = iframeHostRef.current;
      if (host && isPlayingRef.current) {
        updateIframeRect(host);
      }
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      cssRenderer.setSize(w, h);
      s = getAspectScale();
      wpOverviewPos = scaleFromLook(wpOverviewBasePos, wpOverviewLook, s);
      wpLaptopPos = scaleFromLook(wpLaptopBasePos, wpLaptopLook, s);
      wpMonitorPos = scaleFromLook(wpMonitorBasePos, wpMonitorLook, s);
    };
    window.addEventListener('resize', onResize);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && videoEl && videoEl.paused) {
          videoEl.play().catch(() => {});
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      thumbBtn.removeEventListener('click', mountIframe);
      videoTexture?.dispose();
      photoTexture.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      if (cssMount && cssMount.contains(cssRenderer.domElement)) {
        cssMount.removeChild(cssRenderer.domElement);
      }
      sceneElementsRef.current = {};
    };
  }, [isMobile]);

  // Smoothly update fog, floor, grid, and light intensity on Light <-> Dark toggle
  useEffect(() => {
    const { scene, floorMaterial, gridMaterial, ambientLight, dirLight } = sceneElementsRef.current;
    if (!scene || !themeContext) return;
    const isDark = themeContext.name === 'dark';
    const bgColor = new THREE.Color(themeContext.colors.bg);
    if (scene.fog) {
      scene.fog.color.copy(bgColor);
      scene.fog.density = isDark ? 0.022 : 0.01;
    }
    if (floorMaterial) floorMaterial.color.copy(bgColor);
    if (gridMaterial) gridMaterial.color.setHex(isDark ? 0x1e293b : 0xcbd5e1);
    if (ambientLight) ambientLight.intensity = isDark ? 0.65 : 0.85;
    if (dirLight) dirLight.intensity = isDark ? 1.25 : 0.95;
  }, [themeContext]);

  const stage = STAGES[activeStage];

  return (
    <ScrollTrack id="about" ref={sectionRef}>
      {/* Hidden looping video element driving the 3D laptop screen VideoTexture */}
      <video
        ref={videoRef}
        src="/videos/laptop-demo.mp4"
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        style={{ display: 'none' }}
      />

      <StickyViewport>
        <CanvasContainer ref={mountRef} />
        <div
          ref={cssMountRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 2,
            pointerEvents: 'none',
            overflow: 'hidden',
            display: isPlaying && viewportMode === 'desktop' ? 'none' : 'block',
          }}
        />
        {isPlaying && viewportMode === 'desktop' && (
          <div
            ref={iframeHostRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              transformOrigin: '0 0',
              zIndex: 4,
              overflow: 'hidden',
              background: '#000',
              pointerEvents: 'auto',
            }}
          >
            <iframe
              key="desktop-inline"
              src={`https://www.youtube.com/embed/${YT_VIDEO_ID}?autoplay=1&loop=1&playlist=${YT_VIDEO_ID}&rel=0&modestbranding=1&playsinline=1`}
              title="Uday Kiran Tippani — YouTube Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                border: 0,
                display: 'block',
              }}
            />
          </div>
        )}
        <UILayer>
          <HeaderBox>
            <Badge>{stage.badge}</Badge>
            <TitleRow>
              <CardIcon>{stage.icon}</CardIcon>
              <CardTitle>{stage.title}</CardTitle>
            </TitleRow>
            <CardDesc>{stage.desc}</CardDesc>
          </HeaderBox>

          <StageDock>
            {STAGES.map((s, idx) => (
              <StagePill key={s.key} $active={activeStage === idx}>
                {s.label}
              </StagePill>
            ))}
          </StageDock>
        </UILayer>
      </StickyViewport>

      {modalOpen && (
        <VideoOverlay
          role="dialog"
          aria-modal="true"
          aria-label="Uday Kiran Tippani Video"
          onClick={() => setModalOpen(false)}
        >
          <VideoCloseBtn
            type="button"
            onClick={() => setModalOpen(false)}
            aria-label="Close video player"
          >
            <FiX size={20} />
          </VideoCloseBtn>
          <VideoFrameWrap onClick={(e) => e.stopPropagation()}>
            <iframe
              src={`https://www.youtube.com/embed/${YT_VIDEO_ID}?autoplay=1&loop=1&playlist=${YT_VIDEO_ID}&rel=0&modestbranding=1&playsinline=1`}
              title="Uday Kiran Tippani — YouTube Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </VideoFrameWrap>
        </VideoOverlay>
      )}
    </ScrollTrack>
  );
}
