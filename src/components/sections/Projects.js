'use client';

import styled from 'styled-components';
import { FiArrowUpRight, FiMove } from 'react-icons/fi';
import PanoramaCarousel from '@/components/PanoramaCarousel';
import { projects } from '@/data/projects';

const ProjectsSection = styled.section`
  position: relative;
  padding: 6rem 0 5.5rem;
  background-color: ${({ theme }) => theme.colors.bg};
  color: ${({ theme }) => theme.colors.text};
  overflow: clip;
  z-index: 5;
`;

const HeaderContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto 2rem;
  padding: 0 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.65rem;
`;

const Eyebrow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accent};
  background: ${({ theme }) => theme.colors.accent}14;
  border: 1px solid ${({ theme }) => theme.colors.accent}33;
`;

const Title = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(2.1rem, 4.5vw, 3.35rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.08;
  color: ${({ theme }) => theme.colors.text};
`;

const Subtitle = styled.p`
  font-size: 1rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.textSecondary};
  max-width: 600px;
`;

const CarouselStage = styled.div`
  position: relative;
  width: 100%;
  height: clamp(320px, 50vh, 480px);
  margin: 0.5rem 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CarouselGlow = styled.div`
  position: absolute;
  inset: 10% 18%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at center,
    rgba(52, 211, 153, 0.12) 0%,
    rgba(56, 189, 248, 0.08) 45%,
    transparent 75%
  );
  filter: blur(50px);
  pointer-events: none;
  z-index: 0;
`;

const InteractionHint = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 3.5rem;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};

  svg {
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const GridContainer = styled.div`
  max-width: min(1320px, 92vw);
  margin: 0 auto;
  padding: 0 2rem;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;

  @media (min-width: 2200px) {
    max-width: min(1680px, 82vw);
    gap: 1.65rem;
  }

  @media (max-width: 1120px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    padding: 0 1.25rem;
  }
`;

const ProjectCard = styled.a`
  display: flex;
  flex-direction: column;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.glass};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  text-decoration: none;
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-6px);
    border-color: ${({ $accent }) => $accent || '#34D399'};
    box-shadow: 0 20px 44px rgba(0, 0, 0, 0.38);
  }
`;

const ThumbWrap = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #0d1321;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
    transition: transform 0.45s ease;
  }

  ${ProjectCard}:hover & img {
    transform: scale(1.06);
  }
`;

const IndexPill = styled.span`
  position: absolute;
  top: 0.65rem;
  left: 0.65rem;
  padding: 0.2rem 0.55rem;
  border-radius: 6px;
  background: rgba(10, 10, 26, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.68rem;
  font-weight: 600;
  color: ${({ $color }) => $color || '#34D399'};
`;

const CardContent = styled.div`
  padding: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  flex: 1;
`;

const CatLabel = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.accent};
`;

const CardTitle = styled.h3`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.05rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.25;
`;

const CardSub = styled.p`
  font-size: 0.82rem;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const TechRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.35rem;
`;

const TechPill = styled.span`
  padding: 0.2rem 0.5rem;
  border-radius: 5px;
  background: ${({ theme }) => theme.colors.bgSecondary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.66rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const CardLinkRow = styled.div`
  margin-top: auto;
  padding-top: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};

  svg {
    color: ${({ theme }) => theme.colors.accent};
    transition: transform 0.25s ease;
  }

  ${ProjectCard}:hover & svg {
    transform: translate(3px, -3px);
  }
`;

export default function Projects() {
  const carouselItems = projects.map((p) => ({
    src: p.image,
    alt: `${p.title} — ${p.subtitle}`,
  }));

  return (
    <ProjectsSection id="projects">
      <HeaderContainer>
        <Eyebrow>Selected Works · USolve</Eyebrow>
        <Title>Featured Projects</Title>
        <Subtitle>
          Explore {projects.length} live client websites and web applications in an interactive 3D
          panoramic showcase.
        </Subtitle>
      </HeaderContainer>

      <CarouselStage>
        <CarouselGlow />
        <PanoramaCarousel
          items={carouselItems}
          autoplay={true}
          speed={4.2}
          direction="left"
          pauseOnHover={true}
          draggable={true}
          momentum={0.65}
          scrollEffect={true}
          scrollMode="scroll"
          scrollBoost={0.9}
          curve={78}
          tileHeight={64}
          aspectRatio={1.62}
          gap={7}
          radius="14px"
          axis={50}
          fade={11}
          style={{ position: 'relative', zIndex: 2 }}
        />
      </CarouselStage>

      <InteractionHint>
        <FiMove size={14} />
        <span>Drag to spin · Scroll for depth momentum · Hover to pause</span>
      </InteractionHint>

      <GridContainer>
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            $accent={project.color}
          >
            <ThumbWrap>
              <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
              <IndexPill $color={project.color}>
                {String(index + 1).padStart(2, '0')}
              </IndexPill>
            </ThumbWrap>
            <CardContent>
              <CatLabel>{project.category}</CatLabel>
              <CardTitle>{project.title}</CardTitle>
              <CardSub>{project.subtitle}</CardSub>
              <TechRow>
                {project.tech.slice(0, 3).map((t) => (
                  <TechPill key={t}>{t}</TechPill>
                ))}
              </TechRow>
              <CardLinkRow>
                <span>Visit Live Site</span>
                <FiArrowUpRight size={15} />
              </CardLinkRow>
            </CardContent>
          </ProjectCard>
        ))}
      </GridContainer>
    </ProjectsSection>
  );
}
