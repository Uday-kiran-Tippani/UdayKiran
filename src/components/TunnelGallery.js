'use client';
import { useEffect, useRef } from 'react';

const TWO_PI = Math.PI * 2;
const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
const seeded = (i, salt) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const mat4 = () => new Float32Array(16);
const perspective = (out, fovDeg, aspect, near, far) => {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  out[0] = f / aspect; out[1] = 0; out[2] = 0; out[3] = 0;
  out[4] = 0; out[5] = f; out[6] = 0; out[7] = 0;
  out[8] = 0; out[9] = 0; out[10] = (far + near) / (near - far); out[11] = -1;
  out[12] = 0; out[13] = 0; out[14] = (2 * far * near) / (near - far); out[15] = 0;
  return out;
};
const multiply = (out, a, b) => {
  for (let c = 0; c < 4; c++) {
    const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
    out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
    out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
    out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
};

const VERT = `
  attribute vec2 aPos;
  attribute vec2 aUv;
  uniform mat4 uMVP;
  varying vec2 vUv;
  void main() {
    vUv = aUv;
    gl_Position = uMVP * vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform vec2 uRepeat;
  uniform vec2 uOffset;
  uniform float uOpacity;
  uniform float uRadius;
  uniform float uAspect;
  uniform float uHasMap;

  float roundedMask(vec2 uv, float r, float aspect) {
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec2 halfSize = vec2(aspect, 1.0) * 0.5;
    vec2 c = p - halfSize;
    vec2 q = abs(c) - (halfSize - vec2(r));
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    return 1.0 - smoothstep(-0.004, 0.004, d);
  }

  void main() {
    vec2 uv = vUv * uRepeat + uOffset;
    vec4 sampled = texture2D(uMap, uv);
    vec4 tex = mix(vec4(0.12, 0.14, 0.22, 1.0), sampled, uHasMap);
    float mask = roundedMask(vUv, uRadius, uAspect);
    float a = tex.a * uOpacity * mask;
    if (a <= 0.001) discard;
    gl_FragColor = vec4(tex.rgb, a);
  }
`;

export default function TunnelGallery({
  items = [],
  background = 'transparent',
  objectWidth = 3.2,
  objectHeight = 1.95,
  objectFit = 'cover',
  radius = 0.12,
  facing = 'funnel',
  funnelAmount = 0.45,
  particleCount = 44,
  hollowCenter = 1.48,
  spread = 2.3,
  verticalSquash = 0.78,
  scrollCapture = false,
  scrollSpeed = 1,
  dragToMove = true,
  depthRange = 62,
  spiralMotion = false,
  spiralTurns = 2,
  spiralRadius = 1.6,
  autoMotion = true,
  autoSpeed = 0.85,
  autoDirection = 'forward',
  mouseInteraction = true,
  mouseSensitivity = 1.15,
  maxOpacity = 0.88,
  linkTarget = 'new',
  style,
}) {
  const mountRef = useRef(null);
  const live = useRef({});
  live.current = {
    objectFit, scrollCapture, scrollSpeed, dragToMove, depthRange,
    mouseInteraction, mouseSensitivity, spiralMotion, spiralTurns,
    spiralRadius, autoMotion, autoSpeed, autoDirection, facing,
    funnelAmount, hollowCenter, linkTarget, maxOpacity,
  };

  const list = items.filter((it) => it && it.url);
  const signature = list.map((it) => `${it.url}|${it.link || ''}`).join('||');

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || list.length === 0) return;

    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      depth: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;
    mount.appendChild(canvas);

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const program = gl.createProgram();
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      if (canvas.parentNode === mount) mount.removeChild(canvas);
      return;
    }
    gl.useProgram(program);

    const aPos = gl.getAttribLocation(program, 'aPos');
    const aUv = gl.getAttribLocation(program, 'aUv');
    const uMVP = gl.getUniformLocation(program, 'uMVP');
    const uMap = gl.getUniformLocation(program, 'uMap');
    const uRepeat = gl.getUniformLocation(program, 'uRepeat');
    const uOffset = gl.getUniformLocation(program, 'uOffset');
    const uOpacity = gl.getUniformLocation(program, 'uOpacity');
    const uRadius = gl.getUniformLocation(program, 'uRadius');
    const uAspect = gl.getUniformLocation(program, 'uAspect');
    const uHasMap = gl.getUniformLocation(program, 'uHasMap');

    const quad = new Float32Array([-0.5, -0.5, 0, 0, 0.5, -0.5, 1, 0, -0.5, 0.5, 0, 1, 0.5, 0.5, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.uniform1i(uMap, 0);
    gl.activeTexture(gl.TEXTURE0);

    const blankTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, blankTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([30, 36, 56, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const makeTexture = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    const planeAspect = objectWidth / objectHeight;
    gl.uniform1f(uRadius, clamp(radius / Math.min(objectWidth, objectHeight), 0, 0.5));
    gl.uniform1f(uAspect, planeAspect);

    const texCache = new Map();
    let disposed = false;

    const applyFit = (m, tw, th) => {
      if (!tw || !th) return;
      const texAspect = tw / th;
      if (live.current.objectFit === 'cover') {
        let rx = 1, ry = 1;
        if (texAspect > planeAspect) rx = planeAspect / texAspect;
        else ry = texAspect / planeAspect;
        m.repeatX = rx; m.repeatY = ry;
        m.offsetX = (1 - rx) / 2; m.offsetY = (1 - ry) / 2;
        m.scaleX = 1; m.scaleY = 1;
      } else {
        m.repeatX = 1; m.repeatY = 1;
        m.offsetX = 0; m.offsetY = 0;
        if (texAspect > planeAspect) { m.scaleX = 1; m.scaleY = planeAspect / texAspect; }
        else { m.scaleX = texAspect / planeAspect; m.scaleY = 1; }
      }
    };

    const loadTex = (m) => {
      const src = m.imageSrc;
      const cached = texCache.get(src);
      if (cached) { m.tex = cached.tex; m.hasMap = 1; applyFit(m, cached.w, cached.h); return; }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        const tex = makeTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        const entry = { tex, w: img.naturalWidth, h: img.naturalHeight };
        texCache.set(src, entry);
        meshes.forEach((mm) => {
          if (mm.imageSrc === src) {
            mm.tex = tex; mm.hasMap = 1; applyFit(mm, entry.w, entry.h);
          }
        });
      };
      img.src = src;
    };

    const count = Math.max(1, Math.round(particleCount));
    const ringInner = objectWidth * hollowCenter;
    const ringOuter = ringInner + objectWidth * spread;
    const meshes = [];
    const GOLDEN_ANGLE = 2.399963229728653;

    for (let i = 0; i < count; i++) {
      const source = list[i % list.length];
      // Even orbital distribution around the full 360° tunnel — zero empty left/right holes
      const angle = (i * GOLDEN_ANGLE) % TWO_PI;
      const radialT = (i % 4) / 3;
      const rr = ringInner + (0.18 + 0.82 * radialT) * (ringOuter - ringInner);
      const baseX = Math.cos(angle) * rr;
      const baseY = Math.sin(angle) * rr * verticalSquash;
      meshes.push({
        index: i,
        x: baseX, y: baseY,
        z: -depthRange * ((i + 0.5) / count),
        scaleX: 1, scaleY: 1,
        repeatX: 1, repeatY: 1,
        offsetX: 0, offsetY: 0,
        opacity: 0, hasMap: 0, tex: null,
        ax: [1, 0, 0], ay: [0, 1, 0], az: [0, 0, 1],
        model: mat4(), mvp: mat4(),
        imageSrc: source.url,
        link: source.link || '',
        baseX, baseY,
        spiralAngle: angle,
        spiralJitter: seeded(i, 4),
      });
    }

    const seenSrc = new Set();
    meshes.forEach((m) => {
      if (!seenSrc.has(m.imageSrc)) {
        seenSrc.add(m.imageSrc);
        loadTex(m);
      }
    });
    const order = meshes.slice();

    let targetScroll = 0, currentScroll = 0, prevScroll = 0;
    let pointerX = 0, pointerY = 0, smoothX = 0, smoothY = 0;
    let visible = true, tabActive = true;

    const onPointerMove = (e) => {
      const rect = mount.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onPointerLeave = () => { pointerX = 0; pointerY = 0; };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    mount.addEventListener('pointerleave', onPointerLeave);

    const projection = mat4(), view = mat4(), viewProj = mat4();
    let aspect = 1;
    const FOV = 55;
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = w / h;
      perspective(projection, FOV, aspect, 0.1, live.current.depthRange + 60);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(mount);
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.01 })
      : null;
    io?.observe(mount);
    const onVis = () => { tabActive = document.visibilityState !== 'hidden'; };
    document.addEventListener('visibilitychange', onVis);

    const NEAR_CUT = 4;
    const reduced = prefersReducedMotion();
    let raf = 0, last = performance.now();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min((now - last) / 16.667, 3);
      last = now;
      if (!visible || !tabActive || gl.isContextLost?.()) return;

      if (live.current.autoMotion && !reduced) {
        const dir = live.current.autoDirection === 'backward' ? -1 : 1;
        targetScroll += live.current.autoSpeed * dir * 0.065 * dt;
      }

      currentScroll += (targetScroll - currentScroll) * 0.08 * dt;
      const delta = currentScroll - prevScroll;
      prevScroll = currentScroll;

        const range = live.current.depthRange;
        const frontFacing = live.current.facing === 'front';
        const rad = (1 - clamp(live.current.funnelAmount, 0, 1)) * Math.PI * 0.5;
        const ca = Math.cos(rad), sa = Math.sin(rad);

        for (let i = 0; i < meshes.length; i++) {
          const m = meshes[i];
          m.z += delta;
          if (m.z > NEAR_CUT) m.z -= range + NEAR_CUT;
          else if (m.z < -range) m.z += range + NEAR_CUT;

          // Subtle orbital rotation when spiralMotion is enabled
          if (live.current.spiralMotion) {
            const twist = m.spiralAngle + (m.z / range) * live.current.spiralTurns * TWO_PI;
            const r = Math.hypot(m.baseX, m.baseY / verticalSquash);
            m.x = Math.cos(twist) * r;
            m.y = Math.sin(twist) * r * verticalSquash;
          } else {
            m.x = m.baseX;
            m.y = m.baseY;
          }

          let zx = 0, zy = 0, zz = 1;
          if (!frontFacing) {
            const dx = -m.x, dy = -m.y;
            const len = Math.hypot(dx, dy);
            if (len > 1e-4) {
              zx = (dx / len) * ca;
              zy = (dy / len) * ca;
              zz = sa;
              const zl = Math.hypot(zx, zy, zz) || 1;
              zx /= zl; zy /= zl; zz /= zl;
            }
          }
        if (zx === 0 && zz === 0) zx = 1e-4;
        let xx = zz, xy = 0, xz = -zx;
        const xl = Math.hypot(xx, xy, xz) || 1;
        xx /= xl; xy /= xl; xz /= xl;
        const yx = zy * xz - zz * xy;
        const yy = zz * xx - zx * xz;
        const yz = zx * xy - zy * xx;

        const sx = objectWidth * m.scaleX;
        const sy = objectHeight * m.scaleY;
        const mm = m.model;
        mm[0] = xx * sx; mm[1] = xy * sx; mm[2] = xz * sx; mm[3] = 0;
        mm[4] = yx * sy; mm[5] = yy * sy; mm[6] = yz * sy; mm[7] = 0;
        mm[8] = zx;      mm[9] = zy;      mm[10] = zz;     mm[11] = 0;
        mm[12] = m.x;    mm[13] = m.y;    mm[14] = m.z;    mm[15] = 1;

        const fadeIn = clamp((m.z + range) / (range * 0.35), 0, 1);
        const fadeOut = clamp((NEAR_CUT - m.z) / 7, 0, 1);
        m.opacity = fadeIn * fadeOut * live.current.maxOpacity;
      }

      const s = live.current.mouseSensitivity;
      smoothX += (pointerX * s - smoothX) * 0.05 * dt;
      smoothY += (pointerY * s - smoothY) * 0.05 * dt;
      const groupX = -smoothX * 0.9;
      const groupY = -smoothY * 0.6;
      const camRotY = smoothX * 0.025;
      const camRotX = smoothY * 0.02;

      const a = Math.cos(camRotX), b = Math.sin(camRotX);
      const c = Math.cos(camRotY), d = Math.sin(camRotY);
      const r00 = c, r01 = b * d, r02 = -a * d;
      const r10 = 0, r11 = a,     r12 = b;
      const r20 = d, r21 = -b * c, r22 = a * c;

      view[0] = r00; view[1] = r10; view[2] = r20; view[3] = 0;
      view[4] = r01; view[5] = r11; view[6] = r21; view[7] = 0;
      view[8] = r02; view[9] = r12; view[10] = r22; view[11] = 0;
      view[12] = 0;  view[13] = 0;  view[14] = 0;  view[15] = 1;

      perspective(projection, FOV, aspect, 0.1, range + 60);
      multiply(viewProj, projection, view);

      for (let i = 0; i < meshes.length; i++) {
        const m = meshes[i];
        m.model[12] = m.x + groupX;
        m.model[13] = m.y + groupY;
        multiply(m.mvp, viewProj, m.model);
      }

      order.sort((p, q) => p.z - q.z);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let i = 0; i < order.length; i++) {
        const m = order[i];
        if (m.opacity <= 0.001) continue;
        gl.bindTexture(gl.TEXTURE_2D, m.tex || blankTex);
        gl.uniformMatrix4fv(uMVP, false, m.mvp);
        gl.uniform2f(uRepeat, m.repeatX, m.repeatY);
        gl.uniform2f(uOffset, m.offsetX, m.offsetY);
        gl.uniform1f(uOpacity, m.opacity);
        gl.uniform1f(uHasMap, m.tex ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };

    resize();
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVis);
      ro?.disconnect();
      io?.disconnect();
      texCache.forEach((p) => gl.deleteTexture(p.tex));
      gl.deleteTexture(blankTex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (canvas.parentNode === mount) mount.removeChild(canvas);
    };
  }, [signature, objectWidth, objectHeight, particleCount, spread, hollowCenter, verticalSquash, depthRange, radius]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        background,
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
}
