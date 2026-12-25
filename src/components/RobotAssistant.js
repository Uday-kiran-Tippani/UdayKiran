'use client';
import { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { FiSend, FiX, FiVolume2, FiVolumeX, FiExternalLink, FiSliders, FiCheck } from 'react-icons/fi';
import LatticeLoader from '@/components/LatticeLoader';

const borderSpin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const floatBob = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -5px, 0); }
`;

const popIn = keyframes`
  from { opacity: 0; transform: scale(0.93) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
`;

const FloatingRoot = styled.div`
  position: fixed;
  z-index: 980;
  left: 0;
  top: 0;
  will-change: transform;
  user-select: none;
  touch-action: none;
`;

const OrbTrigger = styled.div`
  position: relative;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ${({ $dragging }) => ($dragging ? 'grabbing' : 'grab')};
  animation: ${floatBob} 4.2s ease-in-out infinite;
  border-radius: 50%;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);

  /* Wide colorful ambient cyan -> violet -> magenta aura on BOTH Light & Dark themes */
  &::before {
    content: '';
    position: absolute;
    inset: -16px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(56, 189, 248, 0.38) 0%,
      rgba(99, 102, 241, 0.28) 38%,
      rgba(168, 85, 247, 0.2) 60%,
      rgba(232, 121, 249, 0.08) 76%,
      rgba(56, 189, 248, 0) 100%
    );
    filter: blur(12px);
    pointer-events: none;
    z-index: 0;
  }

  /* Secondary crisp inner halo ring for Light Mode vibrancy */
  &::after {
    content: '';
    position: absolute;
    inset: 2px;
    border-radius: 50%;
    background: radial-gradient(
      circle at 45% 30%,
      rgba(56, 189, 248, 0.18) 0%,
      rgba(168, 85, 247, 0.12) 65%,
      transparent 100%
    );
    pointer-events: none;
    z-index: 0;
  }

  &:hover {
    transform: scale(1.1);
  }

  canvas {
    position: relative;
    z-index: 1;
    display: block;
    pointer-events: none;
  }

  @media (max-width: 640px) {
    width: 52px;
    height: 52px;
  }
`;

const UltronTooltip = styled.div`
  position: absolute;
  bottom: 66px;
  ${({ $alignRight }) => ($alignRight ? 'right: 2px; border-radius: 12px 12px 4px 12px;' : 'left: 2px; border-radius: 12px 12px 12px 4px;')}
  white-space: nowrap;
  padding: 0.34rem 0.72rem;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: ${({ theme }) => (theme.name === 'dark' ? '#f8fafc' : '#0f172a')};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(8, 12, 24, 0.92)' : 'rgba(255, 255, 255, 0.95)'};
  border: 1px solid rgba(56, 189, 248, 0.48);
  box-shadow:
    0 8px 22px rgba(99, 102, 241, 0.18),
    0 0 14px rgba(168, 85, 247, 0.18);
  backdrop-filter: blur(12px);
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;

  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: linear-gradient(135deg, #38bdf8, #c084fc);
    box-shadow: 0 0 8px rgba(56, 189, 248, 0.95);
  }
`;

/* Animated rotating conic-gradient glowing border frame positioned dynamically near orb */
const ChatFrame = styled.div`
  position: fixed;
  z-index: 985;
  width: min(378px, calc(100vw - 24px));
  height: min(510px, calc(100vh - 110px));
  padding: 2px;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  overflow: clip;
  box-shadow:
    0 26px 68px rgba(0, 0, 0, 0.45),
    0 0 32px rgba(56, 189, 248, 0.24),
    0 0 48px rgba(168, 85, 247, 0.2);
  animation: ${popIn} 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards;

  &::before {
    content: '';
    position: absolute;
    inset: -60%;
    background: conic-gradient(
      from 0deg,
      #38bdf8,
      #0ea5e9,
      #6366f1,
      #a855f7,
      #e879f9,
      #38bdf8
    );
    animation: ${borderSpin} 5.2s linear infinite;
    z-index: 0;
    pointer-events: none;
  }

  @media (max-width: 640px) {
    left: 12px !important;
    right: 12px !important;
    top: auto !important;
    bottom: 86px !important;
    width: auto;
    height: min(68vh, 500px);
  }
