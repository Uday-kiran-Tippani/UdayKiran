'use client';
import styled, { keyframes } from 'styled-components';
import { FiArrowDown, FiLinkedin, FiGithub, FiGlobe, FiMail, FiArrowUpRight } from 'react-icons/fi';
import TunnelGallery from '@/components/TunnelGallery';
import LiquidMetalButton from '@/components/LiquidMetalButton';
import { projects } from '@/data/projects';

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
`;

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% { transform: translateY(0) translateX(-50%); }
  40% { transform: translateY(-6px) translateX(-50%); }
  60% { transform: translateY(-3px) translateX(-50%); }
`;

const HeroSection = styled.section`
  position: relative;
  min-height: 100vh;
  height: 100vh;
  min-height: 620px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  padding: 5.25rem 1.5rem 2.25rem;
  background: ${({ theme }) => theme.colors.bg};
  z-index: 10;
`;

/* Very light radial atmosphere so inward-facing orbiting cards shine vividly on both sides */
const TunnelVignette = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: ${({ theme }) =>
    theme.name === 'dark'
      ? `radial-gradient(circle at 50% 52%, rgba(10, 10, 26, 0.14) 0%, rgba(10, 10, 26, 0.22) 60%, rgba(10, 10, 26, 0.58) 100%)`
      : `radial-gradient(circle at 50% 52%, rgba(250, 250, 250, 0.12) 0%, rgba(250, 250, 250, 0.24) 60%, rgba(250, 250, 250, 0.65) 100%)`};
`;

const CenterHalo = styled.div`
  position: absolute;
  top: 54%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(72vw, 560px);
  height: min(72vw, 560px);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(52, 211, 153, 0.22) 0%,
    rgba(56, 189, 248, 0.14) 42%,
    transparent 72%
  );
  filter: blur(55px);
  pointer-events: none;
  z-index: 2;
`;

const TopCopy = styled.div`
  position: relative;
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 820px;
  padding: 0.75rem 1.5rem 0.9rem;
  border-radius: 28px;
  background: ${({ theme }) =>
    theme.name === 'dark'
      ? 'radial-gradient(ellipse at center, rgba(10, 10, 26, 0.58) 0%, transparent 78%)'
      : 'radial-gradient(ellipse at center, rgba(250, 250, 250, 0.86) 0%, rgba(250, 250, 250, 0.55) 55%, transparent 82%)'};
  animation: ${fadeUp} 0.7s ease forwards;
`;

const StatusPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.38rem 0.95rem;
  border-radius: 9999px;
  background: ${({ theme }) => (theme.name === 'dark' ? 'rgba(10, 10, 26, 0.7)' : 'rgba(255, 255, 255, 0.85)')};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(12px);
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.74rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 0.85rem;
`;

const StatusDot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10B981;
  box-shadow: 0 0 12px rgba(16, 185, 129, 0.9);
`;

const HeroTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(2.4rem, 5.4vw, 4.4rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.colors.text};
  text-shadow: ${({ theme }) => (theme.name === 'dark' ? '0 8px 32px rgba(0, 0, 0, 0.55)' : 'none')};
  margin-bottom: 0.45rem;
`;

const GradientSpan = styled.span`
  background: ${({ theme }) => theme.colors.gradient};
  background-size: 200% 200%;
  animation: ${gradientShift} 6s ease infinite;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const RoleLine = styled.p`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: clamp(0.8rem, 1.3vw, 0.95rem);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-shadow: ${({ theme }) => (theme.name === 'dark' ? '0 4px 16px rgba(0, 0, 0, 0.65)' : 'none')};
