import React, { useRef, useCallback } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { GALAXY_SPRING } from '../../utils/motionPresets';

interface SpotlightCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderGlowColor?: string;
  hoverLift?: boolean;
  tapScale?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(137, 215, 183, 0.14)',
  borderGlowColor = 'rgba(137, 215, 183, 0.38)',
  hoverLift = true,
  tapScale = false,
  onMouseMove,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        cardRef.current.style.setProperty('--mouse-x', `${x}px`);
        cardRef.current.style.setProperty('--mouse-y', `${y}px`);
      }
      if (onMouseMove) {
        onMouseMove(e);
      }
    },
    [onMouseMove]
  );

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      whileHover={hoverLift ? { y: -2 } : undefined}
      whileTap={tapScale ? { scale: 0.985 } : undefined}
      transition={GALAXY_SPRING}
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
