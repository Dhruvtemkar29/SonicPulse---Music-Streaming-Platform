import { motion } from 'framer-motion';

export default function EqualizerBars({ isPlaying, barCount = 4, className = '' }) {
  const heights = [0.4, 0.9, 0.6, 1, 0.5];

  return (
    <div className={`flex items-end gap-0.5 h-4 ${className}`} aria-hidden="true">
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-lime-500 dark:bg-lime-400"
          animate={
            isPlaying
              ? {
                  height: ['25%', `${heights[i % heights.length] * 100}%`, '30%'],
                }
              : { height: '25%' }
          }
          transition={
            isPlaying
              ? {
                  duration: 0.55 + i * 0.12,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
}
