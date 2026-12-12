import React, { useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatter?: (val: number) => string;
  className?: string;
  prefix?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 500,
  formatter,
  className = '',
  prefix = '',
}) => {
  const safeValue =
    value === null || value === undefined || Number.isNaN(Number(value)) ? 0 : Number(value);

  const spring = useSpring(safeValue, {
    duration,
    bounce: 0,
  });

  useEffect(() => {
    spring.set(safeValue);
  }, [spring, safeValue]);

  const display = useTransform(spring, (latest) => {
    const safeNum = Number.isNaN(latest) ? 0 : latest;
    if (formatter) {
      return formatter(safeNum);
    }
    const isNegative = safeNum < 0;
    const rounded = Math.round(Math.abs(safeNum));
    return `${isNegative ? '-' : ''}${prefix}${rounded.toLocaleString('en-IN')}`;
  });

  return (
    <motion.span className={`inline-block transition-colors duration-300 ${className}`}>
      {display}
    </motion.span>
  );
};

export default AnimatedCounter;
