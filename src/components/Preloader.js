'use client';
import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';

const fadeOut = keyframes`
  to { opacity: 0; visibility: hidden; }
`;

const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 24px rgba(52, 211, 153, 0.25); transform: scale(1); }
  50% { box-shadow: 0 0 48px rgba(56, 189, 248, 0.45); transform: scale(1.04); }
`;

const fillBar = keyframes`
  from { width: 0%; }
  to { width: 100%; }
`;

const Wrapper = styled.div`
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  background: ${({ theme }) => theme.colors.bg};
  animation: ${({ $fadeOut }) => ($fadeOut ? fadeOut : 'none')} 0.55s ease forwards;
  pointer-events: ${({ $gone }) => ($gone ? 'none' : 'all')};
`;

const Monogram = styled.div`
  width: 84px;
  height: 84px;
  border-radius: 22px;
  border: 2px solid rgba(52, 211, 153, 0.5);
  background: linear-gradient(135deg, rgba(52, 211, 153, 0.14) 0%, rgba(56, 189, 248, 0.14) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -1px;
  background-clip: padding-box;
  color: ${({ theme }) => theme.colors.accent};
  animation: ${pulseGlow} 1.6s ease-in-out infinite;
`;

const Name = styled.div`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const BarTrack = styled.div`
  width: 180px;
  height: 3px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.border};
  overflow: hidden;
`;

const BarFill = styled.div`
  height: 100%;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.gradient};
  animation: ${fillBar} 1.05s cubic-bezier(0.22, 1, 0.36, 1) forwards;
`;

export default function Preloader() {
    const [fade, setFade] = useState(false);
    const [gone, setGone] = useState(false);

    useEffect(() => {
        const t1 = setTimeout(() => setFade(true), 1100);
        const t2 = setTimeout(() => setGone(true), 1700);
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, []);

    if (gone) return null;

    return (
        <Wrapper $fadeOut={fade} $gone={gone} aria-hidden="true">
            <Monogram>UK</Monogram>
            <Name>Uday Kiran Tippani</Name>
            <BarTrack>
                <BarFill />
            </BarTrack>
        </Wrapper>
    );
}
