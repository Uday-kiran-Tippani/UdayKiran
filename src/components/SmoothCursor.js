'use client';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';

const DefaultCursorSVG = ({ invertColors }) => {
  const innerColor = invertColors ? '#F0F0FF' : '#0A0A1A';
  const outerColor = invertColors ? '#0A0A1A' : '#34D399';
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 50 54" fill="none">
      <path
        d="M42.6817 41.1495L27.5103 6.79925C26.7269 5.02557 24.2082 5.02558 23.3927 6.79925L7.59814 41.1495C6.75833 42.9759 8.52712 44.8902 10.4125 44.1954L24.3757 39.0496C24.8829 38.8627 25.4385 38.8627 25.9422 39.0496L39.8121 44.1954C41.6849 44.8902 43.4884 42.9759 42.6817 41.1495Z"
        fill={innerColor}
      />
      <path
        d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z"
        stroke={outerColor}
        strokeWidth="2.25825"
      />
    </svg>
  );
};

export default function SmoothCursor({ cursorSize = 26 }) {
  const { isDark } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const elRef = useRef(null);

  useEffect(() => {
    const check = () => {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const fine = window.matchMedia?.('(pointer: fine)').matches ?? true;
      setIsVisible(!isTouch && fine && window.innerWidth >= 768);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let targetX = -100, targetY = -100;
    let lastX = 0, lastY = 0, lastT = performance.now();
    let prevAngle = 0, targetAngle = 0, curAngle = 0;
    let targetScale = 1, curScale = 1;
    let overIframe = false;
    let rafId = 0;

    const applyTransform = () => {
      if (!elRef.current) return;
      // Direct 1:1 tip tracking — ZERO lag behind real pointer!
      elRef.current.style.opacity = overIframe ? '0' : '1';
      elRef.current.style.transform = `translate3d(${targetX - cursorSize / 2}px, ${targetY - cursorSize / 2}px, 0) rotate(${curAngle.toFixed(1)}deg) scale(${curScale.toFixed(3)})`;
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const tick = () => {
      curAngle += (targetAngle - curAngle) * 0.28;
      curScale += (targetScale - curScale) * 0.35;
      applyTransform();

      const done =
        Math.abs(targetAngle - curAngle) < 0.35 &&
        Math.abs(targetScale - curScale) < 0.01;

      if (!done) rafId = requestAnimationFrame(tick);
      else rafId = 0;
    };

    const onMove = (e) => {
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      const vx = (e.clientX - lastX) / dt;
      const vy = (e.clientY - lastY) / dt;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;

      targetX = e.clientX;
      targetY = e.clientY;
      overIframe = e.target?.tagName === 'IFRAME';

      if (Math.hypot(vx, vy) > 0.16) {
        const angle = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
        let diff = angle - prevAngle;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        targetAngle += diff;
        prevAngle = angle;
      }
      applyTransform();
      wake();
    };

    const onDown = () => { targetScale = 0.78; wake(); };
    const onUp = () => { targetScale = 1; wake(); };
    const onLeave = () => {
      if (elRef.current) elRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isVisible, cursorSize]);

  if (!isVisible) return null;

  return (
    <>
      <style>{`
        @media (min-width: 768px) and (pointer: fine) {
          html, body, body *:not(iframe) {
            cursor: none !important;
          }
          iframe {
            cursor: auto !important;
          }
        }
      `}</style>
      <div
        ref={elRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: cursorSize,
          height: cursorSize,
          zIndex: 999999,
          pointerEvents: 'none',
          willChange: 'transform',
          opacity: 0,
        }}
      >
        <DefaultCursorSVG invertColors={isDark} />
      </div>
    </>
  );
}
