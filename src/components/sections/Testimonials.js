'use client';
import { useEffect, useRef } from 'react';
import styled from 'styled-components';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionWrapper from '@/components/SectionWrapper';
import { FiBriefcase, FiAward, FiBookOpen, FiCheckCircle } from 'react-icons/fi';

gsap.registerPlugin(ScrollTrigger);

const GlassCard = styled.div`
  position: relative;
  padding: 2rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.glass};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(14px);
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: ${({ theme }) => theme.colors.borderHover};
    box-shadow: ${({ theme }) => theme.colors.shadowLg};
  }
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 1.5rem;
`;

const IconBadge = styled.div`
  width: 2.75rem;
  height: 2.75rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.gradientSubtle};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.accent};
  font-size: 1.25rem;
`;

const CardHeading = styled.h3`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.35rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const ExpItem = styled.div`
  padding-left: 1.25rem;
  border-left: 2px solid ${({ theme }) => theme.colors.accent}55;
`;

const ItemTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
`;

const ItemTitle = styled.div`
  font-weight: 700;
  font-size: 1.05rem;
  color: ${({ theme }) => theme.colors.text};
`;

const ItemMeta = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.76rem;
  color: ${({ theme }) => theme.colors.accent};
  background: ${({ theme }) => theme.colors.accent}15;
  border: 1px solid ${({ theme }) => theme.colors.accent}33;
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
`;

const BulletList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0.65rem 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Bullet = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  font-size: 0.92rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};

  svg {
    color: ${({ theme }) => theme.colors.accent};
    flex-shrink: 0;
    margin-top: 0.2rem;
  }
`;

/* ── Scroll-Revealing Education Timeline ── */
const TimelineHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.85rem;
  margin: 3.5rem 0 2.5rem;
  text-align: center;
`;

const TimelineSectionTitle = styled.h3`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.text};
`;

const TimelineWrapper = styled.div`
  position: relative;
  max-width: 960px;
  margin: 0 auto 3.5rem;
  padding: 1rem 0 2rem;
`;

const SpineTrack = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 3px;
  transform: translateX(-50%);
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.border};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    left: 20px;
    transform: none;
  }
`;

const SpineProgress = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 999px;
  transform-origin: top center;
  transform: scaleY(0);
  background: ${({ theme }) => theme.colors.gradient};
  box-shadow: 0 0 18px ${({ theme }) => theme.colors.accentGlow};
`;

const TimelineRow = styled.div`
  position: relative;
  display: flex;
  justify-content: ${({ $side }) => ($side === 'left' ? 'flex-start' : 'flex-end')};
  padding: 1.5rem 0;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    justify-content: flex-start;
    padding: 1.15rem 0 1.15rem 52px;
  }
`;

const TimelineNode = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  transform: translate(-50%, -50%) scale(0.75);
  background: ${({ theme }) => theme.colors.bg};
  border: 3px solid ${({ theme }) => theme.colors.accent};
  box-shadow: 0 0 0 6px ${({ theme }) => theme.colors.accent}18, 0 0 22px ${({ theme }) => theme.colors.accentGlow};
  z-index: 3;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    left: 21.5px;
  }
`;

const EduCard = styled.div`
  width: calc(50% - 2.75rem);
  padding: 1.5rem 1.75rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.glass};
  border: 1px solid ${({ theme }) => theme.colors.glassBorder};
  backdrop-filter: blur(14px);
  position: relative;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.32), 0 0 24px ${({ theme }) => theme.colors.accentGlow};
  }

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    ${({ $side }) => ($side === 'left' ? 'right: -2.2rem;' : 'left: -2.2rem;')}
    width: 2.2rem;
    height: 2px;
    background: linear-gradient(
      ${({ $side }) => ($side === 'left' ? '90deg' : '270deg')},
      ${({ theme }) => theme.colors.accent}66,
      ${({ theme }) => theme.colors.accent}
    );
    transform: translateY(-50%);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    width: 100%;
    &::before {
      left: -1.85rem;
      right: auto;
      width: 1.85rem;
    }
  }
`;

const EduYear = styled.span`
  display: inline-block;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.accent};
  background: ${({ theme }) => theme.colors.accent}15;
  border: 1px solid ${({ theme }) => theme.colors.accent}33;
  padding: 0.22rem 0.7rem;
  border-radius: 999px;
  margin-bottom: 0.65rem;
`;

const EduDegree = styled.h4`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.18rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 0.3rem;
`;

const EduMeta = styled.p`
  font-size: 0.92rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 0.35rem;
`;

const EduNote = styled.p`
  font-size: 0.84rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const BottomGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
  }
`;

const CertGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

const CertPill = styled.div`
  padding: 1rem 1.2rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.bgSecondary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;

  strong {
    font-size: 0.94rem;
    color: ${({ theme }) => theme.colors.text};
  }

  span {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 0.74rem;
    color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) => theme.colors.accent}15;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
  }
`;

