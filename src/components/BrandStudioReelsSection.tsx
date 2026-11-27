import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_STUDIO_REELS } from '../lib/commerce/catalog';
import { useCatalog } from '../lib/commerce/useCatalog';
import { formatMoney } from '../lib/commerce/engine';
import { useVideoAvailable } from '../lib/commerce/useVideoAvailable';
import { useStore } from '../store/useStore';
import type { BrandStudioReelItem } from '../lib/commerce/types';

function ReelCardMedia({ reel }: { reel: BrandStudioReelItem }) {
  const { canPlayVideo } = useVideoAvailable(reel.videoSrc);

  if (canPlayVideo && reel.videoSrc) {
    return (
      <video
        src={reel.videoSrc}
        poster={reel.image.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        style={{ objectPosition: reel.image.focalPoint ?? '50% 18%' }}
      />
    );
  }

  return (
    <img
      src={reel.image.src}
      alt={reel.image.alt}
      style={{ objectPosition: reel.image.focalPoint ?? '50% 18%' }}
      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
  );
}

interface CinemaModalProps {
  activeIndex: number;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
}

function ReelCinemaModal({
  activeIndex,
  onClose,
  onSelectIndex,
}: CinemaModalProps) {
  const catalog = useCatalog();
  const currency = useStore((s) => s.currency);
  const addToCart = useStore((s) => s.addToCart);

  const reel = BRAND_STUDIO_REELS[activeIndex];
  const product = catalog.find((p) => p.slug === reel.productSlug);
  const defaultSize = product?.wearType === 'unstitched' ? 'UNSTITCHED' : 'M';

  const { canPlayVideo } = useVideoAvailable(reel.videoSrc);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    setPlaying(true);
  }, [activeIndex]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
  }, [muted, activeIndex]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [playing, activeIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % BRAND_STUDIO_REELS.length);
      }
      if (e.key === 'ArrowLeft') {
        onSelectIndex(
          (activeIndex - 1 + BRAND_STUDIO_REELS.length) % BRAND_STUDIO_REELS.length
        );
      }
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, onClose, onSelectIndex]);

  const handlePrev = () =>
    onSelectIndex(
      (activeIndex - 1 + BRAND_STUDIO_REELS.length) % BRAND_STUDIO_REELS.length
    );

  const handleNext = () =>
    onSelectIndex((activeIndex + 1) % BRAND_STUDIO_REELS.length);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Brand Studio Reel: ${reel.title}`}
      data-testid="reel-cinema-modal"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#141414]/82 backdrop-blur-sm"
      />

      {/* Previous Reel Arrow (Desktop) */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous reel"
        className="hidden sm:flex relative z-10 mr-4 w-11 h-11 items-center justify-center bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* 9:16 Vertical Cinema Frame (Meta/Reels Safe-Zone Discipline) */}
      <motion.div
        key={reel.id}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.25 }}
        className="relative z-10 w-full max-w-[410px] aspect-[9/16] max-h-[90vh] bg-[#141414] overflow-hidden border border-white/15 shadow-2xl flex flex-col justify-between"
      >
        {/* Background Media Layer */}
        <div className="absolute inset-0">
          {canPlayVideo && reel.videoSrc ? (
            <video
              ref={videoRef}
              src={reel.videoSrc}
              poster={reel.image.src}
              autoPlay
              muted={muted}
              loop
              playsInline
              className="w-full h-full object-cover"
              style={{ objectPosition: reel.image.focalPoint ?? '50% 18%' }}
            />
          ) : (
            <img
              src={reel.image.src}
              alt={reel.image.alt}
              style={{ objectPosition: reel.image.focalPoint ?? '50% 18%' }}
              className={`w-full h-full object-cover transition-transform duration-[4500ms] ease-out ${
                playing ? 'scale-[1.06]' : 'scale-100'
              }`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#141414]/65 via-transparent via-45% to-[#141414]/92" />
        </div>

        {/* Top Safe-Zone Header */}
        <div className="relative z-10 p-4 space-y-3">
          {/* Progress Dots */}
          <div className="grid grid-cols-4 gap-1.5">
            {BRAND_STUDIO_REELS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`View reel ${idx + 1}: ${item.title}`}
                onClick={() => onSelectIndex(idx)}
                className={`h-1 transition-colors cursor-pointer ${
                  idx === activeIndex ? 'bg-white' : 'bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-[#0F3D2E] text-white text-[9.5px] font-mono uppercase tracking-[0.16em]">
                {reel.tag}
              </span>
              <span className="px-2 py-1 bg-[#141414]/70 text-[10px] font-mono text-white border border-white/15">
                {activeIndex + 1} / {BRAND_STUDIO_REELS.length} · {reel.duration}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close cinema reel"
              className="w-8 h-8 bg-[#141414]/70 text-white hover:bg-[#141414] border border-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Rail Playback & Audio Controls (Clear of Subject Face) */}
        <div className="relative z-10 self-end pr-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause reel' : 'Play reel'}
            className="w-10 h-10 bg-[#141414]/70 hover:bg-[#141414] text-white border border-white/20 flex items-center justify-center cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute reel' : 'Mute reel'}
            className="w-10 h-10 bg-[#141414]/70 hover:bg-[#141414] text-white border border-white/20 flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Mobile Prev/Next inside right rail */}
          <div className="flex sm:hidden flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous reel"
              className="w-10 h-10 bg-[#141414]/70 text-white border border-white/20 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next reel"
              className="w-10 h-10 bg-[#141414]/70 text-white border border-white/20 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Safe-Zone Pinned "Shop This Shalwar Kameez" Bar */}
        <div className="relative z-10 p-4 space-y-3">
          <div className="text-white">
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#ECF3F0]">
              Brand Studio · #StyledByBrandStudio
            </p>
            <h3 className="font-serif text-[22px] leading-tight mt-0.5">
              {reel.title}
            </h3>
            <p className="text-[12px] text-white/80 mt-0.5">{reel.subtitle}</p>
          </div>

          {product && (
            <div className="bg-white p-3 border border-[#E4E4E7] flex items-center gap-3">
              <img
                src={product.colorways[0].images[0].src}
                alt={product.title}
                className="w-12 h-16 object-cover bg-[#F4F4F5] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-mono uppercase text-[#0F3D2E] truncate">
                  Shop This Shalwar Kameez
                </p>
                <p className="font-serif text-[14.5px] text-[#141414] truncate">
                  {product.title}
                </p>
                <p className="font-mono text-[12px] font-medium text-[#141414] tabular-nums">
                  {formatMoney(product.pricePkr, currency)}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    addToCart(product, reel.colorName, defaultSize, {
                      quantity: 1,
                      stitchingOption:
                        product.wearType === 'unstitched'
                          ? 'unstitched'
                          : undefined,
                    });
                  }}
                  className="h-8 px-3 bg-[#0F3D2E] text-white text-[10px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShoppingBag className="w-3 h-3" />
                  Add
                </button>
                <Link
                  to={`/product/${product.slug}`}
                  onClick={onClose}
                  className="h-7 px-3 border border-[#E4E4E7] text-[#141414] hover:border-[#0F3D2E] hover:text-[#0F3D2E] text-[9.5px] font-mono uppercase tracking-[0.12em] inline-flex items-center justify-center"
                >
                  Details
                </Link>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Next Reel Arrow (Desktop) */}
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next reel"
        className="hidden sm:flex relative z-10 ml-4 w-11 h-11 items-center justify-center bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