`;

const ChatInner = styled.div`
  position: relative;
  z-index: 1;
  width: 100%;
  flex: 1;
  min-height: 0;
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  overflow: clip;
  background: rgba(7, 10, 22, 0.96);
  backdrop-filter: blur(22px);
  color: #f8fafc;
`;

const ChatHeader = styled.div`
  flex-shrink: 0;
  padding: 0.78rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(
    135deg,
    rgba(56, 189, 248, 0.14) 0%,
    rgba(168, 85, 247, 0.14) 100%
  );
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
`;

const HeaderInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;

  strong {
    display: block;
    font-size: 0.94rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    background: linear-gradient(90deg, #38bdf8, #a78bfa, #e879f9);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  span {
    display: block;
    font-size: 0.66rem;
    color: rgba(203, 213, 225, 0.78);
    font-family: ${({ theme }) => theme.fonts.mono};
    letter-spacing: 0.02em;
  }
`;

const HeaderBtns = styled.div`
  display: flex;
  align-items: center;
  gap: 0.36rem;
`;

const IconBtn = styled.button`
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $active }) =>
    $active
      ? 'linear-gradient(135deg, #0ea5e9, #a855f7)'
      : 'rgba(255, 255, 255, 0.07)'};
  color: ${({ $active }) => ($active ? '#ffffff' : '#cbd5e1')};
  border: 1px solid rgba(148, 163, 184, 0.24);
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.2s ease;

  &:hover {
    border-color: #38bdf8;
    transform: scale(1.06);
  }
`;

const Messages = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
`;

const Bubble = styled.div`
  max-width: 87%;
  align-self: ${({ $user }) => ($user ? 'flex-end' : 'flex-start')};
  padding: 0.68rem 0.92rem;
  border-radius: ${({ $user }) =>
    $user ? '16px 16px 4px 16px' : '16px 16px 16px 4px'};
  font-size: 0.84rem;
  line-height: 1.52;
  color: #f8fafc;
  background: ${({ $user }) =>
    $user
      ? 'linear-gradient(135deg, #0284c7 0%, #6366f1 55%, #a855f7 100%)'
      : 'rgba(255, 255, 255, 0.06)'};
  border: ${({ $user }) =>
    $user ? 'none' : '1px solid rgba(125, 211, 252, 0.22)'};
