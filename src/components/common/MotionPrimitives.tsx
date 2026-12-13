import React from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
  type HTMLMotionProps,
} from 'framer-motion';
import { FERNLY_EASE_P4, FERNLY_EASE_OUT } from '../../utils/motionPresets';

interface RiseTitleProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
}

/**
 * Character-by-character rising reveal inside an overflow-hidden mask,
 * inspired by Fernly's kinetic display typography.
 */
export const RiseTitle: React.FC<RiseTitleProps> = ({
  text,
  className = '',
  as = 'h1',
}) => {
  const words = text.split(' ');
  let charIndex = 0;

  const content = (
    <>
      {words.map((word, wi) => (
        <span key={wi}>
          {wi > 0 ? ' ' : null}
          <span
            aria-hidden="true"
            className="inline-block overflow-hidden -mb-[0.08em] pb-[0.08em] align-top"
          >
            {[...word].map((char, ci) => {
              const i = charIndex++;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: '115%' }}
                  animate={{ y: '0%' }}
                  transition={{
                    duration: 0.85,
                    ease: FERNLY_EASE_P4,
                    delay: 0.04 + i * 0.022,
                  }}
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        </span>
      ))}
    </>
  );

  if (as === 'span') {
    return (
      <span aria-label={text} className={className}>
        {content}
      </span>
    );
  }
  if (as === 'h2') {
    return (
      <h2 aria-label={text} className={className}>
        {content}
      </h2>
    );
  }
  if (as === 'h3') {
    return (
      <h3 aria-label={text} className={className}>
        {content}
      </h3>
    );
  }
  return (
    <h1 aria-label={text} className={className}>
      {content}
    </h1>
  );
};

interface MagneticButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  strengthX?: number;
  strengthY?: number;
}

/**
 * Pointer-attracted button that glides toward the cursor and snaps back on release.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strengthX = 0.22,
  strengthY = 0.28,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });

  return (
    <motion.button
      style={{ x, y }}
      whileTap={{ scale: 0.97 }}
      onPointerMove={(e) => {
        if (!reduce && e.pointerType === 'mouse') {
          const rect = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - rect.left - rect.width / 2) * strengthX);
          my.set((e.clientY - rect.top - rect.height / 2) * strengthY);
        }
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        mx.set(0);
        my.set(0);
        onPointerLeave?.(e);
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
};

interface AnimatedProgressBarProps {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
  delay?: number;
}

/**
 * Smooth origin-left scaleX progress bar reveal.
 */
export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  percent,
  barClassName = 'bg-emerald-500',
  trackClassName = 'h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden',
  delay = 0.1,
}) => {
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent)) / 100;

  return (
    <div className={trackClassName}>
      <motion.div
        initial={reduce ? { scaleX: clamped } : { scaleX: 0 }}
        whileInView={{ scaleX: clamped }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reduce ? 0 : 0.78, ease: FERNLY_EASE_OUT, delay: reduce ? 0 : delay }}
        className={`h-full w-full origin-left rounded-full ${barClassName}`}
      />
    </div>
  );
};
