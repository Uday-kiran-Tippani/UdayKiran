'use client';

import { useEffect, useRef, useState, startTransition } from 'react';

// Vertical strips per tile: each one is a flat facet of the concave cylinder.
const SLICES = 16;
// Camera distance from the screen, as a multiple of the cylinder's radius.
const CAMERA = 1.6;
// A tile is never wider than this share of the component's width.
const MAX_WIDTH = 55;
// Overlap between neighbouring strips, in px (prevents hairline cracks).
const BLEED = 2;

function arc(bend) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

function measure(width, height, tile, aspect, gap, bend) {
  const h = Math.min((tile / 100) * height, ((MAX_WIDTH / 100) * width) / aspect);
  const radius = width * arc(bend);
  if (!(h > 0) || !(radius > 0)) {
    return { columns: 2, sweep: 0, unit: 0, limit: 0 };
  }
  const deg = (rad) => (rad * 180) / Math.PI;
  const unit = deg(h / radius);
  const pitch = (aspect + gap / 100) * unit;
  const limit = deg(bend) + (aspect * unit) / 2;
  const columns = Math.min(60, Math.max(2, Math.ceil((2 * limit) / pitch)));
  const round = (n) => +n.toFixed(4);
  const sweep = round((columns * pitch) / 2);
  return {
    columns,
    sweep,
    unit: round(unit),
    limit: round(Math.min(sweep, limit)),
  };
}

