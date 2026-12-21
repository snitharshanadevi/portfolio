import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

interface CustomCursorProps {
  label: string | null;
}

export function CustomCursor({ label }: CustomCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = cursorRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });

        const onMove = (e: MouseEvent) => {
          xTo(e.clientX);
          yTo(e.clientY);
        };

        window.addEventListener('mousemove', onMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMove);
      });
    },
    { scope: cursorRef }
  );

  useGSAP(() => {
    const el = cursorRef.current;
    if (!el) return;

    if (label) {
      gsap.to(el, {
        scale: 1,
        opacity: 1,
        duration: 0.22,
        ease: 'power3.out',
      });
    } else {
      gsap.to(el, {
        scale: 0.4,
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
      });
    }
  }, [label]);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed top-0 left-0 z-50 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#4F46E5] text-white shadow-lg md:flex"
      style={{
        width: 76,
        height: 76,
        opacity: 0,
        transform: 'translate(-50%, -50%) scale(0.4)',
      }}
    >
      <span className="font-display text-xs font-semibold tracking-wide uppercase">
        {label ?? 'View'}
      </span>
    </div>
  );
}
