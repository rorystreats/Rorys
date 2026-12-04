import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface LightSpec {
  x: number;
  y: number;
  delay: number;
  duration: number;
  drop: number;
  tilt: number;
  hasSparkle: boolean;
}

interface HollyClusterSpec {
  x: number;
  y: number;
  rotate: number;
  scale: number;
}

// 8 slender draped arches across 1440px for a fine, delicate rhythm
const ARCH_COUNT = 8;
const ARCH_WIDTH = 180;

const getArchPoint = (archIndex: number, t: number) => {
  const startX = archIndex * ARCH_WIDTH;
  const controlX = startX + ARCH_WIDTH / 2;
  const endX = startX + ARCH_WIDTH;
  const y0 = 2.5;
  const y1 = 27;
  const y2 = 2.5;
  const inv = 1 - t;
  return {
    x: Math.round((inv * inv * startX + 2 * inv * t * controlX + t * t * endX) * 10) / 10,
    y: Math.round((inv * inv * y0 + 2 * inv * t * y1 + t * t * y2) * 10) / 10,
  };
};

// Tiny warm-yellow oval bulbs woven delicately along the vine
const YELLOW_LIGHTS: LightSpec[] = Array.from({ length: ARCH_COUNT }, (_, archIndex) =>
  [0.14, 0.31, 0.45, 0.55, 0.69, 0.86].map((t, stepIdx) => {
    const pt = getArchPoint(archIndex, t);
    const globalIdx = archIndex * 6 + stepIdx;
    return {
      x: pt.x,
      y: pt.y,
      delay: (globalIdx * 0.37) % 2.1,
      duration: 1.5 + (globalIdx % 4) * 0.35,
      drop: globalIdx % 2 === 0 ? 4.2 : 2.8,
      tilt: (t - 0.5) * 24,
      hasSparkle: globalIdx % 3 === 0,
    };
  })
).flat();

// Petite holly leaf & red berry clusters at arch peaks and gentle dips
const HOLLY_CLUSTERS: HollyClusterSpec[] = [
  ...Array.from({ length: ARCH_COUNT + 1 }, (_, i) => ({
    x: i * ARCH_WIDTH,
    y: 3.5,
    rotate: 0,
    scale: 0.72,
  })),
  ...Array.from({ length: ARCH_COUNT }, (_, i) => {
    const pt = getArchPoint(i, 0.5);
    return {
      x: pt.x,
      y: pt.y + 0.5,
      rotate: 0,
      scale: 0.64,
    };
  }),
];

// Fine side leaves tucked along the vine
const SIDE_LEAVES: HollyClusterSpec[] = Array.from({ length: ARCH_COUNT }, (_, i) => {
  const left = getArchPoint(i, 0.25);
  const right = getArchPoint(i, 0.75);
  return [
    { x: left.x, y: left.y, rotate: 16, scale: 0.55 },
    { x: right.x, y: right.y, rotate: -16, scale: 0.55 },
  ];
}).flat();

const WIRE_PATH = Array.from({ length: ARCH_COUNT }, (_, i) => {
  const x0 = i * ARCH_WIDTH;
  const cx = x0 + ARCH_WIDTH / 2;
  const x2 = x0 + ARCH_WIDTH;
  return i === 0 ? `M ${x0} 2.5 Q ${cx} 27 ${x2} 2.5` : `Q ${cx} 27 ${x2} 2.5`;
}).join(' ');

