import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Brand Studio — Editorial Motion Primitives
 * Built on MIT-licensed `motion/react` (inspired by copy-paste registry architecture).
 * Strictly GPU-composited (`transform`, `opacity`), zero scroll-jacking, and
 * 100% respectful of `prefers-reduced-motion`.
 */

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Hairline 2px Botanical Emerald scroll progress indicator anchored under the sticky header.
 */
export function EditorialScrollProgress() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-testid="editorial-scroll-progress"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="h-[2px] w-full bg-[#0F3D2E] pointer-events-none"
    />
  );
}

/**
 * Masked architectural upward reveal for luxury editorial headings & blocks.
 * Resilient to hash-anchor navigation (e.g. /#lookbook): immediately marks elements
 * visible if they are at or above the current viewport scroll position.
 */
interface EditorialRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function EditorialReveal({
  children,
  delay = 0,
  className = '',
}: EditorialRevealProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [forceVisible, setForceVisible] = useState(false);

  useEffect(() => {
    const checkPosition = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Reveal immediately if element is above viewport or intersecting viewport
      if (rect.top <= window.innerHeight + 40) {
        setForceVisible(true);
      }
    };
    checkPosition();
    const raf = window.requestAnimationFrame(checkPosition);
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('hashchange', checkPosition);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('hashchange', checkPosition);
    };
  }, []);

  if (prefersReduced || forceVisible) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      onViewportEnter={() => setForceVisible(true)}
      transition={{ duration: 0.45, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle scroll-linked parallax wrapper for editorial lookbook imagery.
 * Automatically disables transform offset when reduced motion is preferred.
 */
interface EditorialParallaxProps {
  children: ReactNode;
  offsetPx?: number;
  className?: string;
}

export function EditorialParallax({
  children,
  offsetPx = 18,
  className = '',
}: EditorialParallaxProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [offsetPx, -offsetPx]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Quiet, pause-on-hover editorial ticker for atelier promises.
 * Renders a crisp static single-row strip when `prefers-reduced-motion` is enabled.
 */
interface AtelierTickerProps {
  items: readonly string[];
}

export function AtelierTicker({ items }: AtelierTickerProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div
        data-testid="atelier-ticker"
        className="bg-[#0F3D2E] text-[#ECF3F0] border-y border-[#0F3D2E] py-3 px-4 overflow-x-auto no-scrollbar"
      >
        <div className="mx-auto max-w-[1440px] flex items-center justify-center gap-6 text-[10.5px] font-mono uppercase tracking-[0.2em] whitespace-nowrap">
          {items.map((item) => (
            <span key={item} className="inline-flex items-center gap-6">
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="atelier-ticker"
      aria-label="Brand Studio Atelier Highlights"
      className="group relative overflow-hidden bg-[#0F3D2E] text-[#ECF3F0] py-3 select-none"
    >
      <div className="flex w-max animate-[brand-marquee_34s_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
        {[0, 1].map((dupIdx) => (
          <div
            key={dupIdx}
            aria-hidden={dupIdx === 1}
            className="flex items-center shrink-0"
          >
            {items.map((item) => (
              <span
                key={`${dupIdx}-${item}`}
                className="inline-flex items-center text-[10.5px] font-mono uppercase tracking-[0.22em] whitespace-nowrap"
              >
                <span className="px-6">{item}</span>
                <span className="w-1 h-1 rounded-full bg-[#ECF3F0]/45" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
