'use client';
import styled from 'styled-components';

const LogoSvg = styled.svg`
  width: ${({ $width }) => $width || '44px'};
  height: auto;
  display: block;
  transition: transform 0.3s ease;
`;

export default function Logo({ width, className, color }) {
    return (
        <LogoSvg
            className={className}
            $width={width}
            viewBox="0 0 140 52"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Uday Kiran Tippani Logo"
        >
            <defs>
                <linearGradient id="uktLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={color || '#34D399'} />
                    <stop offset="100%" stopColor={color || '#38BDF8'} />
                </linearGradient>
            </defs>
            <rect
                x="2"
                y="4"
                width="44"
                height="44"
                rx="12"
                fill="rgba(52, 211, 153, 0.1)"
                stroke="url(#uktLogoGrad)"
                strokeWidth="2.5"
            />
            <text
                x="24"
                y="33"
                textAnchor="middle"
                fontFamily="'Space Grotesk', system-ui, sans-serif"
                fontWeight="800"
                fontSize="20"
                letterSpacing="-0.5"
                fill="url(#uktLogoGrad)"
            >
                UK
            </text>
            <text
                x="56"
                y="33"
                fontFamily="'Space Grotesk', system-ui, sans-serif"
                fontWeight="700"
                fontSize="19"
                letterSpacing="0.5"
                fill={color || 'currentColor'}
            >
                Uday<tspan fill="#34D399">.</tspan>
            </text>
        </LogoSvg>
    );
}