`;

const ActionPill = styled.button`
  margin-top: 0.45rem;
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  padding: 0.3rem 0.72rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #bae6fd;
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.36);
  cursor: pointer;

  &:hover {
    background: linear-gradient(135deg, #0ea5e9, #a855f7);
    color: #fff;
    border-color: transparent;
  }

  @media (max-width: 640px) {
    padding: 0.42rem 0.85rem;
    font-size: 0.78rem;
  }
`;

const VoicePanel = styled.div`
  position: absolute;
  inset: 58px 0 0 0;
  z-index: 6;
  background: rgba(7, 10, 22, 0.98);
  display: flex;
  flex-direction: column;
  padding: 0.85rem;
  gap: 0.6rem;
`;

const VoicePanelHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
  font-weight: 700;
  color: #e2e8f0;
  padding-bottom: 0.45rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
`;

const VoiceList = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
`;

const VoiceItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.52rem 0.68rem;
  border-radius: 12px;
  background: ${({ $selected }) =>
    $selected ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255, 255, 255, 0.04)'};
  border: 1px solid
    ${({ $selected }) =>
      $selected ? 'rgba(56, 189, 248, 0.65)' : 'rgba(148, 163, 184, 0.18)'};
`;

const VoiceMeta = styled.button`
  flex: 1;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 2px;

  strong {
    font-size: 0.78rem;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  span {
    font-size: 0.66rem;
    color: rgba(148, 163, 184, 0.85);
    font-family: ${({ theme }) => theme.fonts.mono};
  }
`;

const PreviewBtn = styled.button`
  padding: 0.28rem 0.62rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 600;
  color: #bae6fd;
  background: rgba(56, 189, 248, 0.16);
  border: 1px solid rgba(56, 189, 248, 0.36);
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: linear-gradient(135deg, #0ea5e9, #a855f7);
    color: #fff;
    border-color: transparent;
  }
`;

const QuickRow = styled.div`
  padding: 0 0.85rem 0.52rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
`;

const QuickChip = styled.button`
  padding: 0.26rem 0.65rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
  color: #e2e8f0;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(168, 85, 247, 0.32);
  cursor: pointer;

  &:hover {
    border-color: #38bdf8;
    background: rgba(56, 189, 248, 0.16);
    color: #fff;
  }
`;

const InputRow = styled.form`
  flex-shrink: 0;
  padding: 0.65rem 0.82rem;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
  display: flex;
  gap: 0.45rem;
  align-items: center;
  background: rgba(5, 8, 18, 0.92);
`;

const TextInput = styled.input`
  flex: 1;
  padding: 0.58rem 0.9rem;
  border-radius: 999px;
  font-size: 0.82rem;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(125, 211, 252, 0.24);
  outline: none;

  &::placeholder {
    color: rgba(148, 163, 184, 0.72);
  }

  &:focus {
    border-color: #38bdf8;
    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.18);
  }
`;

const SendBtn = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #38bdf8 0%, #6366f1 50%, #a855f7 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  border: none;
  opacity: ${({ disabled }) => (disabled ? 0.55 : 1)};
`;

/**
 * Razor-sharp supersampled 3D waving particle orb (minimum 2.5× DPR up to 4× DPR).
 * Zero blur blob — crisp glowing cyan -> electric blue -> violet/magenta dots on BOTH Light & Dark themes!
 */
function UltronOrb({ size = 58, activeRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Supersample at minimum 2.5x (up to 4x) so particles stay ultra-crisp at ANY zoom level!
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2.5), 4);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rings = size >= 46 ? 26 : 16;
    const segs = size >= 46 ? 38 : 22;
    const basePts = [];
    for (let i = 1; i < rings; i++) {
      const phi = (i / rings) * Math.PI;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const count = Math.max(8, Math.round(segs * sinP));
      for (let j = 0; j < count; j++) {
        basePts.push({ phi, theta: (j / count) * Math.PI * 2, sinP, cosP });
      }
    }

    const cx = size / 2;
    const cy = size / 2;
    const baseR = size * 0.35;
    const proj = new Array(basePts.length);

    let raf = 0;
    let t = 0;
    let last = 0;
    let alive = true;

    const render = (now) => {
      if (!alive) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;

      const mode = activeRef?.current || 'idle';
      const speed = mode === 'speaking' ? 2.8 : mode === 'thinking' ? 2.1 : 1.05;
      const amp = mode === 'speaking' ? 0.24 : mode === 'thinking' ? 0.19 : 0.145;
      t += dt * speed;

      ctx.clearRect(0, 0, size, size);

      const rotY = t * 0.42;
      const rotX = Math.sin(t * 0.27) * 0.28 + 0.18;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < basePts.length; i++) {
        const p = basePts[i];
        const w1 = Math.sin(p.theta * 3 + t * 1.6) * Math.sin(p.phi * 2.5 - t * 1.1);
        const w2 = Math.cos(p.theta * 2 - t * 1.2 + p.phi * 4);
        const w3 = Math.sin(p.phi * 5 + t * 1.8) * 0.32;
        const r = baseR * (1 + amp * (w1 * 0.65 + w2 * 0.35 + w3));

        const x0 = r * p.sinP * Math.cos(p.theta);
        const y0 = r * p.cosP;
        const z0 = r * p.sinP * Math.sin(p.theta);

        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const fov = baseR * 3.9;
        const scale = fov / (fov + z2 + baseR * 0.38);
        const vNorm = Math.max(0, Math.min(1, (y2 / baseR + 1.05) / 2.1));
        proj[i] = { sx: cx + x1 * scale, sy: cy + y2 * scale, z: z2, scale, vNorm };
      }

      proj.sort((a, b) => a.z - b.z);

      for (let i = 0; i < proj.length; i++) {
        const pt = proj[i];
        const depth = Math.max(0.22, Math.min(1, (baseR - pt.z) / (baseR * 1.95) + 0.32));

        // Crisp electric cyan (#06b6d4 / #38bdf8) -> indigo -> vivid violet/magenta (#c084fc)
        let rC, gC, bC;
        if (pt.vNorm < 0.52) {
          const k = pt.vNorm / 0.52;
          rC = Math.round(14 + (67 - 14) * k);
          gC = Math.round(165 + (142 - 165) * k);
          bC = Math.round(233 + (255 - 233) * k);
        } else {
          const k = (pt.vNorm - 0.52) / 0.48;
          rC = Math.round(67 + (217 - 67) * k);
          gC = Math.round(142 + (70 - 142) * k);
          bC = Math.round(255 + (239 - 255) * k);
        }

        const dotR = (size >= 46 ? 0.78 : 0.65) * pt.scale * (0.78 + depth * 0.38);
        ctx.fillStyle = `rgba(${rC}, ${gC}, ${bC}, ${(depth * 0.98).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [size, activeRef]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}

const TOOLTIPS = [
  'I am Ultron',
  "Uday's AI Assistant",
  'Ask me anything',
  'Hybrid Free Voice',
];

function pickMaleVoice(voices) {
  if (!voices || !voices.length) return null;
  const isFemale = /samantha|victoria|karen|moira|tessa|fiona|veena|zira|hazel|susan|aria|jenny|natasha|kate|serena|female|en-us-x-sfg|en-us-x-tpc|en-us-x-iol|en-us-x-iob|en-gb-x-gba|en-gb-x-gbc|en-in-x-enc|en-in-x-ena/i;
  const isMale = /david|daniel|mark|george|alex|aaron|arthur|fred|gordon|rishi|oliver|thomas|lee|google uk english male|en-us-x-tpd|en-us-x-iom|en-us-x-iog|en-gb-x-gbd|en-gb-x-gbg|en-gb-x-rjs|en-in-x-ene|en-in-x-end|en-au-x-aub|male/i;

  const en = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  return (
    en.find((v) => isMale.test(`${v.name} ${v.voiceURI}`) && !isFemale.test(`${v.name} ${v.voiceURI}`)) ||
    en.find((v) => !isFemale.test(`${v.name} ${v.voiceURI}`)) ||
    en[0] ||
    null
  );
}

function speakBrowserFallback(clean, onStart, onEnd, forcedVoiceURI = null) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices() || [];
    const chosen = forcedVoiceURI
      ? voices.find((v) => v.voiceURI === forcedVoiceURI || v.name === forcedVoiceURI)
      : null;
    const preferred = chosen || pickMaleVoice(voices);
    if (preferred) u.voice = preferred;
    u.pitch = chosen ? 0.92 : 0.72;
    u.rate = chosen ? 0.96 : 0.93;
    u.onstart = () => onStart?.();
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    onStart?.();
    window.speechSynthesis.speak(u);
  } catch {
    onEnd?.();
  }
}

