import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Disc3 } from 'lucide-react';

export default function SplashScreen({ onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onComplete, 400);
    }, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-black via-[#040b14] to-[#061829] text-white px-6"
        >
          {/* Ambient glow */}
          <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-sky-500/25 blur-3xl" />
          <div className="pointer-events-none absolute h-64 w-64 translate-x-24 translate-y-16 rounded-full bg-sky-400/20 blur-3xl" />

          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="relative flex flex-col items-center text-center rounded-3xl border border-white/15 bg-white/5 px-10 py-12 backdrop-blur-2xl shadow-2xl"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-400 to-sky-600 text-black shadow-xl shadow-sky-400/25"
            >
              <Disc3 className="h-11 w-11" />
            </motion.div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white">
              SonicPulse
            </h1>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.25em] text-sky-400">
              Next-Gen Audio Experience
            </p>

            {/* 5-second progress bar */}
            <div className="mt-8 h-1.5 w-56 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 5, ease: 'linear' }}
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-sky-500"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setVisible(false);
                setTimeout(onComplete, 300);
              }}
              className="mt-5 text-[11px] font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Skip intro
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
