import React from 'react';

interface UnitsIconProps {
  className?: string;
}

/**
 * Custom units icon: three stacked video chapters, each a rounded row
 * with a play button and content lines. Uses currentColor so it inherits
 * the color of its container (light/dark, primary/green states).
 */
export const UnitsIcon: React.FC<UnitsIconProps> = ({ className }) => {
  const rows = [5, 24, 43];

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {rows.map((y) => (
        <g key={y}>
          <rect x="3" y={y} width="58" height="14.5" rx="3" stroke="currentColor" strokeWidth="3" />
          {/* Play button */}
          <path
            d={`M ${9.5} ${y + 3.75} L ${9.5} ${y + 10.75} L ${16} ${y + 7.25} Z`}
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Content lines */}
          <path
            d={`M 21 ${y + 5} L 46 ${y + 5}`}
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d={`M 21 ${y + 9.75} L 36 ${y + 9.75}`}
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
};
