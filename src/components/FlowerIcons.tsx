import React from 'react';
import { FlowerId } from '../types/park';

interface FlowerIconProps {
  flower: FlowerId;
  className?: string;
  bouquet?: boolean;
}

export const FlowerIcon: React.FC<FlowerIconProps> = ({
  flower,
  className = 'w-12 h-12',
  bouquet = false,
}) => {
  if (flower === 'sunflowers') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        {bouquet && (
          <>
            {/* Kraft paper bouquet cone */}
            <path
              d="M28 52 L68 52 L54 90 C52 93 44 93 42 90 Z"
              fill="#E7C89A"
              stroke="#B58B55"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M32 52 L48 64 L64 52"
              fill="#F3DCBA"
              stroke="#B58B55"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Yellow satin bow */}
            <path
              d="M42 74 C34 70 33 80 43 78 M54 74 C62 70 63 80 53 78"
              fill="#F5D35C"
              stroke="#C59824"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="48" cy="76" r="3.5" fill="#F8DE7E" stroke="#C59824" strokeWidth="1.6" />
          </>
        )}
        {/* Leaves */}
        <ellipse cx="26" cy="52" rx="11" ry="6" transform="rotate(-28 26 52)" fill="#6EA955" stroke="#457536" strokeWidth="2" />
        <ellipse cx="70" cy="52" rx="11" ry="6" transform="rotate(28 70 52)" fill="#7AB85E" stroke="#457536" strokeWidth="2" />
        {!bouquet && (
          <path d="M48 54 L48 86" stroke="#4F843C" strokeWidth="4.5" strokeLinecap="round" />
        )}
        {/* Secondary small sunflowers in bouquet mode */}
        {bouquet && (
          <>
            <g transform="translate(26, 36) scale(0.58)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-15"
                  rx="5.5"
                  ry="10"
                  transform={`rotate(${deg})`}
                  fill="#F4C430"
                  stroke="#C98A16"
                  strokeWidth="1.8"
                />
              ))}
              <circle cx="0" cy="0" r="8.5" fill="#6E4424" />
            </g>
            <g transform="translate(70, 38) scale(0.55)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-15"
                  rx="5.5"
                  ry="10"
                  transform={`rotate(${deg})`}
                  fill="#F7CF45"
                  stroke="#C98A16"
                  strokeWidth="1.8"
                />
              ))}
              <circle cx="0" cy="0" r="8.5" fill="#6E4424" />
            </g>
          </>
        )}
        {/* Main bright sunflower */}
        <g transform={bouquet ? 'translate(48, 34)' : 'translate(48, 38)'}>
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-18"
              rx="5.2"
              ry="11"
              transform={`rotate(${deg})`}
              fill={deg % 60 === 0 ? '#FAD14B' : '#F0B624'}
              stroke="#C28412"
              strokeWidth="1.6"
            />
          ))}
          <circle cx="0" cy="0" r="11.5" fill="#683E1E" stroke="#492A12" strokeWidth="2" />
          <circle cx="-3.5" cy="-3" r="1.4" fill="#9C693F" />
          <circle cx="3" cy="-2" r="1.4" fill="#9C693F" />
          <circle cx="0" cy="3.5" r="1.4" fill="#9C693F" />
          <circle cx="-4" cy="3" r="1.2" fill="#9C693F" />
          <circle cx="4.2" cy="3" r="1.2" fill="#9C693F" />
        </g>
      </svg>
    );
  }

  if (flower === 'roses') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        {bouquet && (
          <>
            <path
              d="M28 52 L68 52 L54 90 C52 93 44 93 42 90 Z"
              fill="#F2E4CC"
              stroke="#BDA685"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M32 52 L48 64 L64 52"
              fill="#FFF4E4"
              stroke="#BDA685"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M42 74 C34 70 33 80 43 78 M54 74 C62 70 63 80 53 78"
              fill="#E87285"
              stroke="#B54055"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="48" cy="76" r="3.4" fill="#F49AA8" stroke="#B54055" strokeWidth="1.6" />
          </>
        )}
        {/* Leaves */}
        <ellipse cx="26" cy="52" rx="11" ry="6" transform="rotate(-30 26 52)" fill="#629D54" stroke="#3B6D32" strokeWidth="2" />
        <ellipse cx="70" cy="52" rx="11" ry="6" transform="rotate(30 70 52)" fill="#70AD60" stroke="#3B6D32" strokeWidth="2" />
        {!bouquet && (
          <path d="M48 52 L48 86" stroke="#457A3A" strokeWidth="4.2" strokeLinecap="round" />
        )}
        {/* Side roses */}
        <g transform={bouquet ? 'translate(29, 39) scale(0.74)' : 'translate(31, 43) scale(0.68)'}>
          <circle cx="0" cy="0" r="14" fill="#E66479" stroke="#AD364C" strokeWidth="2.2" />
          <path d="M-7 -2 C-5 -9 6 -9 7 -1 C8 6 -1 9 -6 5 C-9 2 -5 -4 1 -3 C4 -2 3 3 -1 2" stroke="#FFD0D9" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
        <g transform={bouquet ? 'translate(67, 40) scale(0.72)' : 'translate(65, 43) scale(0.66)'}>
          <circle cx="0" cy="0" r="14" fill="#F07B8E" stroke="#B33D52" strokeWidth="2.2" />
          <path d="M-7 -2 C-5 -9 6 -9 7 -1 C8 6 -1 9 -6 5 C-9 2 -5 -4 1 -3 C4 -2 3 3 -1 2" stroke="#FFE0E6" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
        {/* Center hero rose */}
        <g transform={bouquet ? 'translate(48, 30)' : 'translate(48, 35)'}>
          <circle cx="0" cy="0" r="16.5" fill="#D94B64" stroke="#9B273D" strokeWidth="2.2" />
          <circle cx="0" cy="-1" r="12" fill="#EC6980" />
          <path
            d="M-8 -2 C-6 -11 7 -10 8 -1 C9 8 -2 11 -7 6 C-11 2 -6 -5 1 -4 C6 -3 4 4 -1 3"
            stroke="#FFE5EA"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        {/* Tiny baby's breath dots */}
        <circle cx="38" cy="22" r="2.6" fill="#FFFDF6" stroke="#D9CEB8" strokeWidth="1" />
        <circle cx="59" cy="21" r="2.4" fill="#FFFDF6" stroke="#D9CEB8" strokeWidth="1" />
        <circle cx="49" cy="49" r="2.4" fill="#FFFDF6" stroke="#D9CEB8" strokeWidth="1" />
      </svg>
    );
  }

  if (flower === 'tulips') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        {bouquet && (
          <>
            <path
              d="M28 53 L68 53 L54 90 C52 93 44 93 42 90 Z"
              fill="#EAD3B1"
              stroke="#B8976B"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M32 53 L48 65 L64 53"
              fill="#F7E6CD"
              stroke="#B8976B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M42 74 C34 70 33 80 43 78 M54 74 C62 70 63 80 53 78"
              fill="#F5A3BE"
              stroke="#C45C80"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="48" cy="76" r="3.4" fill="#FFC3D8" stroke="#C45C80" strokeWidth="1.6" />
          </>
        )}
        {/* Long tulip stems & curved leaves */}
        <path d="M33 44 Q38 62 46 82" stroke="#539447" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M63 44 Q58 62 50 82" stroke="#539447" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M48 38 L48 84" stroke="#45823A" strokeWidth="4" strokeLinecap="round" />
        <path d="M24 58 Q30 42 40 54 Q32 62 24 58 Z" fill="#6EB35E" stroke="#3F7735" strokeWidth="1.8" />
        <path d="M72 58 Q66 42 56 54 Q64 62 72 58 Z" fill="#6EB35E" stroke="#3F7735" strokeWidth="1.8" />

        {/* Left soft yellow tulip */}
        <g transform="translate(30, 37) rotate(-16)">
          <path d="M-10 -6 C-12 8 -6 14 0 14 C6 14 12 8 10 -6 L4 0 L0 -10 L-4 0 Z" fill="#FAD766" stroke="#C79624" strokeWidth="2" strokeLinejoin="round" />
        </g>
        {/* Right coral-pink tulip */}
        <g transform="translate(66, 37) rotate(16)">
          <path d="M-10 -6 C-12 8 -6 14 0 14 C6 14 12 8 10 -6 L4 0 L0 -10 L-4 0 Z" fill="#FF9BBA" stroke="#C45379" strokeWidth="2" strokeLinejoin="round" />
        </g>
        {/* Center pink tulip */}
        <g transform="translate(48, 29)">
          <path d="M-12 -7 C-14 10 -7 16 0 16 C7 16 14 10 12 -7 L5 0 L0 -12 L-5 0 Z" fill="#F2729C" stroke="#B63D68" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M-3 12 C-3 4 0 -4 0 -10" stroke="#FFB8D0" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // Wildflowers
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {bouquet && (
        <>
          <path
            d="M28 53 L68 53 L54 90 C52 93 44 93 42 90 Z"
            fill="#E5C99E"
            stroke="#AC8857"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M32 53 L48 65 L64 53"
            fill="#F4E0C0"
            stroke="#AC8857"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M42 74 C34 70 33 80 43 78 M54 74 C62 70 63 80 53 78"
            fill="#9E8EE0"
            stroke="#6455A8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="48" cy="76" r="3.4" fill="#C4B9F2" stroke="#6455A8" strokeWidth="1.6" />
        </>
      )}
      {/* Stems & sprigs */}
      <path d="M30 42 Q40 60 46 84" stroke="#539148" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M66 40 Q56 60 50 84" stroke="#539148" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M48 26 L48 84" stroke="#47803D" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="27" cy="52" rx="9" ry="5" transform="rotate(-25 27 52)" fill="#72B260" stroke="#427536" strokeWidth="1.6" />
      <ellipse cx="69" cy="52" rx="9" ry="5" transform="rotate(25 69 52)" fill="#72B260" stroke="#427536" strokeWidth="1.6" />

      {/* Lavender wildflower */}
      <g transform="translate(30, 35)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse key={deg} cx="0" cy="-8" rx="4.2" ry="6.5" transform={`rotate(${deg})`} fill="#9C8EE0" stroke="#6354A6" strokeWidth="1.4" />
        ))}
        <circle cx="0" cy="0" r="4.2" fill="#FCE07A" />
      </g>

      {/* Sunny white daisy */}
      <g transform="translate(50, 27)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse key={deg} cx="0" cy="-9" rx="3.8" ry="6.8" transform={`rotate(${deg})`} fill="#FFFDF6" stroke="#CFC4AA" strokeWidth="1.4" />
        ))}
        <circle cx="0" cy="0" r="5" fill="#F5C43B" stroke="#C7921A" strokeWidth="1.2" />
      </g>

      {/* Pink cosmos */}
      <g transform="translate(66, 38)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse key={deg} cx="0" cy="-8" rx="4" ry="6.2" transform={`rotate(${deg})`} fill="#F48BB0" stroke="#BF4C76" strokeWidth="1.4" />
        ))}
        <circle cx="0" cy="0" r="4" fill="#FAD766" />
      </g>

      {/* Tiny golden buttercup */}
      <g transform="translate(47, 47)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <circle key={deg} cx="0" cy="-5.2" r="3.4" transform={`rotate(${deg})`} fill="#F7CF45" stroke="#C69118" strokeWidth="1.2" />
        ))}
        <circle cx="0" cy="0" r="2.8" fill="#E39322" />
      </g>
    </svg>
  );
};
