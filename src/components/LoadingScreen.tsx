import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export function LoadingScreen({ visible }: { visible: boolean }) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="dms-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.05 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] bg-[#050814] flex flex-col items-center justify-center px-6"
          aria-live="polite"
          aria-label="Loading DMS Solution"
        >
          <div className="relative flex flex-col items-center gap-6">
            <motion.div
              initial={prefersReduced ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="w-14 h-14 rounded-2xl border border-blue-500/40 bg-[#0A1128] flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,0.28)]"
            >
              <span className="font-display text-lg font-bold tracking-tight text-white">DMS</span>
            </motion.div>

            <div className="text-center space-y-1.5">
              <p className="font-display text-xl font-semibold tracking-tight text-white">
                DMS Solution
              </p>
              <p className="text-xs text-slate-400 tracking-wide">
                Turning Ideas Into Digital Solutions
              </p>
            </div>

            <div className="w-44 h-0.5 bg-slate-800/80 rounded-full overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{
                  repeat: Infinity,
                  duration: prefersReduced ? 2 : 1.15,
                  ease: 'easeInOut',
                }}
                className="w-1/2 h-full bg-gradient-to-r from-blue-600 via-cyan-400 to-violet-500"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
