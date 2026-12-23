'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { FiHome, FiUser, FiCpu, FiGrid, FiAward, FiMail, FiMenu, FiX } from 'react-icons/fi';

const TriggerAnchor = styled.button`
  display: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.bgSecondary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.15rem;
  cursor: pointer;
  z-index: 1002;
  transition: transform 0.25s ease, border-color 0.25s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
  }

  @media (max-width: 960px) {
    display: flex;
  }
`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(8, 8, 22, 0.72)' : 'rgba(241, 245, 249, 0.78)'};
  backdrop-filter: blur(18px);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  pointer-events: ${({ $open }) => ($open ? 'auto' : 'none')};
  transition: opacity 0.35s ease;
`;

const CircleStage = styled.div`
  position: relative;
  width: 280px;
  height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: scale(${({ $open }) => ($open ? 1 : 0.35)}) rotate(${({ $open }) => ($open ? '0deg' : '-140deg')});
  transition: transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1);
`;

const CenterCloseBtn = styled.button`
  position: relative;
  z-index: 5;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.gradient};
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  box-shadow: 0 12px 32px ${({ theme }) => theme.colors.accentGlow};
  cursor: pointer;
  transition: transform 0.25s ease;

  &:hover {
    transform: scale(1.08) rotate(90deg);
  }
`;

const RadialItem = styled.button`
  position: absolute;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  border: 1.5px solid ${({ theme }) => theme.colors.borderHover};
  color: ${({ theme }) => theme.colors.text};
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  transform: translate(${({ $x, $open }) => ($open ? $x : 0)}px, ${({ $y, $open }) => ($open ? $y : 0)}px)
    scale(${({ $open }) => ($open ? 1 : 0.2)});
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) ${({ $delay }) => $delay}s,
    opacity 0.3s ease ${({ $delay }) => $delay}s,
    background 0.2s ease,
    border-color 0.2s ease;

  svg {
    font-size: 1rem;
    color: ${({ theme }) => theme.colors.accent};
  }

  span {
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  &:hover {
    background: ${({ theme }) => theme.colors.accent};
    border-color: ${({ theme }) => theme.colors.accent};
    svg, span {
      color: #ffffff;
    }
  }
`;

const ITEMS = [
  { label: 'Home', href: '#hero', icon: FiHome },
  { label: 'About', href: '#about', icon: FiUser },
  { label: 'Skills', href: '#skills', icon: FiCpu },
  { label: 'Projects', href: '#projects', icon: FiGrid },
  { label: 'Journey', href: '#testimonials', icon: FiAward },
  { label: 'Contact', href: '#contact', icon: FiMail },
];

export default function CircleMobileMenu({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSelect = (href) => {
    setOpen(false);
    setTimeout(() => {
      if (onNavigate) onNavigate(href);
      else document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    }, 180);
  };

  const radius = 108;

  const overlay = (
    <Backdrop $open={open} onClick={() => setOpen(false)}>
      <CircleStage $open={open} onClick={(e) => e.stopPropagation()}>
        <CenterCloseBtn type="button" onClick={() => setOpen(false)} aria-label="Close menu">
          <FiX />
        </CenterCloseBtn>

        {ITEMS.map((item, idx) => {
          const theta = (2 * Math.PI * idx) / ITEMS.length - Math.PI / 2;
          const x = Math.round(radius * Math.cos(theta));
          const y = Math.round(radius * Math.sin(theta));
          const Icon = item.icon;
          return (
            <RadialItem
              key={item.href}
              type="button"
              $open={open}
              $x={x}
              $y={y}
              $delay={open ? idx * 0.045 : (ITEMS.length - idx) * 0.025}
              onClick={() => handleSelect(item.href)}
              aria-label={item.label}
            >
              <Icon />
              <span>{item.label}</span>
            </RadialItem>
          );
        })}
      </CircleStage>
    </Backdrop>
  );

  return (
    <>
      <TriggerAnchor
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <FiMenu />
      </TriggerAnchor>
      {mounted && createPortal(overlay, document.body)}
    </>
  );
}
