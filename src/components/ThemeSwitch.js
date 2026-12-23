'use client';
import styled from 'styled-components';
import { FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '@/context/ThemeContext';

const Track = styled.button`
  position: relative;
  width: 68px;
  height: 36px;
  border-radius: 9999px;
  padding: 0;
  border: 2px solid ${({ $isDark }) => ($isDark ? 'rgba(164, 128, 250, 0.35)' : 'rgba(40, 189, 122, 0.28)')};
  background: ${({ $isDark }) => ($isDark ? 'rgba(22, 22, 46, 0.92)' : 'rgba(40, 189, 122, 0.18)')};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 9px;
  transition: background 0.45s cubic-bezier(0.44, 0, 0.56, 1),
    border-color 0.45s cubic-bezier(0.44, 0, 0.56, 1),
    transform 0.2s ease;
  flex-shrink: 0;

  &:hover {
    transform: scale(1.04);
  }

  &:active {
    transform: scale(0.96);
  }
`;

const SunWrap = styled.span`
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #28bd7a;
  font-size: 15px;
  opacity: ${({ $isDark }) => ($isDark ? 0.35 : 1)};
  transform: rotate(${({ $isDark }) => ($isDark ? '-35deg' : '0deg')}) scale(${({ $isDark }) => ($isDark ? 0.8 : 1)});
  transition: opacity 0.4s ease, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
`;

const MoonWrap = styled.span`
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a480fa;
  font-size: 14px;
  opacity: ${({ $isDark }) => ($isDark ? 1 : 0.35)};
  transform: rotate(${({ $isDark }) => ($isDark ? '0deg' : '35deg')}) scale(${({ $isDark }) => ($isDark ? 1 : 0.8)});
  transition: opacity 0.4s ease, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
`;

const Thumb = styled.span`
  position: absolute;
  top: 50%;
  left: 3px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: ${({ $isDark }) =>
    $isDark
      ? 'linear-gradient(180deg, #ffffff 0%, #dcd6ff 100%)'
      : 'linear-gradient(180deg, #ffffff 0%, #e6fff3 100%)'};
  box-shadow: ${({ $isDark }) =>
    $isDark
      ? '0 4px 16px rgba(114, 67, 222, 0.7)'
      : '0 4px 16px rgba(40, 189, 122, 0.65)'};
  transform: translateY(-50%) translateX(${({ $isDark }) => ($isDark ? '32px' : '0px')});
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.45s ease,
    background 0.45s ease;
  z-index: 1;
`;

export default function ThemeSwitch({ className }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Track
      type="button"
      className={className}
      $isDark={isDark}
      onClick={(e) => toggleTheme(e)}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <Thumb $isDark={isDark} />
      <SunWrap $isDark={isDark}>
        <FiSun />
      </SunWrap>
      <MoonWrap $isDark={isDark}>
        <FiMoon />
      </MoonWrap>
    </Track>
  );
}
