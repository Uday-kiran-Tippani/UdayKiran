'use client';

import { useLayoutEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';

const PATTERNS = {
  arrow: { 3: { cells: [1, 2, 3, 0, 1, 2, 1, 2, 3], loop: 7.2, scale: 1 } },
  dots: { 3: { cells: [0, 1, 2, 0, 1, 2, 0, 1, 2], loop: 3, scale: 2.4 } },
  ripple: { 3: { cells: [2, 1, 2, 1, 0, 1, 2, 1, 2], loop: 4.8, scale: 1.5 } },
  spiral: { 3: { cells: [0, 1, 2, 7, 8, 3, 6, 5, 4], loop: 9, scale: 1.2 } },
  orbit: {
    3: { cells: [0, 1, 2, 7, null, 3, 6, 5, 4], loop: 8, scale: 1.2 },
    4: { cells: [0, 1, 2, 3, 11, null, null, 4, 10, null, null, 5, 9, 8, 7, 6], loop: 6, scale: 1.2 },
  },
  snake: {
    3: { cells: [0, 1, 2, 5, 4, 3, 6, 7, 8], loop: 9, scale: 1 },
    4: { cells: [0, 1, 2, 3, 7, 6, 5, 4, 8, 9, 10, 11, 15, 14, 13, 12], loop: 16, scale: 1 },
  },
  sweep: { 4: { cells: [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 5, 3, 4, 5, 6], loop: 5, scale: 1 } },
  spin: { 4: { cells: [0, 0, 1, 1, 0, 0, 1, 1, 3, 3, 2, 2, 3, 3, 2, 2], loop: 4, scale: 1.6 } },
  rain: { 4: { cells: [0, 2, 1, 3, 1, 3, 2, 4, 2, 4, 3, 5, 3, 5, 4, 6], loop: 4, scale: 1.2 } },
  pulse: { 4: { cells: [2, 1, 1, 2, 1, 0, 0, 1, 1, 0, 0, 1, 2, 1, 1, 2], loop: 2.4, scale: 2.5 } },
};

const DEFAULT_PATTERN = { 3: 'orbit', 4: 'sweep' };
const MARKS = {
  3: { done: [2, 3, 5, 7], error: [0, 2, 4, 6, 8] },
  4: { done: [7, 8, 10, 13], error: [0, 3, 5, 6, 9, 10, 12, 15] },
};

const resolvePattern = (pattern, grid) => {
  if (typeof pattern === 'string') {
    const named = PATTERNS[pattern];
    return (named && named[grid]) || PATTERNS[DEFAULT_PATTERN[grid]][grid];
  }
  const cells = Array.from({ length: grid * grid }, (_, i) => pattern.cells[i] ?? null);
  const max = Math.max(0, ...cells.filter((v) => v != null));
  return { cells, loop: pattern.loop ?? max + 4.2, scale: pattern.scale ?? 1 };
};

const fmt = (ds) =>
  ds < 600 ? `${(ds / 10).toFixed(1)}s` : `${Math.floor(ds / 600)}m ${((ds % 600) / 10).toFixed(1)}s`;

const latticePulse = keyframes`
  0%, 100% {
    opacity: var(--ll-idle, 0.18);
    transform: scale(0.78);
  }
  18%, 42% {
    opacity: 1;
    transform: scale(1);
  }
  62% {
    opacity: var(--ll-idle, 0.18);
    transform: scale(0.78);
  }
`;

const Root = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${({ $fontSize }) => `${$fontSize * 0.68}px`};
  font-family: inherit;
  font-size: ${({ $fontSize }) => `${$fontSize}px`};
  line-height: 1;
  color: ${({ $color }) => $color};
`;

const Grid = styled.span`
  display: grid;
  grid-template-columns: ${({ $n, $cell }) => `repeat(${$n}, ${$cell}px)`};
  gap: ${({ $gap }) => `${$gap}px`};
  flex: none;
`;

const Cell = styled.span`
  width: ${({ $cell }) => `${$cell}px`};
  height: ${({ $cell }) => `${$cell}px`};
  border-radius: ${({ $shape, $cell }) =>
    $shape === 'round' ? '50%' : `${Math.max(1, Math.round($cell * 0.25))}px`};
  background: ${({ $bg }) => $bg};
  opacity: ${({ $hole, $on, $working, $idle }) =>
    $hole ? $idle * 0.45 : $working ? $idle : $on ? 1 : $idle};
  box-shadow: ${({ $glow, $glowColor, $cell, $hole, $working, $on }) =>
    $glow && !$hole && ($working || $on)
      ? `0 0 ${$cell * 1.15}px ${$cell * 0.12}px ${$glowColor}`
      : 'none'};
  animation: ${({ $working, $hole, $cycle }) =>
      $working && !$hole ? latticePulse : 'none'}
    ${({ $cycle }) => `${$cycle}ms`} cubic-bezier(0.4, 0, 0.3, 1) infinite;
  animation-delay: ${({ $delay }) => `${$delay}ms`};
  transition: opacity 200ms ease, background-color 200ms ease;
`;

const LabelText = styled.span`
  font-weight: 500;
  letter-spacing: -0.015em;
  white-space: nowrap;
`;

const TimerPill = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: ${({ $fontSize }) => `${Math.round($fontSize * 0.84)}px`};
  font-variant-numeric: tabular-nums;
  opacity: 0.82;
  white-space: nowrap;
  padding: 0.32em 0.54em;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
`;

const ScreenReaderOnly = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;

export default function LatticeLoader({
  label = 'Thinking',
  doneLabel = 'Done in',
  errorLabel = 'Failed after',
  status = 'working',
  pattern = 'orbit',
  grid = 3,
  shape = 'round',
  color = '#f8fafc',
  doneColor = '#22c55e',
  errorColor = '#ef4444',
  cellSize = 6,
  gap = 2.5,
  fontSize = 14,
  step = 90,
  idleOpacity = 0.2,
  glow = true,
  glowColor = '',
  showTimer = true,
  elapsed,
  className = '',
  style,
}) {
  const n = grid === 4 ? 4 : 3;
  const pat = resolvePattern(pattern, n);
  const marks = MARKS[n];
  const d = step * pat.scale;
  const cycle = Math.round(pat.loop * d);

  const timerRef = useRef(null);
  const dsRef = useRef(0);

  const paint = (ds) => {
    dsRef.current = ds;
    if (timerRef.current) timerRef.current.textContent = fmt(ds);
  };

  useLayoutEffect(() => {
    if (elapsed != null) {
      paint(Math.round(elapsed * 10));
      return undefined;
    }
    if (status !== 'working') return undefined;
    const startedAt = performance.now();
    paint(0);
    const id = setInterval(() => paint(Math.floor((performance.now() - startedAt) / 100)), 100);
    return () => clearInterval(id);
  }, [status, elapsed]);

  const isWorking = status === 'working';
  const markColor = status === 'error' ? errorColor : doneColor;
  const activeText = isWorking ? label : status === 'done' ? doneLabel : errorLabel;
  const activeGlow = glowColor || (isWorking ? color : markColor);

  return (
    <Root
      role="status"
      className={className}
      $fontSize={fontSize}
      $color={color}
      style={{ '--ll-idle': idleOpacity, ...style }}
    >
      <Grid $n={n} $cell={cellSize} $gap={gap} aria-hidden="true">
        {pat.cells.map((unit, i) => {
          const isHole = unit == null;
          const isOn = !isWorking && marks[status]?.includes(i);
          const bg = !isWorking && isOn ? markColor : color;
          const delay = isHole ? 0 : Math.round(unit * d) - cycle * 2;
          return (
            <Cell
              key={i}
              $cell={cellSize}
              $shape={shape}
              $bg={bg}
              $hole={isHole}
              $on={isOn}
              $working={isWorking}
              $idle={idleOpacity}
              $glow={glow}
              $glowColor={activeGlow}
              $cycle={cycle}
              $delay={delay}
            />
          );
        })}
      </Grid>

      <LabelText aria-hidden="true">{activeText}</LabelText>

      {showTimer ? (
        <TimerPill ref={timerRef} $fontSize={fontSize} aria-hidden="true">
          0.0s
        </TimerPill>
      ) : null}

      <ScreenReaderOnly>{isWorking ? `${label}, in progress` : activeText}</ScreenReaderOnly>
    </Root>
  );
}
