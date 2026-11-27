import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from './BrandMark';

const STORAGE_KEY = 'brand_studio_intro_seen_v1';

export function CinematicIntro() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' || params.get('skipIntro') === '1') {
      return false;
    }
    try {
      return !window.sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
      setVisible(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [visible]);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          onClick={dismiss}
          className="fixed inset-0 z-50 bg-[#FAFAF9] flex flex-col items-center justify-center px-6 cursor-pointer"
          aria-label="Brand Studio — Women's Shalwar Kameez"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            <BrandMark size="lg" align="center" />
            <div className="mt-6 w-12 h-[1px] bg-[#0F3D2E]/40" />
            <p className="mt-4 text-[11px] font-mono uppercase tracking-[0.28em] text-[#52525B]">
              Pakistani Women’s Shalwar Kameez
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
