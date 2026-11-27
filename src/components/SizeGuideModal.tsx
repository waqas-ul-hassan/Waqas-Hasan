import { useState } from 'react';
import { Ruler, X } from 'lucide-react';
import type { SizeMeasurement } from '../lib/commerce/types';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  measurements: SizeMeasurement[];
  productTitle: string;
}

export function SizeGuideModal({
  open,
  onClose,
  measurements,
  productTitle,
}: SizeGuideModalProps) {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  if (!open) return null;

  const formatMeasure = (cm: number) => {
    if (unit === 'cm') return `${cm} cm`;
    return `${(cm / 2.54).toFixed(1)}"`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Shalwar Kameez Size Guide"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#141414]/45 backdrop-blur-[2px]"
      />
      <div className="relative z-10 w-full max-w-2xl bg-white border border-[#E4E4E7] shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-4">
          <div>
            <p className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#0F3D2E] flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5" />
              Brand Studio Atelier Fit Chart
            </p>
            <h2 className="font-serif text-[26px] text-[#141414] mt-1">
              Shalwar Kameez Size Guide
            </h2>
            <p className="text-[12.5px] text-[#52525B] mt-0.5">{productTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1.5 text-[#52525B] hover:text-[#141414] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-[12.5px] text-[#52525B]">
            Garment measurements for standard Pakistani Women’s Shalwar Kameez.
          </p>
          <div className="inline-flex border border-[#E4E4E7] bg-[#FAFAF9]">
            <button
              type="button"
              onClick={() => setUnit('in')}
              className={`px-3 py-1 text-[11px] font-mono cursor-pointer ${
                unit === 'in'
                  ? 'bg-[#0F3D2E] text-white'
                  : 'text-[#52525B] hover:text-[#141414]'
              }`}
            >
              Inches
            </button>
            <button
              type="button"
              onClick={() => setUnit('cm')}
              className={`px-3 py-1 text-[11px] font-mono cursor-pointer ${
                unit === 'cm'
                  ? 'bg-[#0F3D2E] text-white'
                  : 'text-[#52525B] hover:text-[#141414]'
              }`}
            >
              CM
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E4E4E7]">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#ECF3F0] text-[#0F3D2E] font-mono text-[10.5px] uppercase tracking-[0.14em]">
                <th className="py-3 px-4 border-b border-[#E4E4E7]">Size</th>
                <th className="py-3 px-4 border-b border-[#E4E4E7]">Chest</th>
                <th className="py-3 px-4 border-b border-[#E4E4E7]">Waist</th>
                <th className="py-3 px-4 border-b border-[#E4E4E7]">Hip</th>
                <th className="py-3 px-4 border-b border-[#E4E4E7]">Kameez Length</th>
                <th className="py-3 px-4 border-b border-[#E4E4E7]">Shalwar Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {measurements.map((row) => (
                <tr key={row.size} className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-mono font-medium text-[#141414]">
                    {row.size}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#52525B] tabular-nums">
                    {formatMeasure(row.chestCm)}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#52525B] tabular-nums">
                    {formatMeasure(row.waistCm)}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#52525B] tabular-nums">
                    {formatMeasure(row.hipCm)}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#52525B] tabular-nums">
                    {formatMeasure(row.shirtLengthCm)}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#52525B] tabular-nums">
                    {formatMeasure(row.shalwarLengthCm)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-[#FAFAF9] border border-[#E4E4E7] text-[12.5px] text-[#52525B] leading-relaxed">
          <strong className="text-[#141414]">Atelier Tip:</strong> Between two sizes?
          Size up for airy lawn drape or choose an Unstitched 3-Piece Shalwar Kameez
          with Custom Atelier Stitching for exact personal measurements.
        </div>
      </div>
    </div>
  );
}
