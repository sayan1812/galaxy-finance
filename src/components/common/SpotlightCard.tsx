import React, { useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { GALAXY_SPRING } from '../../utils/motionPresets';

interface SpotlightCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderGlowColor?: string;
  hoverLift?: boolean;
  tapScale?: boolean;
  enableTilt?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(155, 232, 192, 0.14)',
  borderGlowColor = 'rgba(155, 232, 192, 0.36)',
  hoverLift = true,
  tapScale = false,
  enableTilt = true,
  onMouseMove,
  onMouseLeave,
  style,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24, mass: 0.6 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        cardRef.current.style.setProperty('--mouse-x', `${x}px`);
        cardRef.current.style.setProperty('--mouse-y', `${y}px`);

        // Subtle desktop-only micro-tilt (disabled on coarse touch devices & reduced motion)
        if (
          enableTilt &&
          !reduceMotion &&
          typeof window !== 'undefined' &&
          window.matchMedia('(hover: hover) and (pointer: fine)').matches
        ) {
          const nx = x / rect.width - 0.5;
          const ny = y / rect.height - 0.5;
          rawRotateY.set(nx * 3.2);
          rawRotateX.set(-ny * 3.2);
        }
      }
      onMouseMove?.(e);
    },
    [onMouseMove, enableTilt, reduceMotion, rawRotateX, rawRotateY]
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      rawRotateX.set(0);
      rawRotateY.set(0);
      onMouseLeave?.(e);
    },
    [onMouseLeave, rawRotateX, rawRotateY]
  );

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={hoverLift ? { y: -2 } : undefined}
      whileTap={tapScale ? { scale: 0.985 } : undefined}
      transition={GALAXY_SPRING}
      style={{
        transformPerspective: 900,
        rotateX: reduceMotion || !enableTilt ? 0 : rotateX,
        rotateY: reduceMotion || !enableTilt ? 0 : rotateY,
        ...style,
      }}
      className={`group/spotlight relative overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)] shadow-[var(--card-shadow)] backdrop-blur-xl transition-colors duration-200 hover:border-[var(--card-border-hover)] hover:shadow-[var(--card-shadow-hover)] ${className}`}
      {...rest}
    >
      {/* Pointer-following radial surface spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 z-0"
        style={{
          background: `radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${spotlightColor}, transparent 80%)`,
        }}
      />
      {/* Pointer-following radial border rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 z-0"
        style={{
          padding: '1px',
          background: `radial-gradient(320px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${borderGlowColor}, transparent 75%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      {children}
    </motion.div>
  );
};

export default SpotlightCard;
