import React, {useEffect, useState} from 'react';

export type ChickenActivity = 'idle' | 'walk' | 'wave' | 'happy';

interface FatChickenMascotProps {
  size?: number;
  activity?: ChickenActivity;
  facingLeft?: boolean;
  lookTarget?: {x: number; y: number} | null;
  mascotCenter?: {x: number; y: number};
}

export const FatChickenMascot: React.FC<FatChickenMascotProps> = ({
  size = 76,
  activity = 'idle',
  facingLeft = false,
  lookTarget = null,
  mascotCenter,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);

  // Natural periodic blinking
  useEffect(() => {
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 3400);
    return () => window.clearInterval(interval);
  }, []);

  // Compute pupil offset so Gà Béo looks directly at the user's cursor / touch!
  let pupilX = 0;
  let pupilY = 0;
  if (lookTarget && mascotCenter) {
    const dx = lookTarget.x - mascotCenter.x;
    const dy = lookTarget.y - mascotCenter.y;
    const dist = Math.hypot(dx, dy) || 1;
    const maxOffset = 2.6;
    const scale = Math.min(1, dist / 140);
    const rawX = (dx / dist) * maxOffset * scale;
    pupilX = facingLeft ? -rawX : rawX;
    pupilY = (dy / dist) * maxOffset * scale;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 110 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="drop-shadow-[0_6px_10px_rgba(44,26,17,0.22)] select-none"
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="55" cy="100" rx="28" ry="6" fill="rgba(44, 26, 17, 0.16)" />

      {/* Stubby orange feet */}
      <g
        style={{
          transformOrigin: '55px 92px',
          transform: activity === 'walk' ? 'rotate(-5deg)' : 'rotate(0deg)',
          transition: 'transform 180ms ease',
        }}
      >
        <path
          d="M41 90 L38 98 M38 98 L33 99 M38 98 L40 100 M38 98 L43 99"
          stroke="#EA580C"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M68 90 L70 98 M70 98 L65 99 M70 98 L71 100 M70 98 L75 99"
          stroke="#EA580C"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* Red comb on top of head */}
      <path
        d="M45 20 C43 10, 52 8, 55 16 C58 7, 67 10, 64 19 C70 14, 76 20, 68 26 Z"
        fill="#EF4444"
        stroke="#2C1A11"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Plump chubby body */}
      <path
        d="M22 62 C20 34, 34 21, 55 21 C76 21, 90 34, 88 64 C87 84, 75 93, 55 93 C35 93, 23 84, 22 62 Z"
        fill="#FFFDF5"
        stroke="#2C1A11"
        strokeWidth="3.2"
      />

      {/* Soft golden belly blush */}
      <ellipse cx="55" cy="70" rx="22" ry="16" fill="#FEF3C7" opacity="0.7" />

      {/* Left cute wing */}
      <path
        d="M23 54 C12 56, 11 71, 22 74 C26 75, 29 66, 26 57 Z"
        fill="#FFFDF5"
        stroke="#2C1A11"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Right waving/flapping wing */}
      <path
        d="M86 54 C99 48, 102 64, 90 72 C85 75, 81 66, 84 57 Z"
        fill="#FFFDF5"
        stroke="#2C1A11"
        strokeWidth="3"
        strokeLinejoin="round"
        style={{
          transformOrigin: '85px 58px',
          transform:
            activity === 'wave' || activity === 'happy'
              ? 'rotate(-26deg) translateY(-3px)'
              : activity === 'walk'
                ? 'rotate(10deg)'
                : 'rotate(0deg)',
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {/* Chubby rosy cheeks */}
      <ellipse cx="36" cy="54" rx="6" ry="3.8" fill="#FDA4AF" opacity="0.85" />
      <ellipse cx="74" cy="54" rx="6" ry="3.8" fill="#FDA4AF" opacity="0.85" />

      {/* Eyes that blink and track the user */}
      {isBlinking ? (
        <>
          <path
            d="M36 45 Q42 48 48 45"
            stroke="#2C1A11"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M62 45 Q68 48 74 45"
            stroke="#2C1A11"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="42" cy="45" r="5.4" fill="#FFFFFF" stroke="#2C1A11" strokeWidth="2.2" />
          <circle cx={42 + pupilX} cy={45 + pupilY} r="3.2" fill="#2C1A11" />
          <circle cx={40.8 + pupilX} cy={43.6 + pupilY} r="1.1" fill="#FFFFFF" />

          <circle cx="68" cy="45" r="5.4" fill="#FFFFFF" stroke="#2C1A11" strokeWidth="2.2" />
          <circle cx={68 + pupilX} cy={45 + pupilY} r="3.2" fill="#2C1A11" />
          <circle cx={66.8 + pupilX} cy={43.6 + pupilY} r="1.1" fill="#FFFFFF" />
        </>
      )}

      {/* Cute orange beak */}
      <path
        d="M49 50 Q55 46 61 50 Q62 56 55 59 Q48 56 49 50 Z"
        fill="#FB923C"
        stroke="#2C1A11"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Happy smile line on beak when happy/waving */}
      {(activity === 'happy' || activity === 'wave') && (
        <path
          d="M51 53 Q55 56 59 53"
          stroke="#2C1A11"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}

      {/* Little red wattle under beak */}
      <ellipse cx="55" cy="61" rx="3.2" ry="3.5" fill="#EF4444" stroke="#2C1A11" strokeWidth="2" />
    </svg>
  );
};
