'use client';
import styled, { keyframes } from 'styled-components';

const spinMetal = keyframes`
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
`;

const OuterWrap = styled.span`
  position: relative;
  display: inline-flex;
  border-radius: 9999px;
  padding: 2px;
  overflow: hidden;
  box-shadow: 0 10px 28px rgba(16, 185, 129, 0.25);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
  width: ${({ $full }) => ($full ? '100%' : 'auto')};

  &:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 14px 36px rgba(14, 165, 233, 0.38);
  }

  &:active {
    transform: translateY(0) scale(0.98);
  }
`;

const MetalRing = styled.span`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 240%;
  aspect-ratio: 1;
  background: conic-gradient(
    from 0deg,
    #34d399 0deg,
    #ffffff 55deg,
    #38bdf8 110deg,
    #0f172a 170deg,
    #a5f3fc 230deg,
    #10b981 290deg,
    #34d399 360deg
  );
  animation: ${spinMetal} 3.8s linear infinite;
  pointer-events: none;
`;

const InnerSurface = styled.span`
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  width: 100%;
  padding: ${({ $size }) => ($size === 'sm' ? '0.58rem 1.35rem' : $size === 'lg' ? '0.92rem 2rem' : '0.72rem 1.6rem')};
  border-radius: 9999px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ $size }) => ($size === 'sm' ? '0.84rem' : $size === 'lg' ? '0.98rem' : '0.88rem')};
  font-weight: 700;
  letter-spacing: 0.01em;
  color: ${({ theme }) => (theme.name === 'dark' ? '#f8fafc' : '#0f172a')};
  background: ${({ theme }) =>
    theme.name === 'dark'
      ? 'linear-gradient(145deg, rgba(16, 20, 42, 0.96) 0%, rgba(12, 32, 46, 0.94) 100%)'
      : 'linear-gradient(145deg, rgba(255, 255, 255, 0.97) 0%, rgba(236, 253, 245, 0.95) 100%)'};
  white-space: nowrap;
  cursor: pointer;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 9999px;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, transparent 55%);
    pointer-events: none;
  }
`;

export default function LiquidMetalButton({
  children,
  href,
  onClick,
  target,
  rel,
  type = 'button',
  disabled = false,
  size = 'md',
  fullWidth = false,
  className,
  style,
}) {
  if (href) {
    return (
      <OuterWrap as="a" href={href} target={target} rel={rel} onClick={onClick} $full={fullWidth} className={className} style={style}>
        <MetalRing />
        <InnerSurface $size={size}>{children}</InnerSurface>
      </OuterWrap>
    );
  }

  return (
    <OuterWrap
      as="button"
      type={type}
      disabled={disabled}
      onClick={onClick}
      $full={fullWidth}
      className={className}
      style={{ opacity: disabled ? 0.65 : 1, pointerEvents: disabled ? 'none' : 'auto', ...style }}
    >
      <MetalRing />
      <InnerSurface $size={size}>{children}</InnerSurface>
    </OuterWrap>
  );
}
