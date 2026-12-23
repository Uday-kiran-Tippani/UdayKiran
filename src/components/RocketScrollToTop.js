'use client';
import { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';

const flameFlicker = keyframes`
  0%, 100% { transform: scaleY(1) translateY(0); opacity: 0.95; }
  50% { transform: scaleY(1.38) translateY(4px); opacity: 1; }
`;

const launchShake = keyframes`
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-2px); }
  75% { transform: translateX(2px); }
`;

const Wrap = styled.button`
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 950;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => (theme.name === 'dark' ? 'rgba(16, 18, 38, 0.88)' : 'rgba(255, 255, 255, 0.92)')};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(14px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: ${({ $visible }) => ($visible ? 'auto' : 'none')};
  transform: ${({ $visible, $launching }) =>
    $launching
      ? 'translateY(-110vh) scale(1.12)'
      : $visible
      ? 'translateY(0) scale(1)'
      : 'translateY(24px) scale(0.8)'};
  transition: ${({ $launching }) =>
    $launching
      ? 'transform 0.95s cubic-bezier(0.22, 0.85, 0.35, 1), opacity 0.3s ease 0.65s'
      : 'opacity 0.3s ease, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)'};

  &:hover {
    box-shadow: 0 16px 40px rgba(16, 185, 129, 0.38);
    transform: ${({ $launching }) => ($launching ? 'translateY(-110vh)' : 'translateY(-4px) scale(1.06)')};
  }

  @media (max-width: 640px) {
    right: 16px;
    bottom: 16px;
    width: 48px;
    height: 48px;
  }
`;

const RingSvg = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
  pointer-events: none;
`;

const RocketBox = styled.span`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  animation: ${({ $launching }) => ($launching ? launchShake : 'none')} 0.09s linear infinite;
`;

const Flame = styled.span`
  position: absolute;
  bottom: -14px;
  width: 12px;
  height: 20px;
  border-radius: 50% 50% 60% 60%;
  background: linear-gradient(180deg, #fff7ed 0%, #fbbf24 38%, #f97316 72%, rgba(239, 68, 68, 0) 100%);
  filter: blur(0.6px);
  animation: ${flameFlicker} 0.14s ease-in-out infinite;
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transition: opacity 0.15s ease;
`;

const PctBadge = styled.span`
  position: absolute;
  top: -24px;
  padding: 2px 7px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 10px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transition: opacity 0.2s ease;
  pointer-events: none;
`;

export default function RocketScrollToTop() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
      setVisible(scrollTop > 260);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleLaunch = () => {
    if (launching) return;
    setLaunching(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      setLaunching(false);
    }, 1050);
  };

  const r = 24;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - progress);

  return (
    <Wrap
      type="button"
      $visible={visible || launching}
      $launching={launching}
      onClick={handleLaunch}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Scroll to top"
      title={`Back to top (${Math.round(progress * 100)}%)`}
    >
      <PctBadge $show={hovered && !launching}>{Math.round(progress * 100)}%</PctBadge>
      <RingSvg viewBox="0 0 56 56">
        <defs>
          <linearGradient id="rocketRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
        <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="3" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="url(#rocketRingGrad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </RingSvg>
      <RocketBox $launching={launching}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.5C9.2 5.4 7.8 9.2 7.8 13.2L6.2 15.8L9.6 15.5H14.4L17.8 15.8L16.2 13.2C16.2 9.2 14.8 5.4 12 2.5Z"
            fill="url(#rocketRingGrad)"
          />
          <circle cx="12" cy="10.2" r="2" fill="#ffffff" />
          <path d="M9.8 16.5L12 19.5L14.2 16.5H9.8Z" fill="#f97316" />
        </svg>
        <Flame $show={launching || hovered} />
      </RocketBox>
    </Wrap>
  );
}
