'use client';
import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useLanguage } from '@/context/LanguageContext';
import LogoIcon from '@/components/Logo';
import ThemeSwitch from '@/components/ThemeSwitch';
import CircleMobileMenu from '@/components/CircleMobileMenu';
import LiquidMetalButton from '@/components/LiquidMetalButton';

const liquidSheen = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const NavOuter = styled.header`
  position: fixed;
  top: ${({ $scrolled }) => ($scrolled ? '12px' : '16px')};
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  padding: 0 1rem;
  transition: top 0.35s ease;
  pointer-events: none;
`;

const LiquidPill = styled.nav`
  pointer-events: auto;
  position: relative;
  width: 100%;
  max-width: ${({ $scrolled }) => ($scrolled ? '960px' : '1160px')};
  padding: ${({ $scrolled }) => ($scrolled ? '0.5rem 0.9rem 0.5rem 1.15rem' : '0.65rem 1.1rem 0.65rem 1.35rem')};
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  background: ${({ theme, $scrolled }) =>
    theme.name === 'dark'
      ? $scrolled
        ? 'rgba(12, 14, 32, 0.82)'
        : 'rgba(12, 14, 32, 0.52)'
      : $scrolled
      ? 'rgba(255, 255, 255, 0.88)'
      : 'rgba(255, 255, 255, 0.68)'};
  backdrop-filter: blur(22px) saturate(180%);
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  border: 1px solid ${({ theme }) => (theme.name === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.09)')};
  box-shadow: ${({ $scrolled, theme }) =>
    $scrolled
      ? theme.name === 'dark'
        ? '0 16px 44px rgba(0, 0, 0, 0.48)'
        : '0 14px 36px rgba(15, 23, 42, 0.1)'
      : '0 6px 22px rgba(0, 0, 0, 0.06)'};
  transition: max-width 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    padding 0.35s ease,
    background 0.35s ease,
    box-shadow 0.35s ease;
  overflow: hidden;

  /* Subtle liquid shader aurora sheen flowing across the glass pill */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      115deg,
      rgba(52, 211, 153, 0.14),
      rgba(56, 189, 248, 0.09),
      rgba(129, 140, 248, 0.1),
      rgba(52, 211, 153, 0.14)
    );
    background-size: 300% 300%;
    animation: ${liquidSheen} 9s ease infinite;
    pointer-events: none;
    z-index: 0;
  }

  > * {
    position: relative;
    z-index: 1;
  }

  @media (max-width: 640px) {
    padding: 0.48rem 0.65rem 0.48rem 0.85rem;
  }
`;

const LogoLink = styled.a`
  display: flex;
  align-items: center;
  cursor: pointer;
  flex-shrink: 0;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;

  @media (max-width: 960px) {
    display: none;
  }
`;

const NavLink = styled.a`
  font-size: 0.86rem;
  font-weight: 600;
  padding: 0.42rem 0.9rem;
  border-radius: 9999px;
  color: ${({ theme, $active }) => ($active ? theme.colors.accent : theme.colors.textSecondary)};
  background: ${({ theme, $active }) =>
    $active
      ? theme.name === 'dark'
        ? 'rgba(52, 211, 153, 0.14)'
        : 'rgba(16, 185, 129, 0.12)'
      : 'transparent'};
  transition: all 0.25s ease;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) =>
      theme.name === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)'};
  }
`;

const NavActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
`;

const DesktopCta = styled.div`
  @media (max-width: 960px) {
    display: none;
  }
`;

export default function Navbar() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');

  const links = [
    { label: t('nav.about') || 'About', href: '#about' },
    { label: t('nav.skills') || 'Skills', href: '#skills' },
    { label: t('nav.projects') || 'Projects', href: '#projects' },
    { label: t('nav.testimonials') || 'Experience', href: '#testimonials' },
    { label: t('nav.contact') || 'Contact', href: '#contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      if (window.scrollY < 260) {
        setActive('');
        return;
      }
      const sections = ['about', 'skills', 'projects', 'testimonials', 'contact'];
      let matched = '';
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && window.scrollY >= el.offsetTop - 220) {
          matched = sections[i];
          break;
        }
      }
      setActive(matched);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = (href) => {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <NavOuter $scrolled={scrolled}>
      <LiquidPill $scrolled={scrolled}>
        <LogoLink
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <LogoIcon width="112px" />
        </LogoLink>

        <NavLinks>
          {links.map((link) => (
            <NavLink
              key={link.href}
              $active={active === link.href.slice(1)}
              onClick={() => handleClick(link.href)}
            >
              {link.label}
            </NavLink>
          ))}
        </NavLinks>

        <NavActions>
          <ThemeSwitch />
          <DesktopCta>
            <LiquidMetalButton
              size="sm"
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleClick('#contact');
              }}
            >
              {t('nav.letsTalk') || "Let's Talk"}
            </LiquidMetalButton>
          </DesktopCta>
          <CircleMobileMenu onNavigate={handleClick} />
        </NavActions>
      </LiquidPill>
    </NavOuter>
  );
}