const education = [
  {
    year: '2024 – 2026',
    degree: 'Master of Computer Applications (MCA)',
    institution: 'Adikavi Nannaya University',
    note: 'Advanced coursework in software engineering, web technologies, databases, and applied AI.',
  },
  {
    year: '2023',
    degree: 'B.Sc. Computer Science',
    institution: 'CGPA: 8.18 / 10',
    note: 'Built strong foundations in programming, data structures, SQL, and web development.',
  },
  {
    year: '2020',
    degree: 'Intermediate (MPC)',
    institution: 'CGPA: 8.69 / 10',
    note: 'Focused on Mathematics, Physics, and Chemistry with strong analytical performance.',
  },
  {
    year: '2018',
    degree: 'SSC (Secondary School Certificate)',
    institution: 'CGPA: 7.70 / 10',
    note: 'Completed secondary education with solid grounding in science and mathematics.',
  },
];

const achievements = [
  'Uttama Vidyardhi Award – Sunkavalli Foundation',
  'AP PGCET 2024 – State Rank 38',
  'GATE 2026 – AIR 42151',
  'MindSprint2K25 – 36-hour national-level hackathon participant',
];

const certifications = [
  { title: 'Getting Started with Artificial Intelligence', issuer: 'IBM' },
  { title: 'AI for Everyone', issuer: 'Udemy' },
];

export default function Testimonials() {
  const timelineRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    if (!timelineRef.current || !progressRef.current) return;

    const ctx = gsap.context(() => {
      // Scrubbed vertical glowing progress beam
      gsap.fromTo(
        progressRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 78%',
            end: 'bottom 68%',
            scrub: 0.6,
          },
        }
      );

      // Reveal each education card & illuminate its node on scroll
      const rows = timelineRef.current.querySelectorAll('.edu-row');
      rows.forEach((row) => {
        const card = row.querySelector('.edu-card');
        const node = row.querySelector('.edu-node');
        const side = row.getAttribute('data-side');
        const isMobile = window.innerWidth <= 768;
        const fromX = isMobile ? 28 : side === 'left' ? -48 : 48;

        gsap.fromTo(
          card,
          { opacity: 0, x: fromX, y: 26 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        gsap.fromTo(
          node,
          { scale: 0.5, opacity: 0.35 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            ease: 'back.out(1.7)',
            scrollTrigger: {
              trigger: row,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, timelineRef);

    return () => ctx.revert();
  }, []);

  return (
    <SectionWrapper
      id="testimonials"
      label="Background"
      title="Experience & Credentials"
      description="Industry internship, scroll-animated education timeline, certifications, and recognitions."
    >
      {/* Work Experience */}
      <GlassCard>
        <CardHeader>
          <IconBadge><FiBriefcase /></IconBadge>
          <CardHeading>Work Experience</CardHeading>
        </CardHeader>
        <ExpItem>
          <ItemTop>
            <ItemTitle>Full Stack Python Developer Intern — SPYPRO Security Solutions</ItemTitle>
            <ItemMeta>Internship · 2 months</ItemMeta>
          </ItemTop>
          <BulletList>
            <Bullet>
              <FiCheckCircle size={15} />
              <span>Developed web application features using Python, HTML, CSS, JavaScript, and SQL.</span>
            </Bullet>
            <Bullet>
              <FiCheckCircle size={15} />
              <span>Supported debugging, UI improvements, and relational database operations.</span>
            </Bullet>
          </BulletList>
        </ExpItem>
      </GlassCard>

      {/* Scroll-Revealing Education Timeline */}
      <TimelineHeader>
        <IconBadge><FiBookOpen /></IconBadge>
        <TimelineSectionTitle>Education Timeline</TimelineSectionTitle>
      </TimelineHeader>

      <TimelineWrapper ref={timelineRef}>
        <SpineTrack>
          <SpineProgress ref={progressRef} />
        </SpineTrack>

        {education.map((item, i) => {
          const side = i % 2 === 0 ? 'left' : 'right';
          return (
            <TimelineRow key={item.degree} className="edu-row" data-side={side} $side={side}>
              <TimelineNode className="edu-node" />
              <EduCard className="edu-card" $side={side}>
                <EduYear>{item.year}</EduYear>
                <EduDegree>{item.degree}</EduDegree>
                <EduMeta>{item.institution}</EduMeta>
                <EduNote>{item.note}</EduNote>
              </EduCard>
            </TimelineRow>
          );
        })}
      </TimelineWrapper>

      {/* Achievements & Certifications */}
      <BottomGrid>
        <GlassCard>
          <CardHeader>
            <IconBadge><FiAward /></IconBadge>
            <CardHeading>Achievements</CardHeading>
          </CardHeader>
          <BulletList>
            {achievements.map((ach) => (
              <Bullet key={ach}>
                <FiCheckCircle size={15} />
                <span>{ach}</span>
              </Bullet>
            ))}
          </BulletList>
        </GlassCard>

        <GlassCard>
          <CardHeader>
            <IconBadge><FiCheckCircle /></IconBadge>
            <CardHeading>Certifications</CardHeading>
          </CardHeader>
          <CertGrid>
            {certifications.map((cert) => (
              <CertPill key={cert.title}>
                <strong>{cert.title}</strong>
                <span>{cert.issuer}</span>
              </CertPill>
            ))}
          </CertGrid>
        </GlassCard>
      </BottomGrid>
    </SectionWrapper>
  );
}
