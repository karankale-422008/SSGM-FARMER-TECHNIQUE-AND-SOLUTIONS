import { CheckCircle2, Droplets, Leaf, Sprout, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Language, Product } from '../data/products';

interface ProductModalProps {
  product: Product | null;
  lang: Language;
  onClose: () => void;
}

export function ProductModal({ product, lang, onClose }: ProductModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-700 transition hover:bg-emerald-900 hover:text-white"
          aria-label="Close product details"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-6 p-6 md:grid-cols-12 md:p-8">
          {/* Left: Product Image */}
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-xl border border-emerald-900/10 bg-[#f4f8f4] shadow-sm">
              <img
                src={product.image}
                alt={`${product.name.en} — SSGM Farmer Technique & Solutions`}
                className="aspect-square w-full object-cover"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {product.inFourInOneKit && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                  <Sprout className="h-3.5 w-3.5" />
                  {lang === 'mr' ? '४ इन १ किट समाविष्ट' : '4-in-1 Kit Member'}
                </span>
              )}
              {product.isResidueFree && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                  <Leaf className="h-3.5 w-3.5" />
                  {lang === 'mr' ? '१००% रेसिड्यु-फ्री' : '100% Residue Free'}
                </span>
              )}
            </div>
          </div>

          {/* Right: Product Details */}
          <div className="flex flex-col md:col-span-7">
            <div className="pr-10">
              <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                SSGM Farmer Technique &amp; Solutions
              </p>
              <h2
                id="product-modal-title"
                className="mt-1 text-2xl font-extrabold text-stone-900 sm:text-3xl"
              >
                {product.name[lang]}
              </h2>
              <p className="mt-1 text-sm font-medium text-stone-500">
                {lang === 'mr' ? product.name.en : product.name.mr} • {product.packing}
              </p>
              <p className="mt-1.5 inline-block rounded-lg bg-emerald-100 px-3 py-1 text-sm font-extrabold text-emerald-900">
                MRP ₹{product.mrp.toLocaleString('en-IN')}
              </p>
              <p className="mt-2 text-base font-medium text-emerald-800">
                {product.subtitle[lang]}
              </p>
            </div>

            {/* Dosage Box */}
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                <Droplets className="h-4 w-4 text-emerald-700" />
                {lang === 'mr' ? 'वापरण्याचे प्रमाण व पद्धत' : 'Recommended Dosage & Application'}
              </div>
              <p className="mt-1 text-xs font-semibold text-emerald-700">
                {product.applicationType[lang]}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed font-medium text-stone-800">
                {product.dosage[lang]}
              </p>
            </div>

            {/* Benefits */}
            <div className="mt-5">
              <h3 className="text-sm font-bold tracking-wide text-stone-900 uppercase">
                {lang === 'mr' ? 'मुख्य फायदे' : 'Key Benefits'}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {product.benefits[lang].map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Special Crop Notes if any */}
            {product.specialNotes && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <h3 className="text-xs font-bold tracking-wide text-amber-900 uppercase">
                  {lang === 'mr' ? 'विशेष पीक मार्गदर्शन' : 'Special Crop Schedule'}
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {product.specialNotes[lang].map((note, idx) => (
                    <li key={idx} className="text-sm leading-relaxed text-amber-950">
                      • {note}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommended Crops */}
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wide text-stone-500 uppercase">
                {lang === 'mr' ? 'शिफारस केलेली पिके' : 'Recommended Crops'}
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.crops[lang].map((crop, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-stone-100 pt-4">
              <button
                onClick={onClose}
                className="rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                {lang === 'mr' ? 'बंद करा' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