export function BrandStudioReelsSection() {
  const catalog = useCatalog();
  const currency = useStore((s) => s.currency);
  const addToCart = useStore((s) => s.addToCart);
  const [activeReelIdx, setActiveReelIdx] = useState<number | null>(null);

  return (
    <section
      aria-labelledby="reels-heading"
      className="py-16 lg:py-22 bg-white border-y border-[#E4E4E7]"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0F3D2E]">
              In-Motion Drape Cinema · 9:16 Reels
            </p>
            <h2
              id="reels-heading"
              className="mt-2 font-serif text-[32px] sm:text-[40px] leading-[1.1] text-[#141414]"
            >
              Brand Studio Shalwar Kameez Reels
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#0F3D2E] hover:text-[#16523F]"
          >
            Explore All Suits
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BRAND_STUDIO_REELS.map((reel, idx) => {
            const product = catalog.find((p) => p.slug === reel.productSlug);
            const defaultSize =
              product?.wearType === 'unstitched' ? 'UNSTITCHED' : 'M';

            return (
              <motion.div
                key={reel.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="group relative flex flex-col border border-[#E4E4E7] bg-[#FAFAF9] overflow-hidden hover:border-[#0F3D2E]/45 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setActiveReelIdx(idx)}
                  aria-label={`Watch ${reel.title} cinema reel`}
                  data-testid={`reel-card-${idx}`}
                  className="relative aspect-[9/14] overflow-hidden bg-[#F4F4F5] block w-full text-left cursor-pointer"
                >
                  <ReelCardMedia reel={reel} />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-white/95 text-[#0F3D2E] text-[9.5px] font-mono uppercase tracking-[0.16em] border border-[#E4E4E7]">
                      {reel.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#141414]/80 text-white text-[10px] font-mono">
                      <Play className="w-2.5 h-2.5 fill-current" />
                      {reel.duration}
                    </span>
                  </div>

                  {/* Subtle center cinema play indicator on hover */}
                  <span className="absolute inset-0 flex items-center justify-center bg-[#141414]/0 group-hover:bg-[#141414]/20 transition-colors">
                    <span className="w-12 h-12 rounded-full bg-white/90 text-[#0F3D2E] flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all shadow-md">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </span>
                </button>

                <div className="p-4 bg-white flex flex-col justify-between gap-3 flex-1">
                  <div>
                    <Link
                      to={`/product/${reel.productSlug}`}
                      className="font-serif text-[19px] leading-snug text-[#141414] hover:text-[#0F3D2E] transition-colors"
                    >
                      {reel.title}
                    </Link>
                    <p className="mt-1 text-[12px] text-[#52525B]">{reel.subtitle}</p>
                  </div>

                  {product && (
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F4F4F5]">
                      <span className="font-mono text-[13px] font-medium text-[#141414] tabular-nums">
                        {formatMoney(product.pricePkr, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(product, reel.colorName, defaultSize, {
                            quantity: 1,
                            stitchingOption:
                              product.wearType === 'unstitched'
                                ? 'unstitched'
                                : undefined,
                          })
                        }
                        className="h-8 px-3 bg-[#0F3D2E] text-white text-[10px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        Shop Look
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {activeReelIdx !== null && (
          <ReelCinemaModal
            activeIndex={activeReelIdx}
            onClose={() => setActiveReelIdx(null)}
            onSelectIndex={(next) => setActiveReelIdx(next)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
