'use client';
import { useRef, useEffect } from 'react';
import styled from 'styled-components';

const SectionContainer = styled.section`
  padding: ${({ theme }) => theme.spacing.section} 0;
  overflow: clip;
`;

const Container = styled.div`
  max-width: min(1320px, 92vw);
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing.xl};

  @media (min-width: 2200px) {
    max-width: min(1680px, 82vw);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 0 ${({ theme }) => theme.spacing.md};
  }
`;

const RevealBase = styled.div`
  opacity: 0;
  filter: blur(10px);
  transform: translateY(28px);
  transition:
    opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${({ $delay }) => $delay || '0s'},
    filter 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${({ $delay }) => $delay || '0s'},
    transform 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${({ $delay }) => $delay || '0s'};
  will-change: opacity, filter, transform;

  .visible & {
    opacity: 1;
    filter: blur(0px);
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    filter: none;
    transform: none;
  }
`;

const SectionLabel = styled.span`
  display: inline-block;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.accent};
  text-transform: uppercase;
  letter-spacing: 3px;
  margin-bottom: ${({ theme }) => theme.spacing.md};
  position: relative;
  padding-left: 2rem;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    width: 1.2rem;
    height: 2px;
    background: ${({ theme }) => theme.colors.accent};
    transform: translateY(-50%);
  }
`;

const SectionTitle = styled.h2`
  font-size: clamp(2rem, 4vw, 3.25rem);
  margin-bottom: ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.gradientText};
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const SectionDescription = styled.p`
  font-size: clamp(0.98rem, 1.35vw, 1.18rem);
  color: ${({ theme }) => theme.colors.textSecondary};
  max-width: 680px;
  margin-bottom: ${({ theme }) => theme.spacing['3xl']};
`;

export default function SectionWrapper({ children, id, label, title, description, fullWidth = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      },
      { threshold: 0.08 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <SectionContainer ref={ref} id={id}>
      <Container>
        {label && (
          <RevealBase $delay="0s">
            <SectionLabel>{label}</SectionLabel>
          </RevealBase>
        )}
        {title && (
          <RevealBase $delay="0.08s">
            <SectionTitle>{title}</SectionTitle>
          </RevealBase>
        )}
        {description && (
          <RevealBase $delay="0.16s">
            <SectionDescription>{description}</SectionDescription>
          </RevealBase>
        )}
        {!fullWidth && <RevealBase $delay="0.22s">{children}</RevealBase>}
      </Container>
      {fullWidth && <RevealBase $delay="0.22s">{children}</RevealBase>}
    </SectionContainer>
  );
}