`;

/* Center transparent portrait standing boldly in front of the 3D tunnel */
const PortraitStage = styled.div`
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  height: clamp(360px, 64vh, 610px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 4;
  pointer-events: none;

  img {
    height: 100%;
    width: auto;
    object-fit: contain;
    object-position: bottom center;
    display: block;
    filter: ${({ theme }) =>
      theme.name === 'dark'
        ? 'drop-shadow(0 0 24px rgba(52, 211, 153, 0.2)) drop-shadow(0 20px 44px rgba(0, 0, 0, 0.55))'
        : 'none'};
    mask-image: linear-gradient(to bottom, #000 80%, transparent 100%);
    -webkit-mask-image: linear-gradient(to bottom, #000 80%, transparent 100%);
  }

  @media (max-width: 640px) {
    left: 0;
    right: 0;
    transform: none;
    width: 100%;
    bottom: 132px;
    height: clamp(290px, 48vh, 410px);
  }
`;

/* Floating bottom glass action dock over the base fade */
const ActionDock = styled.div`
  position: relative;
  z-index: 7;
  margin-bottom: 0.9rem;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.65rem;
  padding: 0.55rem 0.7rem;
  border-radius: 9999px;
  background: ${({ theme }) => (theme.name === 'dark' ? 'rgba(10, 10, 26, 0.78)' : 'rgba(255, 255, 255, 0.92)')};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(16px);
  box-shadow: ${({ theme }) =>
    theme.name === 'dark'
      ? '0 20px 50px rgba(0, 0, 0, 0.48)'
      : '0 14px 36px rgba(15, 23, 42, 0.12)'};
  animation: ${fadeUp} 0.9s ease forwards;

  @media (max-width: 640px) {
    width: calc(100% - 1rem);
    max-width: 356px;
    border-radius: 22px;
    padding: 0.62rem 0.72rem;
    flex-direction: column;
    gap: 0.52rem;
    margin-bottom: 1.55rem;
  }
`;

const DockCtaRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.55rem;

  @media (max-width: 640px) {
    width: 100%;
    gap: 0.5rem;
  }
`;

const DockSocialRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

const PrimaryBtn = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.75rem 1.6rem;
  border-radius: 9999px;
  background: ${({ theme }) => theme.colors.gradient};
  background-size: 200% 200%;
  animation: ${gradientShift} 5s ease infinite;
  color: #ffffff;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 28px ${({ theme }) => theme.colors.accentGlow};
  }
`;

const SecondaryBtn = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.75rem 1.5rem;
  border-radius: 9999px;
  background: ${({ theme }) => theme.colors.bgSecondary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
    transform: translateY(-2px);
  }
`;

const Divider = styled.span`
  width: 1px;
  height: 24px;
  background: ${({ theme }) => theme.colors.border};

  @media (max-width: 540px) {
    display: none;
  }
`;

const SocialIcon = styled.a`
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.bgSecondary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 1rem;
  transition: all 0.25s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.accent};
    border-color: ${({ theme }) => theme.colors.accent};
    transform: translateY(-2px);
  }
`;

const ScrollHint = styled.a`
  position: absolute;
  bottom: 0.75rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
  animation: ${bounce} 2.2s infinite;
  cursor: pointer;
  z-index: 8;

  &:hover {
    color: ${({ theme }) => theme.colors.accent};
  }
`;

export default function Hero() {
  const tunnelItems = projects.map((p) => ({
    url: p.image,
    alt: p.title,
    link: p.link,
  }));

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <HeroSection id="hero">
      {/* Full 360° Orbital 3D Tunnel Gallery — planes face INWARD lining the tunnel walls */}
      <TunnelGallery
        items={tunnelItems}
        background="transparent"
        objectWidth={3.45}
        objectHeight={2.08}
        radius={0.14}
        facing="funnel"
        funnelAmount={0.96}
        particleCount={68}
        hollowCenter={1.22}
        spread={2.45}
        verticalSquash={0.72}
        spiralMotion={true}
        spiralTurns={1.15}
        depthRange={60}
        autoMotion={true}
        autoSpeed={0.85}
        autoDirection="forward"
        mouseInteraction={true}
        mouseSensitivity={1.2}
        maxOpacity={0.96}
        style={{ zIndex: 0 }}
      />

      <TunnelVignette />
      <CenterHalo />

      {/* Top Centered Headline */}
      <TopCopy>
        <StatusPill>
          <StatusDot />
          Open for Software Developer Roles
        </StatusPill>
        <HeroTitle>
          Uday Kiran <GradientSpan>Tippani</GradientSpan>
        </HeroTitle>
        <RoleLine>Software Developer · AI &amp; Automation Enthusiast</RoleLine>
      </TopCopy>

      {/* Center Transparent Confident Portrait */}
      <PortraitStage>
        <img
          src="/images/uday-hero-cutout.png"
          alt="Uday Kiran Tippani — Software Developer"
        />
      </PortraitStage>

      {/* Bottom Floating Glass Action Dock */}
      <ActionDock>
        <DockCtaRow>
          <LiquidMetalButton href="#projects" onClick={scrollTo('#projects')}>
            View My Work <FiArrowUpRight size={16} />
          </LiquidMetalButton>
          <SecondaryBtn href="#contact" onClick={scrollTo('#contact')}>
            Get In Touch
          </SecondaryBtn>
        </DockCtaRow>
        <Divider />
        <DockSocialRow>
          <SocialIcon
            href="https://github.com/Uday-kiran-Tippani"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
          >
            <FiGithub />
          </SocialIcon>
          <SocialIcon
            href="https://www.linkedin.com/in/udaykirantippani"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <FiLinkedin />
          </SocialIcon>
          <SocialIcon
            href="https://www.usolve.in"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="USolve"
            title="USolve"
          >
            <FiGlobe />
          </SocialIcon>
          <SocialIcon
            href="mailto:udaykirantippani@gmail.com"
            aria-label="Email"
            title="udaykirantippani@gmail.com"
          >
            <FiMail />
          </SocialIcon>
        </DockSocialRow>
      </ActionDock>

      <ScrollHint href="#about" onClick={scrollTo('#about')}>
        <span>scroll</span>
        <FiArrowDown />
      </ScrollHint>
    </HeroSection>
  );
}
