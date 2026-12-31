import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { ALL_SIZES, formatPrice, type Garment, type SizeCode } from '../data/products';

interface ProductDetailModalProps {
  garment: Garment | null;
  initialSize: SizeCode;
  onClose: () => void;
  onAddToBag: (garment: Garment, size: SizeCode) => void;
  onDirectOrder: (garment: Garment, size: SizeCode) => void;
}

export function ProductDetailModal({
  garment,
  initialSize,
  onClose,
  onAddToBag,
  onDirectOrder,
}: ProductDetailModalProps) {
  const [size, setSize] = useState<SizeCode>(initialSize);

  useEffect(() => {
    setSize(initialSize);
  }, [initialSize, garment]);

  useEffect(() => {
    if (!garment) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [garment, onClose]);

  if (!garment) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#111111] border border-white/15 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche produit"
          className="absolute top-4 right-4 z-10 w-10 h-10 inline-flex items-center justify-center bg-[#0A0A0A]/80 text-[#F5F3EF] border border-white/15 hover:bg-[#0A0A0A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-[3/4] md:aspect-auto md:h-full bg-[#161616] overflow-hidden">
          <img
            src={garment.image}
            alt={garment.imageAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="p-6 md:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-[12px] text-[#A3A09A]">
              <span>{garment.category}</span>
              <span aria-hidden="true">·</span>
              <span>Réf. {garment.reference}</span>
              <span aria-hidden="true">·</span>
              <span>{garment.color}</span>
            </div>

            <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-5">
              <h2
                id="detail-modal-title"
                className="font-display text-3xl md:text-4xl font-medium text-[#F5F3EF] leading-tight"
              >
                {garment.name}
              </h2>
              <span className="text-xl font-medium text-[#F5F3EF] tabular-nums whitespace-nowrap">
                {formatPrice(garment.price)}
              </span>
            </div>

            <p className="text-[15px] text-[#CFCBC4] leading-relaxed">{garment.description}</p>

            <div className="space-y-2.5 text-[13px] pt-1">
              <div className="flex flex-col gap-0.5 border-b border-white/8 pb-2.5">
                <span className="text-[#A3A09A]">Composition</span>
                <span className="text-[#F5F3EF]">{garment.composition}</span>
              </div>
              <div className="flex flex-col gap-0.5 border-b border-white/8 pb-2.5">
                <span className="text-[#A3A09A]">Coupe & tombé</span>
                <span className="text-[#F5F3EF]">{garment.fit}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[#A3A09A]">Entretien</span>
                <span className="text-[#F5F3EF]">{garment.care}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#A3A09A]">Choisissez votre taille</span>
              <span className="text-[#F5F3EF] tabular-nums">Taille : {size}</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {ALL_SIZES.map((s) => {
                const available = garment.sizes[s];
                const active = s === size && available;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!available}
                    onClick={() => setSize(s)}
                    className={`min-h-[42px] text-[12px] font-medium transition-colors ${
                      !available
                        ? 'text-[#6A6762] line-through border border-white/8 bg-[#0D0D0D] cursor-not-allowed'
                        : active
                          ? 'bg-[#F5F3EF] text-[#0A0A0A] border border-[#F5F3EF] cursor-pointer'
                          : 'text-[#E5E2DC] border border-white/15 hover:border-[#F5F3EF]/60 cursor-pointer'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={!garment.sizes[size]}
                onClick={() => {
                  onAddToBag(garment, size);
                  onClose();
                }}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#F5F3EF] text-[#0A0A0A] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E5E2DC] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Ajouter au panier</span>
              </button>

              <button
                type="button"
                disabled={!garment.sizes[size]}
                onClick={() => {
                  onDirectOrder(garment, size);
                  onClose();
                }}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 border border-white/18 text-[#F5F3EF] text-[13px] tracking-[0.04em] hover:border-[#F5F3EF] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Commander directement</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
