'use client';
import { useRef, useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components';
import * as THREE from 'three';
import useIsMobile from '@/lib/useIsMobile';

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
  gap: 0.45rem;
  padding: 0.42rem 0.6rem;
  border-radius: 9999px;
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(10, 10, 26, 0.68)' : 'rgba(255, 255, 255, 0.85)'};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(14px);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);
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

export default function About() {
  const themeContext = useTheme();
  const isMobile = useIsMobile();
  const sectionRef = useRef(null);
  const mountRef = useRef(null);
  const videoRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const sceneElementsRef = useRef({});
  const [activeStage, setActiveStage] = useState(0);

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

    const camera = new THREE.PerspectiveCamera(isMobile ? 44 : 36, width / height, 0.1, 120);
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

    // Monitor portrait texture
    const textureLoader = new THREE.TextureLoader();
    const photoTexture = textureLoader.load('/images/uday-about-portrait.jpg');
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

    sceneElementsRef.current = { scene, floorMaterial: floorMat, gridMaterial: grid.material, ambientLight, dirLight };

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
    const wpOverviewPos = isMobile ? [10.5, 9.8, 18.0] : [9.5, 8.6, 14.5];
    const wpOverviewLook = [0, 1.15, 0];

    // Straight in front of the rotated laptop screen so video fills view cleanly
    const wpLaptopLook = [-3.4, 0.98, 0.52];
    const wpLaptopPos = isMobile ? [-1.1, 1.65, 5.2] : [-1.55, 1.45, 4.15];

    // Straight in front of the main monitor showing Uday's portrait
    const wpMonitorLook = [0.1, 2.05, -1.5];
    const wpMonitorPos = isMobile ? [0.1, 2.2, 6.2] : [0.1, 2.18, 4.65];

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
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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
      videoTexture?.dispose();
      photoTexture.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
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
    </ScrollTrack>
  );
}
