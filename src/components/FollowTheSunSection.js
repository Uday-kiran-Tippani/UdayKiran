'use client';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uApex;
uniform float uR;
uniform float uSunX;
uniform float uRise;
uniform float uStars;
uniform float uGlow;
uniform vec3 uBg;
uniform vec3 uWarm;
uniform vec3 uCool;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float starLayer(vec2 p, float scale, float density, float t) {
  vec2 g = p * scale;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id);
  if (h < 1.0 - density) return 0.0;
  vec2 off = vec2(hash(id + 7.1), hash(id + 3.7)) - 0.5;
  float r = length(f - off * 0.7);
  float tw = 0.65 + 0.35 * sin(t * (0.6 + h * 1.4) + h * 40.0);
  return smoothstep(0.09, 0.0, r) * tw * (0.4 + 0.6 * hash(id + 1.3));
}

void main() {
  float px = 1.0 / uRes.y;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 c = vec2(0.0, uApex - uR);
  vec2 q = p - c;
  float d = length(q) - uR;
  float ang = atan(q.x, q.y);
  float sunAng = asin(clamp(uSunX / uR, -0.99, 0.99));
  float s = (ang - sunAng) * uR;
  float near = exp(-s * s / 0.07);
  float wide = exp(-s * s / 0.9);
  float sky = smoothstep(-px, px, d);
  float dd = max(d, 0.0);
  float rise = uRise;

  vec3 col = vec3(0.0);

  vec3 mid = vec3(uWarm.r * 0.45 + uCool.r * 0.3, uWarm.g * 0.15 + uCool.g * 0.22, uCool.b * 0.8);
  vec3 tint = mix(mix(uWarm, mid, smoothstep(0.0, 0.35, abs(s))), uCool, smoothstep(0.3, 1.1, abs(s)));
  col += sky * tint * exp(-dd / 0.04) * (0.2 + 0.8 * near) * rise;

  vec3 haze = mix(mid, uCool, smoothstep(0.0, 1.1, abs(s)));
  col += sky * haze * exp(-dd / 0.32) * 0.17 * (0.5 + 0.7 * wide) * rise * uGlow;

  float line = exp(-abs(d) / (0.0016 + 1.2 * px));
  vec3 rimCol = mix(mix(mid, uCool, smoothstep(0.4, 1.2, abs(s))) * 0.9 + vec3(0.1), mix(vec3(1.0, 0.84, 0.8), uWarm, 0.25), near);
  col += rimCol * line * (0.3 + 1.7 * near) * (0.35 + 0.65 * rise);

  vec2 sp = c + uR * vec2(sin(sunAng), cos(sunAng));
  sp.y += -0.006 + 0.01 * rise;
  vec2 v = p - sp;
  float core = exp(-dot(v, v) / 0.0006);
  float halo = exp(-length(v) / 0.07);
  float streak = exp(-abs(v.y) / 0.007) * exp(-abs(v.x) / 0.18);
  float occl = smoothstep(-0.012, 0.004, d);
  col += (vec3(1.0, 0.92, 0.85) * core * 1.3
        + mix(uWarm, vec3(1.0, 0.82, 0.72), 0.45) * halo * 0.5
        + vec3(1.0, 0.8, 0.72) * streak * 0.12) * rise * occl;

  float inside = 1.0 - sky;
  col += inside * (uWarm * 0.16 * exp(d / 0.07) * near + uCool * 0.05 * exp(d / 0.12) * wide) * rise;

  float st = starLayer(p, 140.0, 0.035, uTime) + starLayer(p + 3.1, 260.0, 0.05, uTime * 1.3) * 0.6;
  float starMask = sky * (1.0 - clamp(exp(-dd / 0.22) * 1.3, 0.0, 1.0));
  col += vec3(0.85, 0.88, 1.0) * st * starMask * uStars;

  col = 1.0 - exp(-col * 1.35);
  vec3 base = uBg * mix(1.0, 0.8, inside);
  vec3 outc = 1.0 - (1.0 - base) * (1.0 - col);
  outc += (hash(gl_FragCoord.xy + fract(uTime * 7.0) * 311.0) - 0.5) / 255.0 * 1.5;
  gl_FragColor = vec4(clamp(outc, 0.0, 1.0), 1.0);
}
`;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* Always dark cosmic horizon aesthetic — exact Framer Follow-The-Sun look */
const Section = styled.section`
  position: relative;
  width: 100%;
  background: #0a0a0a;
  color: #f8fafc;
  overflow: clip;
  padding: 112px 0 0;

  @media (max-width: 820px) {
    padding: 80px 0 0;
  }
