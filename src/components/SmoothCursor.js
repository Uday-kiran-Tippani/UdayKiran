'use client';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';

const DefaultCursorSVG = ({ invertColors }) => {
  const innerColor = invertColors ? '#F0F0FF' : '#0A0A1A';
  const outerColor = invertColors ? '#0A0A1A' : '#34D399';
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 50 54" fill="none">
      <g filter="url(#sc_shadow)">
        <path
          d="M42.6817 41.1495L27.5103 6.79925C26.7269 5.02557 24.2082 5.02558 23.3927 6.79925L7.59814 41.1495C6.75833 42.9759 8.52712 44.8902 10.4125 44.1954L24.3757 39.0496C24.8829 38.8627 25.4385 38.8627 25.9422 39.0496L39.8121 44.1954C41.6849 44.8902 43.4884 42.9759 42.6817 41.1495Z"
          fill={innerColor}
        />
        <path
          d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z"
          stroke={outerColor}
          strokeWidth="2.25825"
        />
      </g>
      <defs>
        <filter id="sc_shadow" x="0.6" y="0.95" width="49.1" height="52.4" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="2.25" stdDeviation="2.25" floodOpacity="0.25" />
        </filter>
      </defs>
    </svg>
  );
};

export default function SmoothCursor({ cursorSize = 32 }) {
  const { isDark } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const elRef = useRef(null);

  useEffect(() => {
    const check = () => {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmall = window.innerWidth < 768;
      setIsVisible(!isTouch && !isSmall);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let targetX = -100, targetY = -100;
    let curX = -100, curY = -100;
    let vx = 0, vy = 0;
    let lastX = 0, lastY = 0, lastT = performance.now();
    let prevAngle = 0, targetAngle = 0, curAngle = 0;
    let targetScale = 1, curScale = 1;
    let isDown = false;
    let rafId;

    const onMove = (e) => {
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      vx = (e.clientX - lastX) / dt;
      vy = (e.clientY - lastY) / dt;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;

      targetX = e.clientX;
      targetY = e.clientY;

      const speed = Math.hypot(vx, vy);
      if (speed > 0.1) {
        const angle = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
        let diff = angle - prevAngle;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        targetAngle += diff;
        prevAngle = angle;
      }
    };

    const onDown = () => { isDown = true; targetScale = 0.72; };
    const onUp = () => { isDown = false; targetScale = 1; };
    const onLeave = () => { isDown = false; targetScale = 1; };

    const tick = () => {
      curX += (targetX - curX) * 0.24;
      curY += (targetY - curY) * 0.24;
      curAngle += (targetAngle - curAngle) * 0.18;
      curScale += (targetScale - curScale) * 0.25;
      if (elRef.current) {
        elRef.current.style.transform = `translate3d(${curX - cursorSize / 2}px, ${curY - cursorSize / 2}px, 0) rotate(${curAngle}deg) scale(${curScale})`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [isVisible, cursorSize]);

  if (!isVisible) return null;

  return (
    <>
      <style>{`
        @media (min-width: 768px) and (pointer: fine) {
          body, a, button, input, textarea { cursor: none !important; }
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
        }}
      >
        <DefaultCursorSVG invertColors={isDark} />
      </div>
    </>
  );
}