export default function PanoramaCarousel({
  items = [],
  speed = 4.5,
  direction = 'left',
  autoplay = true,
  pauseOnHover = true,
  draggable = true,
  momentum = 0.65,
  scrollEffect = true,
  scrollBoost = 0.85,
  scrollMode = 'scroll',
  tileHeight = 52,
  aspectRatio = 1.65,
  gap = 7,
  radius = '14px',
  axis = 50,
  curve = 78,
  fade = 10,
  placeholder = 'rgba(18, 18, 42, 0.5)',
  style,
}) {
  const ref = useRef(null);
  const bend = (Math.min(85, Math.max(5, curve)) * Math.PI) / 180;
  const reverse = direction === 'right';
  const images = items.filter((item) => item?.src);
  const srcKey = images.map((img) => img.src).join('|');

  const [layout, setLayout] = useState(null);
  const [laps, setLaps] = useState([]);
  const [inView, setInView] = useState(true);

  const tileEls = useRef([]);
  const anims = useRef([]);
  const clock = useRef({ base: 0, time: 0 });
  const lapsRef = useRef([]);
  const tilePx = useRef(0);
  const flags = useRef({
    inView: true,
    hovered: false,
    dragging: false,
    coasting: false,
    reduced: false,
    autoplay,
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      tilePx.current = Math.min((tileHeight / 100) * height, ((MAX_WIDTH / 100) * width) / aspectRatio);
      const next = measure(width, height, tileHeight, aspectRatio, gap, bend);
      startTransition(() =>
        setLayout((prev) =>
          prev?.columns === next.columns && prev.sweep === next.sweep && prev.unit === next.unit
            ? prev
            : next
        )
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [tileHeight, aspectRatio, gap, bend]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => startTransition(() => setInView(entry.isIntersecting)),
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    for (const img of images) {
      if (img.src) new window.Image().src = img.src;
    }
  }, [srcKey]);

  const { columns, sweep, unit, limit } = layout ?? measure(1200, 560, tileHeight, aspectRatio, gap, bend);
  const u = (n) => `calc(${+n.toFixed(4)} * min(${tileHeight}cqh, ${+(MAX_WIDTH / aspectRatio).toFixed(4)}cqw))`;
  const r = 100 * arc(bend);
  const radiusCq = `${+r.toFixed(3)}cqw`;
  const turn = (deg) => `translateZ(${radiusCq}) rotateY(${+deg.toFixed(4)}deg) translateZ(-${radiusCq})`;
  const hide = Math.max(0, (sweep - limit) / (2 * sweep || 1));

  const corners = (() => {
    const parts = String(radius).trim().split(/\s+/).map((p) => parseFloat(p) || 0);
    const [tl = 0, tr = tl, br = tl, bl = tr] = parts;
    return { tl, tr, br, bl };
  })();

  const share = aspectRatio / SLICES;
  const durMs = columns * speed * 1000;
  const stepMs = speed * 1000;

  const rate = useRef({ value: autoplay ? 1 : 0, raf: 0 });
  const setRate = (v) => {
    rate.current.value = v;
    for (const a of anims.current) a.playbackRate = v;
  };

  const syncPlay = () => {
    const f = flags.current;
    const rt = rate.current;
    cancelAnimationFrame(rt.raf);
    rt.raf = 0;
    if (!f.inView) {
      for (const a of anims.current) a.pause();
      return;
    }
    for (const a of anims.current) {
      if (a.playState !== 'running') a.play();
    }
    if (f.dragging) return setRate(0);
    const target = f.autoplay && !f.hovered && !f.reduced ? 1 : 0;
    let last = performance.now();
    const ease = () => {
      const now = performance.now();
      const k = 1 - Math.exp(-(now - last) / 280);
      last = now;
      const v = rt.value + (target - rt.value) * k;
      if (Math.abs(target - v) < 0.005) {
        setRate(target);
        rt.raf = 0;
      } else {
        setRate(v);
        rt.raf = requestAnimationFrame(ease);
      }
    };
    if (rt.value !== target) rt.raf = requestAnimationFrame(ease);
    else setRate(target);
  };

  useEffect(() => {
    if (!(sweep > 0) || !images.length) return;
    const els = tileEls.current.slice(0, columns);
    if (els.length < columns || els.some((el) => !el || typeof el.animate !== 'function')) return;

    flags.current.reduced =
      typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const at = (o) => turn(-sweep + 2 * sweep * o);
    const e = 1e-5;
    const stops = [
      [0, 'hidden'],
      [hide, 'hidden'],
      [Math.min(hide + e, 0.5), 'visible'],
      [Math.max(1 - hide - e, 0.5), 'visible'],
      [1 - hide, 'hidden'],
      [1, 'hidden'],
    ];
    const frames = stops.map(([offset, visibility]) => ({
      offset,
      transform: at(offset),
      visibility,
    }));

    const base = durMs * 10000;
    clock.current.base = base;
    anims.current = els.map((el, t) => {
      const a = el.animate(frames, {
        duration: durMs,
        iterations: Infinity,
        easing: 'linear',
        direction: reverse ? 'reverse' : 'normal',
      });
      a.currentTime = base + clock.current.time + t * stepMs;
      a.playbackRate = rate.current.value;
      return a;
    });
    syncPlay();

    return () => {
      const lead = anims.current[0];
      if (lead) clock.current.time = Number(lead.currentTime ?? 0) - clock.current.base;
      for (const a of anims.current) a.cancel();
      anims.current = [];
    };
  }, [columns, durMs, stepMs, reverse, sweep, hide, radiusCq, images.length]);

  useEffect(() => {
    flags.current.inView = inView;
    syncPlay();
  }, [inView]);

  useEffect(() => {
    flags.current.autoplay = autoplay;
    syncPlay();
  }, [autoplay]);

  useEffect(() => () => cancelAnimationFrame(rate.current.raf), []);

  useEffect(() => {
    if (!inView || !images.length) return;
    let raf = 0;
    const loop = () => {
      const list = anims.current;
      if (list.length) {
        const base = clock.current.base;
        const next = list.map((a) => Math.floor((Number(a.currentTime ?? 0) - base) / durMs));
        const prev = lapsRef.current;
        if (next.length !== prev.length || next.some((v, i) => v !== prev[i])) {
          lapsRef.current = next;
          startTransition(() => setLaps(next));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, durMs, images.length]);

  const shift = (dx) => {
    const pitchPx = (aspectRatio + gap / 100) * tilePx.current;
    if (!(pitchPx > 0)) return;
    const ms = ((reverse ? dx : -dx) * stepMs) / pitchPx;
    for (const a of anims.current) a.currentTime = Number(a.currentTime ?? 0) + ms;
  };

  useEffect(() => {
    if (!scrollEffect || typeof window === 'undefined') return;
    let y = window.scrollY;
    let pending = 0;
    let raf = 0;
    const glide = () => {
      const step = pending * 0.18;
      pending -= step;
      shift(reverse ? step : -step);
      if (Math.abs(pending) > 0.5) raf = requestAnimationFrame(glide);
      else {
        shift(reverse ? pending : -pending);
        pending = 0;
        raf = 0;
      }
    };
    const onScroll = () => {
      const next = window.scrollY;
      const dy = next - y;
      y = next;
      if (!dy || !flags.current.inView) return;
      pending += (scrollMode === 'scroll' ? dy : Math.abs(dy)) * scrollBoost;
      if (!raf) raf = requestAnimationFrame(glide);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [scrollEffect, scrollBoost, scrollMode, reverse, aspectRatio, gap, stepMs]);

  const drag = useRef({ id: -1, x: 0, t: 0, v: 0, raf: 0 });
  const onPointerDown = (e) => {
    if (!draggable || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const d = drag.current;
    cancelAnimationFrame(d.raf);
    d.id = e.pointerId;
    d.x = e.clientX;
    d.t = performance.now();
    d.v = 0;
    flags.current.dragging = true;
    flags.current.coasting = false;
    syncPlay();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget.style.cursor = 'grabbing';
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!flags.current.dragging || e.pointerId !== d.id) return;
    const now = performance.now();
    const dx = e.clientX - d.x;
    const dt = Math.max(1, now - d.t);
    shift(dx);
    d.v = 0.8 * d.v + 0.2 * (dx / dt);
    d.x = e.clientX;
    d.t = now;
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    if (!flags.current.dragging || e.pointerId !== d.id) return;
    flags.current.dragging = false;
    d.id = -1;
    e.currentTarget.style.cursor = 'grab';
    syncPlay();
    let v = performance.now() - d.t > 80 ? 0 : d.v;
    if (momentum > 0 && Math.abs(v) > 0.05) {
      flags.current.coasting = true;
      const friction = 0.86 + 0.12 * Math.min(1, momentum);
      let last = performance.now();
      const coast = () => {
        const now = performance.now();
        const dt = now - last;
        last = now;
        shift(v * dt);
        v *= Math.pow(friction, dt / 16.67);
        if (Math.abs(v) > 0.01 && flags.current.coasting) d.raf = requestAnimationFrame(coast);
        else flags.current.coasting = false;
      };
      d.raf = requestAnimationFrame(coast);
    }
  };
  useEffect(() => () => cancelAnimationFrame(drag.current.raf), []);

  const onPointerEnter = (e) => {
    if (!pauseOnHover || e.pointerType !== 'mouse') return;
    flags.current.hovered = true;
    syncPlay();
  };
  const onPointerLeave = () => {
    if (!flags.current.hovered) return;
    flags.current.hovered = false;
    syncPlay();
  };

  const mask = `linear-gradient(90deg, transparent 2px, #000 ${fade}%, #000 ${100 - fade}%, transparent calc(100% - 2px))`;

  return (
    <div
      ref={ref}
      style={{
        ...style,
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        containerType: 'size',
        cursor: draggable ? 'grab' : undefined,
        touchAction: draggable ? 'pan-y' : undefined,
        userSelect: draggable ? 'none' : undefined,
        WebkitUserSelect: draggable ? 'none' : undefined,
      }}
      onPointerDown={draggable ? onPointerDown : undefined}
      onPointerMove={draggable ? onPointerMove : undefined}
      onPointerUp={draggable ? onPointerUp : undefined}
      onPointerCancel={draggable ? onPointerUp : undefined}
      onPointerEnter={pauseOnHover ? onPointerEnter : undefined}
      onPointerLeave={pauseOnHover ? onPointerLeave : undefined}
    >
      <div
        aria-hidden={false}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: layout ? 1 : 0,
          transition: 'opacity 0.5s ease',
          perspective: `${+(r * CAMERA).toFixed(3)}cqw`,
          perspectiveOrigin: `50% ${axis}%`,
          maskImage: mask,
          WebkitMaskImage: mask,
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      >
        {images.length > 0 &&
          Array.from({ length: columns }, (_, t) => {
            const first = reverse ? t : columns - 1 - t;
            const n = images.length;
            const img = images[(((laps[t] ?? 0) * columns + first) % n + n) % n];

            const strips = (base, offset) =>
              Array.from({ length: SLICES }, (_, k) => {
                const isFirst = k === 0;
                const isLast = k === SLICES - 1;
                return (
                  <div
                    key={k}
                    style={{
                      position: 'absolute',
                      top: 0,
                      overflow: 'hidden',
                      background: placeholder,
                      borderTopLeftRadius: isFirst ? corners.tl : 0,
                      borderBottomLeftRadius: isFirst ? corners.bl : 0,
                      borderTopRightRadius: isLast ? corners.tr : 0,
                      borderBottomRightRadius: isLast ? corners.br : 0,
                      left: `calc(${base} - ${isFirst ? 0 : BLEED}px)`,
                      width: `calc(${u(share)} + ${(isFirst ? 0 : BLEED) + (isLast ? 0 : BLEED)}px)`,
                      height: u(1),
                      transform: turn(offset + (aspectRatio / 2 - (k + 0.5) * share) * unit),
                    }}
                  >
                    {img?.src && (
                      <img
                        src={img.src}
                        alt={isFirst ? img.alt ?? '' : ''}
                        draggable={false}
                        style={{
                          position: 'absolute',
                          top: 0,
                          maxWidth: 'none',
                          objectFit: 'cover',
                          left: `calc(${u(-k * share)} + ${isFirst ? 0 : BLEED}px)`,
                          width: u(aspectRatio),
                          height: u(1),
                        }}
                      />
                    )}
                  </div>
                );
              });

            return (
              <div
                key={t}
                ref={(el) => {
                  tileEls.current[t] = el;
                }}
                style={{
                  position: 'absolute',
                  left: `calc(50% - ${u(aspectRatio / 2)})`,
                  top: `calc(${axis}% - ${u(0.5)})`,
                  width: u(aspectRatio),
                  height: u(1),
                  transformStyle: 'preserve-3d',
                  visibility: 'hidden',
                }}
              >
                {strips(u((aspectRatio - share) / 2), 0)}
              </div>
            );
          })}
      </div>
    </div>
  );
}
