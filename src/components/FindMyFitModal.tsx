import { useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { recommendPakistaniSize } from '../lib/commerce/engine';
import type { SizeCode } from '../lib/commerce/types';

interface FindMyFitModalProps {
  open: boolean;
  onClose: () => void;
  onSelectSize: (size: SizeCode) => void;
}

export function FindMyFitModal({
  open,
  onClose,
  onSelectSize,
}: FindMyFitModalProps) {
  const [heightCm, setHeightCm] = useState(163);
  const [weightKg, setWeightKg] = useState(58);
  const [fitPreference, setFitPreference] = useState<'fitted' | 'regular' | 'relaxed'>('regular');

  if (!open) return null;

  const recommendation = recommendPakistaniSize({
    heightCm,
    weightKg,
    fitPreference,
  });

  const heightFeet = Math.floor(heightCm / 30.48);
  const heightInches = Math.round((heightCm / 2.54) % 12);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Find My Shalwar Kameez Fit"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#141414]/45 backdrop-blur-[2px]"
      />
      <div className="relative z-10 w-full max-w-lg bg-white border border-[#E4E4E7] shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-4">
          <div>
            <p className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Smart Fit Calculator
            </p>
            <h2 className="font-serif text-[26px] text-[#141414] mt-1">
              Find Your Shalwar Kameez Size
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fit calculator"
            className="p-1.5 text-[#52525B] hover:text-[#141414] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-[12.5px] mb-2">
              <span className="text-[#52525B]">Height</span>
              <span className="font-mono font-medium text-[#141414]">
                {heightCm} cm ({heightFeet}&apos;{heightInches}&quot;)
              </span>
            </div>
            <input
              type="range"
              min={145}
              max={185}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full accent-[#0F3D2E] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[12.5px] mb-2">
              <span className="text-[#52525B]">Weight</span>
              <span className="font-mono font-medium text-[#141414]">
                {weightKg} kg ({Math.round(weightKg * 2.205)} lbs)
              </span>
            </div>
            <input
              type="range"
              min={42}
              max={105}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-[#0F3D2E] cursor-pointer"
            />
          </div>

          <div>
            <p className="text-[12.5px] text-[#52525B] mb-2">Preferred Kameez Drape</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'fitted', label: 'Tailored' },
                  { id: 'regular', label: 'Classic Straight' },
                  { id: 'relaxed', label: 'Airy Relaxed' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFitPreference(opt.id)}
                  className={`py-2.5 px-3 border text-[11.5px] font-medium transition-colors cursor-pointer ${
                    fitPreference === opt.id
                      ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                      : 'bg-[#FAFAF9] text-[#52525B] border-[#E4E4E7] hover:border-[#0F3D2E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 bg-[#ECF3F0] border border-[#0F3D2E]/25 space-y-2">
          <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E]">
            {recommendation.confidenceLabel}
          </p>
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-serif text-[28px] text-[#141414]">
              Recommended Size: <span className="text-[#0F3D2E]">{recommendation.recommendedSize}</span>
            </p>
          </div>
          <p className="text-[12.5px] text-[#52525B]">{recommendation.explanation}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectSize(recommendation.recommendedSize);
            onClose();
          }}
          className="w-full h-12 bg-[#0F3D2E] text-white text-[11.5px] font-medium uppercase tracking-[0.18em] hover:bg-[#16523F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          Apply Size {recommendation.recommendedSize}
        </button>
      </div>
    </div>
  );
}