`;

const CanvasWrap = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  background: #0a0a0a;

  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    background: #0a0a0a;
  }
`;

const Content = styled.div`
  position: relative;
  z-index: 1;
  max-width: 1464px;
  margin: 0 auto;
  padding: 0 32px;
  display: flex;
  flex-direction: column;
  gap: 96px;

  @media (max-width: 820px) {
    padding: 0 24px;
    gap: 64px;
  }

  @media (max-width: 520px) {
    padding: 0 16px;
    gap: 48px;
  }
`;

const Intro = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 64px;

  @media (max-width: 820px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
`;

const Heading = styled.h2`
  font-family: 'Inter', ${({ theme }) => theme.fonts.heading};
  font-size: clamp(2.15rem, 4.2vw, 3.1rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.05;
  color: #ffffff;
  max-width: 460px;
  margin: 0;
`;

const Description = styled.p`
  font-family: 'Inter', ${({ theme }) => theme.fonts.body};
  font-size: 1rem;
  line-height: 1.62;
  color: rgba(241, 245, 249, 0.72);
  max-width: 400px;
  margin: 0;
`;

const OfficesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(50px, 1fr));
  gap: 24px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
    gap: 32px;
  }
`;

const OfficeBtn = styled.button`
  text-align: left;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 10px;
  opacity: ${({ $active }) => ($active ? 1 : 0.42)};
  transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1);

  &:hover {
    opacity: 1;
  }
`;

const CityRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
`;

const CityName = styled.span`
  font-family: 'Inter', ${({ theme }) => theme.fonts.heading};
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: #ffffff;
`;

const CityTime = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.78rem;
  color: ${({ $active }) => ($active ? '#ff8a3d' : 'rgba(203, 213, 225, 0.68)')};
  transition: color 0.35s ease;
`;

const Detail = styled.p`
  font-size: 0.92rem;
  line-height: 1.55;
  color: rgba(226, 232, 240, 0.78);
  max-width: 310px;
  margin: 0;
`;

const HorizonSpace = styled.div`
  height: 240px;
  width: 100%;
  pointer-events: none;

  @media (max-width: 820px) {
    height: 168px;
  }
  @media (max-width: 520px) {
    height: 144px;
  }
`;

const ITEMS = [
  {
    city: 'Discover',
    time: 'STEP 01 · PLAN',
    detail: 'Understanding goals, architecture, and user flows before writing the first line of code.',
  },
  {
    city: 'Build',
    time: 'STEP 02 · DEVELOP',
    detail: 'Engineering responsive React, Next.js, Python & Supabase platforms enhanced with AI automation.',
  },
  {
    city: 'Launch',
    time: 'STEP 03 · DEPLOY',
    detail: 'Shipping fast on Cloudflare with SEO, Turnstile security, and crisp polish across every device.',
  },
];

export default function FollowTheSunSection() {
  const [active, setActive] = useState(1);
  const [hovering, setHovering] = useState(false);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const activeRef = useRef(active);
  const cursorTargetRef = useRef(null); // normalized sunX offset when hovering
  activeRef.current = active;

  // Auto-cycle smoothly ONLY when user is NOT hovering inside the section
  useEffect(() => {
    if (hovering) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % 3);
    }, 4200);
    return () => clearInterval(id);
  }, [hovering]);

  const handleSectionPointerMove = (e) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const aspect = rect.width / Math.max(rect.height, 1);
    cursorTargetRef.current = (relX - 0.5) * aspect;
    setHovering(true);

    // Highlight the nearest column naturally on hover
    const idx = relX < 0.34 ? 0 : relX < 0.67 ? 1 : 2;
    if (idx !== activeRef.current) setActive(idx);
  };

  const handleSectionPointerLeave = () => {
    cursorTargetRef.current = null;
    setHovering(false);
  };

  const handleItemEnter = (i) => {
    setHovering(true);
    setActive(i);
    cursorTargetRef.current = null; // snap directly under hovered column center
  };

  // Exact DawnHorizon WebGL Shader Engine
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true });
    if (!gl || gl.isContextLost()) return;

    gl.clearColor(0.039, 0.039, 0.039, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram();
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    for (const n of ['uRes', 'uTime', 'uApex', 'uR', 'uSunX', 'uRise', 'uStars', 'uGlow', 'uBg', 'uWarm', 'uCool']) {
      U[n] = gl.getUniformLocation(prog, n);
    }

    let W = 0, H = 0, dpr = 1, sunX = 0, sunInit = false, time = 0, rise = 0, riseStart = -1;
    let raf = 0, last = 0, visible = true, destroyed = false;

    const getTargetX = () => {
      if (cursorTargetRef.current !== null) return cursorTargetRef.current;
      const cols = W < 720 ? 1 : 3;
      const n = 3;
      if (cols < 2 || W < 2) {
        const pos = 0.24 + (0.52 * activeRef.current) / (n - 1);
        return (pos - 0.5) * (W / Math.max(H, 1));
      }
      const pad = W < 820 ? 24 : 32;
      const inner = Math.min(W - 2 * pad, 1400);
      const left = (W - inner) / 2;
      const colW = (inner - 24 * (n - 1)) / n;
      const pos = (left + colW * (activeRef.current + 0.5) + 24 * activeRef.current) / W;
      return (pos - 0.5) * (W / Math.max(H, 1));
    };

    const resize = () => {
      const w = Math.round(wrap.clientWidth);
      const h = Math.round(wrap.clientHeight);
      if (w < 2 || h < 2) return false;
      const r = Math.min(window.devicePixelRatio || 1, 1.5);
      if (w === W && h === H && r === dpr) return true;
      W = w; H = h; dpr = r;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      return true;
    };

    const draw = () => {
      if (!W) return;
      const aspect = W / Math.max(H, 1);
      const R = 3.4 * clamp(aspect / 1.6, 0.42, 1.8);
      const spacer = clamp(0.2 * W, 144, 256);
      const fromBottom = spacer - Math.min(32, 0.04 * H);
      const apex = -0.5 + fromBottom / H;

      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, time);
      gl.uniform1f(U.uApex, apex);
      gl.uniform1f(U.uR, R);
      gl.uniform1f(U.uSunX, sunX);
      gl.uniform1f(U.uRise, rise);
      gl.uniform1f(U.uStars, 0.65);
      gl.uniform1f(U.uGlow, 1.0);
      gl.uniform3f(U.uBg, 0.039, 0.039, 0.039);
      gl.uniform3f(U.uWarm, 1.0, 0.541, 0.239);
      gl.uniform3f(U.uCool, 0.239, 0.482, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now) => {
      raf = 0;
      if (destroyed || !visible || document.hidden) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      if (!W && !resize()) { raf = requestAnimationFrame(loop); return; }
      if (!sunInit) { sunX = getTargetX(); sunInit = true; }
      time += 0.5 * dt;
      if (riseStart < 0) riseStart = now;
      const a = clamp((now - riseStart) / 2400, 0, 1);
      rise = a * a * (3 - 2 * a);
      sunX += (getTargetX() - sunX) * (1 - Math.exp(-dt / 0.16));
      draw();
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(() => { if (resize()) draw(); });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = 0;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }, { rootMargin: '120px' });
    io.observe(wrap);

    resize();
    if (W && H) {
      sunX = getTargetX();
      sunInit = true;
      rise = 1;
      draw();
      rise = 0;
    }
    raf = requestAnimationFrame(loop);

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      if (!gl.isContextLost()) {
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    };
  }, []);

  return (
    <Section
      aria-label="How Uday Builds"
      onPointerMove={handleSectionPointerMove}
      onPointerLeave={handleSectionPointerLeave}
    >
      <CanvasWrap ref={wrapRef} aria-hidden="true">
        <canvas ref={canvasRef} />
      </CanvasWrap>

      <Content>
        <Intro>
          <Heading>Ideas that follow the sun.</Heading>
          <Description>
            From first concept to global Cloudflare deployment, every project moves through one calm, structured rhythm so nothing slows down.
          </Description>
        </Intro>

        <OfficesGrid>
          {ITEMS.map((item, i) => (
            <OfficeBtn
              key={item.city}
              type="button"
              $active={active === i}
              onMouseEnter={() => handleItemEnter(i)}
              onFocus={() => handleItemEnter(i)}
              onClick={() => handleItemEnter(i)}
            >
              <CityRow>
                <CityName>{item.city}</CityName>
                <CityTime $active={active === i}>{item.time}</CityTime>
              </CityRow>
              <Detail>{item.detail}</Detail>
            </OfficeBtn>
          ))}
        </OfficesGrid>
      </Content>

      <HorizonSpace />
    </Section>
  );
}
