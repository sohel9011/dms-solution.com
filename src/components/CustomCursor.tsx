import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export function CustomCursor({ enabled }: { enabled: boolean }) {
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: -100,
    y: -100,
    active: false,
  });
  const [isPointerFine, setIsPointerFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setIsPointerFine(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsPointerFine(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!enabled || !isPointerFine || prefersReduced) return;

    let rafId = 0;
    const handleMove = (e: MouseEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const target = e.target as HTMLElement | null;
        const interactive = Boolean(
          target?.closest('a, button, input, textarea, select, [role="button"]')
        );
        setPos({ x: e.clientX, y: e.clientY, active: interactive });
      });
    };

    const handleLeave = () => setPos((prev) => ({ ...prev, x: -100, y: -100 }));

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, isPointerFine, prefersReduced]);

  if (!enabled || !isPointerFine || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[90] transition-transform duration-150 ease-out"
      style={{
        transform: `translate3d(${pos.x - 16}px, ${pos.y - 16}px, 0) scale(${
          pos.active ? 1.45 : 1
        })`,
      }}
    >
      <div
        className={`w-8 h-8 rounded-full border transition-colors duration-150 ${
          pos.active
            ? 'border-cyan-400/70 bg-blue-500/15'
            : 'border-blue-400/35 bg-blue-500/5'
        }`}
      />
    </div>
  );
}
