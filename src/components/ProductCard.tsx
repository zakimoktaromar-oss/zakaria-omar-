import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ALL_SIZES, formatPrice, type Garment, type SizeCode } from '../data/products';

interface ProductCardProps {
  garment: Garment;
  onAddToBag: (garment: Garment, size: SizeCode) => void;
  onDirectOrder: (garment: Garment, size: SizeCode) => void;
  onOpenDetail: (garment: Garment, size: SizeCode) => void;
}

export function ProductCard({
  garment,
  onAddToBag,
  onDirectOrder,
  onOpenDetail,
}: ProductCardProps) {
  const firstAvailable = ALL_SIZES.find((size) => garment.sizes[size]) ?? 'M';
  const [selectedSize, setSelectedSize] = useState<SizeCode>(firstAvailable);
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    if (!garment.sizes[selectedSize]) return;
    onAddToBag(garment, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleDirectOrder = () => {
    if (!garment.sizes[selectedSize]) return;
    onDirectOrder(garment, selectedSize);
  };

  return (
    <article className="group flex flex-col h-full bg-[#111111] border border-white/10 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#161616]">
        <button
          type="button"
          onClick={() => onOpenDetail(garment, selectedSize)}
          aria-label={`Voir les détails de ${garment.name}`}
          className="block w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F5F3EF]"
        >
          {!imgFailed ? (
            <img
              src={garment.image}
              alt={garment.imageAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-gradient-to-b from-[#1C1C1C] to-[#111111]">
              <span className="font-display text-2xl text-[#F5F3EF] mb-2">{garment.name}</span>
              <span className="text-xs text-[#A3A09A]">{garment.fabric}</span>
            </div>
          )}
        </button>

        {garment.edition && (
          <span className="pointer-events-none absolute top-4 left-4 text-[11px] tracking-[0.06em] text-[#F5F3EF] bg-[#0A0A0A]/80 px-2.5 py-1 backdrop-blur-sm">
            {garment.edition}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5 gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[12px] text-[#A3A09A] mb-1">
              <span>{garment.category}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{garment.color}</span>
            </div>
            <h3 className="font-display text-2xl font-medium text-[#F5F3EF] leading-tight">
              <button
                type="button"
                onClick={() => onOpenDetail(garment, selectedSize)}
                className="text-left hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]/60"
              >
                {garment.name}
              </button>
            </h3>
          </div>
          <span className="text-[16px] font-medium text-[#F5F3EF] tabular-nums whitespace-nowrap shrink-0 pt-1">
            {formatPrice(garment.price)}
          </span>
        </div>

        <p className="text-[13px] text-[#A3A09A] leading-relaxed">{garment.fabric}</p>

        <div className="mt-auto pt-4 border-t border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-[#A3A09A]">Tailles disponibles</span>
            <span className="text-[12px] text-[#F5F3EF] tabular-nums">
              Sélection : {selectedSize}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={`Choisir une taille pour ${garment.name}`}
            className="grid grid-cols-5 gap-1.5"
          >
            {ALL_SIZES.map((size) => {
              const available = garment.sizes[size];
              const isSelected = selectedSize === size && available;
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={!available}
                  aria-label={
                    available ? `Taille ${size}, disponible` : `Taille ${size}, épuisée`
                  }
                  onClick={() => setSelectedSize(size)}
                  className={`min-h-[40px] text-[12px] font-medium tracking-[0.04em] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF] ${
                    !available
                      ? 'text-[#6A6762] line-through border border-white/8 bg-[#0D0D0D] cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#F5F3EF] text-[#0A0A0A] border border-[#F5F3EF] cursor-pointer'
                        : 'text-[#E5E2DC] border border-white/15 hover:border-[#F5F3EF]/60 cursor-pointer'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleAdd}
              className="w-full min-h-[44px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-[13px] font-medium tracking-[0.04em] bg-[#F5F3EF] text-[#0A0A0A] hover:bg-[#E5E2DC] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Ajouté au panier</span>
                </>
              ) : (
                <span>Ajouter au panier</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleDirectOrder}
              className="w-full py-1.5 inline-flex items-center justify-center gap-1.5 text-[12px] tracking-[0.04em] text-[#A3A09A] hover:text-[#F5F3EF] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]"
            >
              <span>Commander directement</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