export function ChristmasLights({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const shouldReduceMotion = useReducedMotion();

  const wireColor = tone === 'dark' ? '#3B6351' : '#2D4A3E';
  const leafMain = tone === 'dark' ? '#3B6351' : '#2D4A3E';
  const leafAccent = tone === 'dark' ? '#4B7A65' : '#3A5F4F';
  const berryMain = tone === 'dark' ? '#EF4444' : '#8F1919';
  const berrySecondary = tone === 'dark' ? '#DC2626' : '#6B1111';

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden pointer-events-none select-none relative z-20 -mt-px"
    >
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="xMidYMin slice"
        className="w-full h-8 sm:h-10 block"
      >
        {/* Fine evergreen vine */}
        <path
          d={WIRE_PATH}
          fill="none"
          stroke={wireColor}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d={WIRE_PATH}
          fill="none"
          stroke="#D4AF37"
          strokeWidth="0.55"
          strokeDasharray="2.5 7"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Delicate side leaves */}
        {SIDE_LEAVES.map((leaf, i) => (
          <g
            key={`side-leaf-${i}`}
            transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rotate}) scale(${leaf.scale})`}
          >
            <path
              d="M 0 0 C -4 -4.5 -9.5 -3.5 -13 -0.5 C -8.5 2 -4.5 3.5 0 0 Z"
              fill={leafAccent}
              opacity="0.88"
            />
            <path
              d="M 0 0 C 4 -4.5 9.5 -3.5 13 -0.5 C 8.5 2 4.5 3.5 0 0 Z"
              fill={leafMain}
              opacity="0.88"
            />
          </g>
        ))}

        {/* Petite holly leaf & red berry clusters */}
        {HOLLY_CLUSTERS.map((cluster, i) => (
          <g
            key={`holly-${i}`}
            transform={`translate(${cluster.x}, ${cluster.y}) rotate(${cluster.rotate}) scale(${cluster.scale})`}
          >
            <path
              d="M -1 0 C -5 -5.5 -11 -5.5 -15 -1.5 C -12 0.5 -12 2 -15 3.5 C -9.5 4.5 -4.5 4.5 -1 1 Z"
              fill={leafMain}
            />
            <path
              d="M 1 0 C 5 -5.5 11 -5.5 15 -1.5 C 12 0.5 12 2 15 3.5 C 9.5 4.5 4.5 4.5 1 1 Z"
              fill={leafAccent}
            />
            <circle cx="0" cy="-1" r="2.3" fill={berryMain} />
            <circle cx="-2.2" cy="1.8" r="2" fill={berrySecondary} />
            <circle cx="2.2" cy="1.8" r="2" fill={berrySecondary} />
            <circle cx="-0.6" cy="-1.7" r="0.6" fill="#FFFBEB" opacity="0.75" />
          </g>
        ))}

        {/* Small twinkling warm-yellow oval bulbs */}
        {YELLOW_LIGHTS.map((light, index) => (
          <g
            key={`light-${index}`}
            transform={`translate(${light.x}, ${light.y + light.drop}) rotate(${light.tilt})`}
          >
            {/* Hairline brass drop */}
            <line
              x1={0}
              y1={-light.drop}
              x2={0}
              y2={-2.5}
              stroke="#A37B44"
              strokeWidth="0.6"
              opacity="0.75"
            />

            {/* Tiny brass socket */}
            <rect x={-1} y={-3.4} width={2} height={1.5} rx={0.4} fill="#8C6239" />

            {/* Twinkling warm-yellow oval glow halo */}
            <motion.ellipse
              cx={0}
              cy={0}
              rx={5.2}
              ry={6.8}
              fill="rgba(253, 224, 71, 0.62)"
              initial={{ opacity: 0.2, scale: 0.7 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 0.5, scale: 1 }
                  : {
                      opacity: [0.12, 0.92, 0.2, 0.78, 0.12],
                      scale: [0.65, 1.35, 0.75, 1.2, 0.65],
                    }
              }
              transition={{
                duration: light.duration,
                delay: light.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Small warm-yellow oval bulb */}
            <motion.ellipse
              cx={0}
              cy={0}
              rx={1.5}
              ry={2.6}
              fill="#FDE047"
              stroke="rgba(180, 120, 10, 0.22)"
              strokeWidth="0.4"
              initial={{ opacity: 0.4 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 0.95 }
                  : { opacity: [0.32, 1, 0.44, 0.96, 0.32] }
              }
              transition={{
                duration: light.duration,
                delay: light.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Bright warm-cream inner oval filament */}
            <motion.ellipse
              cx={-0.25}
              cy={-0.35}
              rx={0.55}
              ry={1.15}
              fill="#FFFDF5"
              initial={{ opacity: 0.5 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 0.9 }
                  : { opacity: [0.25, 1, 0.4, 1, 0.25] }
              }
              transition={{
                duration: light.duration,
                delay: light.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Delicate 4-point star sparkle on peak twinkle */}
            {light.hasSparkle && !shouldReduceMotion && (
              <motion.path
                d="M 0 -4.2 L 0.55 -0.55 L 4.2 0 L 0.55 0.55 L 0 4.2 L -0.55 0.55 L -4.2 0 L -0.55 -0.55 Z"
                fill="#FFFBEB"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{
                  opacity: [0, 0.95, 0, 0.6, 0],
                  scale: [0.4, 1.05, 0.45, 0.85, 0.4],
                }}
                transition={{
                  duration: light.duration,
                  delay: light.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HeroOrnaments() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none select-none hidden lg:block">
      {/* Left hanging delicate ornaments */}
      <motion.div
        className="absolute top-0 left-10 xl:left-20 origin-top"
        animate={shouldReduceMotion ? undefined : { rotate: [-1.4, 1.4, -1.4] }}
        transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width="68" height="135" viewBox="0 0 68 135" fill="none">
          <line x1="20" y1="0" x2="20" y2="74" stroke="#C69C4D" strokeWidth="0.8" strokeDasharray="2 2" />
          <rect x="17.5" y="72.5" width="5" height="4" rx="1" fill="#C69C4D" />
          <circle cx="20" cy="90" r="13" fill="#6B1111" />
          <circle cx="20" cy="90" r="12.5" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.55" />
          <path d="M 9 88 Q 20 94 31 88" stroke="#F3E5AB" strokeWidth="0.9" fill="none" opacity="0.7" />
          <circle cx="16" cy="84" r="2" fill="#FDFBF7" opacity="0.25" />

          <line x1="48" y1="0" x2="48" y2="42" stroke="#C69C4D" strokeWidth="0.8" strokeDasharray="2 2" />
          <rect x="46" y="40.5" width="4" height="3.5" rx="0.8" fill="#C69C4D" />
          <circle cx="48" cy="53" r="9" fill="#D4AF37" fillOpacity="0.9" />
          <circle cx="48" cy="53" r="8.5" stroke="#8C6239" strokeWidth="0.6" strokeOpacity="0.35" />
          <circle cx="45" cy="49.5" r="1.5" fill="#FFFFFF" opacity="0.45" />
        </svg>
      </motion.div>

      {/* Right hanging delicate ornaments */}
      <motion.div
        className="absolute top-0 right-10 xl:right-20 origin-top"
        animate={shouldReduceMotion ? undefined : { rotate: [1.3, -1.3, 1.3] }}
        transition={{ duration: 7.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width="68" height="135" viewBox="0 0 68 135" fill="none">
          <line x1="20" y1="0" x2="20" y2="45" stroke="#C69C4D" strokeWidth="0.8" strokeDasharray="2 2" />
          <rect x="18" y="43.5" width="4" height="3.5" rx="0.8" fill="#C69C4D" />
          <circle cx="20" cy="56" r="9" fill="#2D4A3E" />
          <circle cx="20" cy="56" r="8.5" stroke="#D4AF37" strokeWidth="0.7" strokeOpacity="0.5" />
          <circle cx="17" cy="52.5" r="1.4" fill="#FFFFFF" opacity="0.25" />

          <line x1="48" y1="0" x2="48" y2="80" stroke="#C69C4D" strokeWidth="0.8" strokeDasharray="2 2" />
          <rect x="45.5" y="78.5" width="5" height="4" rx="1" fill="#C69C4D" />
          <circle cx="48" cy="96" r="13" fill="#6B1111" />
          <circle cx="48" cy="96" r="12.5" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.55" />
          <path
            d="M 48 90 L 49.5 93.7 L 53.5 94 L 50.4 96.5 L 51.3 100.4 L 48 98.2 L 44.7 100.4 L 45.6 96.5 L 42.5 94 L 46.5 93.7 Z"
            fill="#F3E5AB"
            opacity="0.85"
          />
          <circle cx="44" cy="90" r="2" fill="#FDFBF7" opacity="0.22" />
        </svg>
      </motion.div>
    </div>
  );
}

export function HollySprig({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 24"
      className={`w-20 h-6 mx-auto ${className}`}
      fill="none"
    >
      <line x1="6" y1="12" x2="36" y2="12" stroke="#D4AF37" strokeWidth="0.7" strokeOpacity="0.5" />
      <line x1="64" y1="12" x2="94" y2="12" stroke="#D4AF37" strokeWidth="0.7" strokeOpacity="0.5" />

      <path
        d="M 47 12 C 42 7, 37 8, 34.5 11.5 C 37.5 14, 41.5 16, 47 12 Z"
        fill="#2D4A3E"
        fillOpacity="0.85"
      />
      <path
        d="M 53 12 C 58 7, 63 8, 65.5 11.5 C 62.5 14, 58.5 16, 53 12 Z"
        fill="#2D4A3E"
        fillOpacity="0.85"
      />

      <circle cx="50" cy="10.5" r="2.2" fill="#6B1111" />
      <circle cx="47.8" cy="13.8" r="2" fill="#8B1818" />
      <circle cx="52.2" cy="13.8" r="2" fill="#8B1818" />
      <circle cx="49.4" cy="9.9" r="0.6" fill="#FDFBF7" opacity="0.75" />
    </svg>
  );
}