export default function RobotAssistant() {
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState(false);
  const [tooltipIdx, setTooltipIdx] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [voiceState, setVoiceState] = useState('idle'); // 'idle' | 'loading' | 'speaking'
  const [voiceEngine, setVoiceEngine] = useState('Charon Core');
  const [voicePickerOpen, setVoicePickerOpen] = useState(false);
  const [deviceVoices, setDeviceVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('gemini:Charon'); // 'gemini:Charon' or device voiceURI
  const [orbAnchor, setOrbAnchor] = useState({ x: 20, y: 560, rightSide: false });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "I am Ultron, Uday Kiran Tippani's AI assistant. Ask anything about his projects, skills, awards, or ask me to open his GitHub or LinkedIn.",
      action: null,
    },
  ]);

  const speaking = voiceState === 'speaking';
  const rootRef = useRef(null);
  const posRef = useRef({ x: 20, y: 560 });
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const messagesRef = useRef(null);
  const orbModeRef = useRef('idle');

  const audioCtxRef = useRef(null);
  const audioSourceRef = useRef(null);
  const audioCacheRef = useRef(new Map());

  useEffect(() => {
    orbModeRef.current = speaking ? 'speaking' : loading ? 'thinking' : 'idle';
  }, [speaking, loading]);

  const applyPos = (x, y) => {
    posRef.current = { x, y };
    if (rootRef.current) {
      rootRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  };

  const syncAnchor = () => {
    const x = posRef.current.x;
    const y = posRef.current.y;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    setOrbAnchor({ x, y, rightSide: x + 30 > vw / 2 });
  };

  useEffect(() => {
    const startY = Math.max(120, window.innerHeight - 96);
    applyPos(20, startY);
    setOrbAnchor({ x: 20, y: startY, rightSide: false });

    // Preload speechSynthesis voices early on Android/iOS & restore saved voice preference
    try {
      const saved = window.localStorage?.getItem('ultron_voice_id');
      if (saved) setSelectedVoice(saved);
    } catch {}

    const loadVoices = () => {
      if (typeof window === 'undefined' || !window.speechSynthesis) return;
      const all = window.speechSynthesis.getVoices() || [];
      const en = all.filter((v) => v.lang?.toLowerCase().startsWith('en'));
      setDeviceVoices(en.length ? en : all);
    };
    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    }

    const onResize = () => {
      const nx = Math.max(8, Math.min(window.innerWidth - 72, posRef.current.x));
      const ny = Math.max(80, Math.min(window.innerHeight - 76, posRef.current.y));
      applyPos(nx, ny);
      setOrbAnchor({ x: nx, y: ny, rightSide: nx + 30 > window.innerWidth / 2 });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setTooltipIdx((i) => (i + 1) % TOOLTIPS.length);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = messagesRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const stopAudio = () => {
    try {
      audioSourceRef.current?.stop();
    } catch {}
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    audioSourceRef.current = null;
    setVoiceState('idle');
  };

  const selectVoice = (voiceId) => {
    setSelectedVoice(voiceId);
    try {
      window.localStorage?.setItem('ultron_voice_id', voiceId);
    } catch {}
  };

  // HYBRID FREE VOICE: Selected device voice OR Cache -> Gemini Charon (14s cap) -> Instant male fallback
  const speakUltron = async (text, overrideVoiceId = null) => {
    const clean = String(text || '').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
    if (!clean) return;
    stopAudio();

    const activeVoice = overrideVoiceId || selectedVoice;
    // If user explicitly chose a device voice, play it directly & instantaneously!
    if (activeVoice && activeVoice !== 'gemini:Charon') {
      const matchName =
        deviceVoices.find((v) => v.voiceURI === activeVoice)?.name || 'Device Voice';
      setVoiceEngine(matchName.slice(0, 18));
      speakBrowserFallback(
        clean,
        () => setVoiceState('speaking'),
        () => setVoiceState('idle'),
        activeVoice
      );
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current && AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx && ctx.state === 'suspended') await ctx.resume();

      let arrayBuf = audioCacheRef.current.get(clean);
      if (!arrayBuf) {
        setVoiceState('loading');
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 14000);
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({ text: clean }),
          });
          clearTimeout(tid);
          if (!res.ok) throw new Error(`TTS ${res.status}`);
          arrayBuf = await res.arrayBuffer();
          audioCacheRef.current.set(clean, arrayBuf);
        } catch {
          clearTimeout(tid);
          // Seamless ₹0 instant fallback when Gemini hits 429 rate-limit or timeout!
          setVoiceEngine('Instant Hybrid');
          speakBrowserFallback(
            clean,
            () => setVoiceState('speaking'),
            () => setVoiceState('idle')
          );
          return;
        }
      }

      if (!ctx) {
        setVoiceEngine('Instant Hybrid');
        speakBrowserFallback(clean, () => setVoiceState('speaking'), () => setVoiceState('idle'));
        return;
      }

      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.playbackRate.value = 0.96;

      const bass = ctx.createBiquadFilter();
      bass.type = 'lowshelf';
      bass.frequency.value = 140;
      bass.gain.value = 5;

      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = 2600;
      presence.Q.value = 1.2;
      presence.gain.value = 2.5;

      src.connect(bass);
      bass.connect(presence);
      presence.connect(ctx.destination);

      audioSourceRef.current = src;
      setVoiceEngine('Charon Core');
      setVoiceState('speaking');
      src.onended = () => {
        if (audioSourceRef.current === src) {
          audioSourceRef.current = null;
          setVoiceState('idle');
        }
      };
      src.start(0);
    } catch {
      setVoiceEngine('Instant Hybrid');
      speakBrowserFallback(clean, () => setVoiceState('speaking'), () => setVoiceState('idle'));
    }
  };

  const runAction = (action, fromAuto = false) => {
    if (!action) return;
    if (action.type === 'open_voices') {
      setVoicePickerOpen(true);
      return;
    }
    if (action.type === 'open_url' && action.url) {
      const isExternal = action.url.startsWith('http');
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      if (isExternal) {
        const win = window.open(action.url, '_blank', 'noopener,noreferrer');
        // On mobile browsers, async popups are blocked — fall back to same-tab navigation cleanly
        if (!win && isMobile && !fromAuto) {
          window.location.href = action.url;
        } else if (!win && isMobile && fromAuto) {
          window.location.href = action.url;
        }
      } else {
        window.location.href = action.url;
      }
    } else if (action.type === 'scroll_to' && action.target) {
      document.querySelector(action.target)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    setInput('');
    const nextHistory = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: nextHistory.slice(-8) }),
      });
      const data = await res.json();
      const reply = String(
        data?.reply || "I am Ultron. Ask anything about Uday's projects, skills, or achievements."
      )
        .replace(/ACTION\s*:?[\s\S]*$/i, '')
        .replace(/\*\*/g, '')
        .trim();
      const action = data?.action || null;
      setMessages((prev) => [...prev, { role: 'assistant', text: reply, action }]);
      if (voiceOn) speakUltron(reply);
      if (action) {
        if (action.type === 'open_voices') {
          setVoicePickerOpen(true);
        } else {
          setTimeout(() => runAction(action, true), 450);
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Signal interrupted briefly. Please ask again.', action: null },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onPointerDown = (e) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: posRef.current.x,
      origY: posRef.current.y,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    const nx = Math.max(8, Math.min(window.innerWidth - 72, d.origX + dx));
    const ny = Math.max(80, Math.min(window.innerHeight - 76, d.origY + dy));
    applyPos(nx, ny);
  };

  const onPointerUp = () => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    setDragging(false);
    syncAnchor();
    if (!d.moved) setOpen((prev) => !prev);
  };

  // Compute smart chat panel position anchored directly beside/above the orb!
  const getChatStyle = () => {
    if (typeof window === 'undefined') return { left: 20, bottom: 96 };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const panelW = Math.min(378, vw - 24);
    const panelH = Math.min(510, vh - 110);

    let left = orbAnchor.rightSide ? orbAnchor.x + 60 - panelW : orbAnchor.x;
    left = Math.max(12, Math.min(vw - panelW - 12, left));

    // Prefer opening above the orb; if too close to top, open below it
    let top = orbAnchor.y - panelH - 14;
    if (top < 78) {
      top = Math.min(vh - panelH - 16, orbAnchor.y + 72);
    }
    top = Math.max(76, top);

    return { left: `${Math.round(left)}px`, top: `${Math.round(top)}px` };
  };

  return (
    <>
      <FloatingRoot ref={rootRef}>
        {!open && (
          <UltronTooltip $alignRight={orbAnchor.rightSide}>
            {speaking ? 'Speaking…' : TOOLTIPS[tooltipIdx]}
          </UltronTooltip>
        )}
        <OrbTrigger
          $dragging={dragging}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="button"
          aria-label="Open Ultron AI assistant"
          title="Drag Ultron anywhere or click to open chat"
        >
          <UltronOrb size={58} activeRef={orbModeRef} />
        </OrbTrigger>
      </FloatingRoot>

      {open && (
        <ChatFrame style={getChatStyle()}>
          <ChatInner>
            <ChatHeader>
              <HeaderInfo>
                <UltronOrb size={34} activeRef={orbModeRef} />
                <div>
                  <strong>ULTRON</strong>
                  <span>
                    {voiceState === 'speaking'
                      ? `Speaking · ${voiceEngine}`
                      : voiceState === 'loading'
                        ? 'Preparing voice…'
                        : 'Gemini AI · Hybrid Voice'}
                  </span>
                </div>
              </HeaderInfo>
              <HeaderBtns>
                <IconBtn
                  type="button"
                  $active={voicePickerOpen}
                  onClick={() => setVoicePickerOpen((v) => !v)}
                  title="Choose Ultron voice"
                  aria-label="Choose Ultron voice"
                >
                  <FiSliders size={14} />
                </IconBtn>
                <IconBtn
                  type="button"
                  $active={voiceOn}
                  onClick={() => {
                    const next = !voiceOn;
                    setVoiceOn(next);
                    if (!next) stopAudio();
                  }}
                  title={voiceOn ? 'Mute Ultron voice' : 'Enable Ultron voice'}
                >
                  {voiceOn ? <FiVolume2 size={14} /> : <FiVolumeX size={14} />}
                </IconBtn>
                <IconBtn
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setVoicePickerOpen(false);
                    stopAudio();
                  }}
                  title="Close chat"
                >
                  <FiX size={15} />
                </IconBtn>
              </HeaderBtns>
            </ChatHeader>

            {voicePickerOpen && (
              <VoicePanel>
                <VoicePanelHead>
                  <span>Ultron Voice Selector</span>
                  <IconBtn type="button" onClick={() => setVoicePickerOpen(false)} title="Done">
                    <FiX size={13} />
                  </IconBtn>
                </VoicePanelHead>
                <VoiceList>
                  <VoiceItem $selected={selectedVoice === 'gemini:Charon'}>
                    <VoiceMeta type="button" onClick={() => selectVoice('gemini:Charon')}>
                      <strong>
                        Charon (Gemini Studio)
                        {selectedVoice === 'gemini:Charon' && <FiCheck size={13} color="#38bdf8" />}
                      </strong>
                      <span>Deep AI baritone · Same across devices</span>
                    </VoiceMeta>
                    <PreviewBtn
                      type="button"
                      onClick={() => speakUltron('I am Ultron, forged by Uday Kiran Tippani.', 'gemini:Charon')}
                    >
                      Preview
                    </PreviewBtn>
                  </VoiceItem>

                  {deviceVoices.map((v) => (
                    <VoiceItem key={v.voiceURI} $selected={selectedVoice === v.voiceURI}>
                      <VoiceMeta type="button" onClick={() => selectVoice(v.voiceURI)}>
                        <strong>
                          {v.name}
                          {selectedVoice === v.voiceURI && <FiCheck size={13} color="#38bdf8" />}
                        </strong>
                        <span>{v.lang} · Instant local voice</span>
                      </VoiceMeta>
                      <PreviewBtn
                        type="button"
                        onClick={() => speakUltron('I am Ultron, ready to assist.', v.voiceURI)}
                      >
                        Preview
                      </PreviewBtn>
                    </VoiceItem>
                  ))}
                </VoiceList>
              </VoicePanel>
            )}

            <Messages ref={messagesRef}>
              {messages.map((m, i) => (
                <Bubble key={i} $user={m.role === 'user'}>
                  <div>{m.text}</div>
                  {m.role === 'assistant' && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {m.action && (
                        <ActionPill type="button" onClick={() => runAction(m.action)}>
                          {m.action.label || 'Open'} <FiExternalLink size={11} />
                        </ActionPill>
                      )}
                      <ActionPill type="button" onClick={() => speakUltron(m.text)}>
                        <FiVolume2 size={11} /> Speak
                      </ActionPill>
                    </div>
                  )}
                </Bubble>
              ))}

              {loading && (
                <Bubble $user={false}>
                  <LatticeLoader
                    status="working"
                    label="Thinking"
                    pattern="orbit"
                    grid={3}
                    shape="round"
                    color="#f8fafc"
                    doneColor="#38bdf8"
                    errorColor="#ef4444"
                    cellSize={6}
                    gap={2.5}
                    fontSize={14}
                    step={90}
                    idleOpacity={0.22}
                    glow
                    glowColor="rgba(56, 189, 248, 0.7)"
                    showTimer
                  />
                </Bubble>
              )}
            </Messages>

            <QuickRow>
              <QuickChip type="button" onClick={() => sendMessage('Tell me about Uday')}>About Uday</QuickChip>
              <QuickChip type="button" onClick={() => sendMessage('What are his top projects?')}>Projects</QuickChip>
              <QuickChip type="button" onClick={() => sendMessage('Open his GitHub')}>GitHub</QuickChip>
              <QuickChip type="button" onClick={() => sendMessage('Open his LinkedIn')}>LinkedIn</QuickChip>
            </QuickRow>

            <InputRow
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <TextInput
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Ultron anything about Uday..."
              />
              <SendBtn type="submit" disabled={loading} aria-label="Send message">
                <FiSend size={14} />
              </SendBtn>
            </InputRow>
          </ChatInner>
        </ChatFrame>
      )}
    </>
  );
}
