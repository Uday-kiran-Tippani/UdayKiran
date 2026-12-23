'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';

const RevealSection = styled.section`
  position: relative;
  height: 220vh;
  overflow: clip;
  background: ${({ theme }) => theme.colors.bg};
  z-index: 2;
`;

const StickyWrap = styled.div`
  position: sticky;
  top: 50vh;
  transform: translateY(-50%);
  padding: 0 6vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const Eyebrow = styled.span`
  display: inline-block;
  margin-bottom: 1.5rem;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.74rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accent};
  background: ${({ theme }) => theme.colors.accent}14;
  border: 1px solid ${({ theme }) => theme.colors.accent}33;
`;

const TextBox = styled.div`
  position: relative;
  max-width: 980px;
  width: 100%;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(1.7rem, 3.8vw, 3.2rem);
  font-weight: 700;
  line-height: 1.28;
  letter-spacing: -0.025em;
  word-spacing: 0.08em;
`;

const GhostLayer = styled.div`
  position: absolute;
  inset: 0;
  color: ${({ theme }) => theme.colors.text};
  opacity: ${({ theme }) => (theme.name === 'dark' ? 0.16 : 0.18)};
  pointer-events: none;
  user-select: none;
`;

const ActiveLayer = styled.div`
  position: relative;
  color: ${({ theme }) => theme.colors.text};
`;

const WordSpan = styled.span`
  transition: opacity 0.12s linear;
  color: ${({ $accent, theme }) => ($accent ? theme.colors.accent : 'inherit')};
`;

const DEFAULT_STATEMENT =
  "I'm Uday Kiran Tippani — an MCA graduate and software developer crafting responsive web platforms, cloud-backed systems, and AI-assisted workflows that turn ambitious ideas into fast, real-world products.";

const HIGHLIGHT_WORDS = new Set(['Uday', 'Kiran', 'Tippani', 'web', 'platforms,', 'cloud-backed', 'AI-assisted', 'real-world']);

export default function TextScrollReveal({ text = DEFAULT_STATEMENT }) {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  const words = useMemo(() => text.trim().split(/\s+/), [text]);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = (-rect.top) / total;
      const clamped = Math.max(0, Math.min(1, raw * 1.15));
      setProgress(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <RevealSection ref={sectionRef} aria-label="About Me Statement">
      <StickyWrap>
        <Eyebrow>About Me</Eyebrow>
        <TextBox>
          <GhostLayer aria-hidden="true">{text}</GhostLayer>
          <ActiveLayer>
            {words.map((word, i) => {
              const start = i / words.length;
              const end = start + 1 / words.length;
              const op = Math.max(0, Math.min(1, (progress - start) / (end - start)));
              const isHighlight = HIGHLIGHT_WORDS.has(word);
              return (
                <span key={i}>
                  <WordSpan $accent={isHighlight} style={{ opacity: op }}>
                    {word}
                  </WordSpan>
                  {i < words.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </ActiveLayer>
        </TextBox>
      </StickyWrap>
    </RevealSection>
  );
}
