'use client';
import { useEffect, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';

function createBlobs() {
  const make = (fx, fy, px, py, size, tone) => ({
    x: 0, y: 0, vx: 0, vy: 0, fx, fy, px, py, size, tone,
  });
  return [
    make(0.13, 0.21, 0, 1.2, 0.42, 'accent'),
    make(0.17, 0.11, 2.1, 0.4, 0.36, 'accent'),
    make(0.09, 0.19, 4, 2.6, 0.4, 'accent'),
    make(0.21, 0.15, 1.3, 3.7, 0.24, 'highlight'),
  ];
}

function anchor(b, t, w, h) {
  return {
    x: w * (0.5 + 0.48 * Math.sin(t * b.fx + b.px)),
    y: h * (0.5 + 0.55 * Math.sin(t * b.fy + b.py)),
  };
}

function parseHex(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function drawMask(mask, text, fontFamily, fontWeight, w, h, dpr) {
  mask.width = Math.max(1, Math.round(w * dpr));
  mask.height = Math.max(1, Math.round(h * dpr));
  const ctx = mask.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const setFont = (size) => {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${-0.03 * size}px`;
  };

  setFont(100);
  const widest = Math.max(1, ctx.measureText(text).width);
  const size = Math.max(16, Math.min((100 * w * 0.96) / widest, h * 0.94));
  setFont(size);

  const m = ctx.measureText(text);
  const ascent = m.actualBoundingBoxAscent || size * 0.72;
  const descent = m.actualBoundingBoxDescent || 0;
  const baseline = (h - (ascent + descent)) / 2 + ascent;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#000';
  ctx.fillText(text, w / 2, baseline);
}

export default function LiquidGradientText({
  text = 'UDAY KIRAN',
  speed = 1.0,
  stir = 1.25,
  fontFamily = "'Space Grotesk', system-ui, sans-serif",
  fontWeight = '800',
  style,
}) {
  const { isDark } = useTheme();
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const themeRef = useRef(isDark);
  themeRef.current = isDark;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!host || !canvas || !ctx) return;

    const mask = document.createElement('canvas');
    const blobs = createBlobs();
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };
    const glow = { x: 0, y: 0, strength: 0 };

    let w = 0, h = 0, dpr = 1, time = 0, last = 0, raf = 0, visible = true;

    const updateMask = () => {
      if (w < 1 || h < 1) return;
      drawMask(mask, text, fontFamily, fontWeight, w, h, dpr);
    };

    const spot = (x, y, radius, rgb, alpha) => {
      const [r, g, b] = rgb;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
      grad.addColorStop(0.5, `rgba(${r},${g},${b},${alpha * 0.55})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    };

    const render = () => {
      if (w < 1 || h < 1) return;
      const dark = themeRef.current;
      const baseRgb = parseHex(dark ? '#1E293B' : '#CBD5E1');
      const accentRgb = parseHex(dark ? '#34D399' : '#059669');
      const highlightRgb = parseHex(dark ? '#38BDF8' : '#0284C7');

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(mask, 0, 0, w, h);

      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgb(${baseRgb.join(',')})`;
      ctx.fillRect(0, 0, w, h);

      for (const b of blobs) {
        spot(
          b.x,
          b.y,
          b.size * Math.max(w, h),
          b.tone === 'accent' ? accentRgb : highlightRgb,
          dark ? 0.95 : 0.85
        );
      }

      if (glow.strength > 0.01) {
        spot(glow.x, glow.y, h * 0.85, highlightRgb, 0.92 * glow.strength);
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    const step = (frames) => {
      time += (frames / 60) * speed;
      for (const b of blobs) {
        const a = anchor(b, time, w, h);
        const radius = b.size * Math.max(w, h);
        if (pointer.inside) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const falloff = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
          b.vx += pointer.vx * falloff * 0.14 * stir;
          b.vy += pointer.vy * falloff * 0.14 * stir;
        }
        b.vx = (b.vx + (a.x - b.x) * 0.006 * frames) * Math.pow(0.95, frames);
        b.vy = (b.vy + (a.y - b.y) * 0.006 * frames) * Math.pow(0.95, frames);
        b.x += b.vx * frames;
        b.y += b.vy * frames;
      }
      pointer.vx *= 0.6;
      pointer.vy *= 0.6;
      glow.x += (pointer.x - glow.x) * 0.12;
      glow.y += (pointer.y - glow.y) * 0.12;
      glow.strength += ((pointer.inside ? 1 : 0) - glow.strength) * 0.06;
    };

    const resize = (width, height) => {
      const first = w === 0;
      w = width;
      h = height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (first) blobs.forEach((b) => Object.assign(b, anchor(b, time, w, h)));
      updateMask();
      render();
    };

    const loop = (now) => {
      const frames = last ? Math.min((now - last) / (1000 / 60), 3) : 1;
      last = now;
      step(frames);
      render();
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height));
    ro.observe(host);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(host);

    const onMove = (e) => {
      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (pointer.inside) {
        pointer.vx += x - pointer.x;
        pointer.vy += y - pointer.y;
      } else {
        glow.x = x;
        glow.y = y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = true;
    };
    const onLeave = () => { pointer.inside = false; };

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointercancel', onLeave);
    document.fonts?.ready.then(() => { updateMask(); render(); });

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointercancel', onLeave);
    };
  }, [text, fontFamily, fontWeight, speed, stir]);

  return (
    <div
      ref={hostRef}
      style={{
        position: 'relative',
        width: '100%',
        height: 'clamp(90px, 19vw, 250px)',
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
      <span
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </span>
    </div>
  );
}
