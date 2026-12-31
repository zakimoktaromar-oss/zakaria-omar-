import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, Check, ShoppingBag, X } from 'lucide-react';
import {
  ATELIER_PILLARS,
  CATEGORY_FILTERS,
  GARMENTS,
  HERO_IMAGE,
  formatPrice,
  type CategoryFilter,
  type Garment,
  type SizeCode,
} from './data/products';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { OrderDrawer, type BagItem, type OrderRecord } from './components/OrderDrawer';
import { RegistrationSection, type ClientProfile } from './components/RegistrationSection';

const STORAGE_KEYS = {
  bag: 'maison_vera_bag_v1',
  profile: 'maison_vera_client_v1',
  orders: 'maison_vera_orders_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Tout');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [bag, setBag] = useState<BagItem[]>(() => readStorage<BagItem[]>(STORAGE_KEYS.bag, []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInitialStep, setDrawerInitialStep] = useState<'cart' | 'details'>('cart');
  const [bagNotice, setBagNotice] = useState<{
    name: string;
    size: SizeCode;
    price: number;
  } | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const [detailState, setDetailState] = useState<{ garment: Garment; size: SizeCode } | null>(
    null,
  );

  const [clientProfile, setClientProfile] = useState<ClientProfile | null>(() =>
    readStorage<ClientProfile | null>(STORAGE_KEYS.profile, null),
  );

  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, []),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      if (clientProfile) {
        window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(clientProfile));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.profile);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [clientProfile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const filteredGarments = useMemo(() => {
    if (selectedCategory === 'Tout') return GARMENTS;
    return GARMENTS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag],
  );

  const addItemToBag = (garment: Garment, size: SizeCode) => {
    const key = `${garment.id}-${size}`;
    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { key, garment, size, quantity: 1 }];
    });
  };

  const handleAddToBag = (garment: Garment, size: SizeCode) => {
    addItemToBag(garment, size);
    setBagNotice({ name: garment.name, size, price: garment.price });
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setBagNotice(null);
    }, 4500);
  };

  const handleDirectOrder = (garment: Garment, size: SizeCode) => {
    addItemToBag(garment, size);
    setBagNotice(null);
    setDrawerInitialStep('details');
    setDrawerOpen(true);
  };

  const handleOpenCart = () => {
    setBagNotice(null);
    setDrawerInitialStep('cart');
    setDrawerOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleUpdateSize = (oldKey: string, newSize: SizeCode) => {
    setBag((prev) => {
      const target = prev.find((item) => item.key === oldKey);
      if (!target || target.size === newSize) return prev;
      const newKey = `${target.garment.id}-${newSize}`;
      const existing = prev.find((item) => item.key === newKey);
      if (existing) {
        return prev
          .filter((item) => item.key !== oldKey)
          .map((item) =>
            item.key === newKey
              ? { ...item, quantity: item.quantity + target.quantity }
              : item,
          );
      }
      return prev.map((item) =>
        item.key === oldKey ? { ...item, key: newKey, size: newSize } : item,
      );
    });
  };

  const handleRemoveItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearBag = () => {
    setBag([]);
  };

  const handleOrderComplete = (record: OrderRecord) => {
    setOrders((prev) => [record, ...prev]);
  };

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  return (
    <div id="accueil" className="min-h-screen bg-[#0A0A0A] text-[#F5F3EF] flex flex-col">
      <Header bagCount={bagCount} onOpenBag={handleOpenCart} />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          aria-label="Campagne principale"
          className="relative w-full min-h-[78vh] md:min-h-[82vh] flex items-end overflow-hidden bg-[#0E0E0E] border-b border-white/10"
        >
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Silhouette féminine en manteau long croisé noir en cachemire dans une architecture minimaliste sombre"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1B1B1B] via-[#0E0E0E] to-[#050505]" />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/50 to-[#0A0A0A]/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/80 via-[#0A0A0A]/25 to-transparent"
          />

          <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 md:px-10 py-14 md:py-20">
            <div className="max-w-2xl space-y-6">
              <p className="text-[12px] tracking-[0.12em] text-[#D8D4CD]">
                Collection Automne — Hiver · Paris
              </p>
              <h1
                className="font-display font-medium text-[#F5F3EF] leading-[1.04] text-balance"
                style={{ fontSize: 'clamp(2.65rem, 5.2vw, 4.75rem)' }}
              >
                L’allure essentielle, coupée dans le noir.
              </h1>
              <p className="text-[15px] md:text-[16px] text-[#CFCBC4] leading-relaxed max-w-lg">
                Des pièces de prêt-à-porter féminin aux lignes nettes, confectionnées en petites
                séries dans des matières naturelles choisies pour durer.
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <a
                  href="#collection"
                  className="min-h-[46px] px-7 inline-flex items-center gap-2.5 bg-[#F5F3EF] text-[#0A0A0A] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E5E2DC] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
                >
                  <span>Découvrir la galerie</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href="#inscription"
                  className="inline-flex items-center gap-1.5 text-[13px] tracking-[0.04em] text-[#F5F3EF] border-b border-[#F5F3EF]/50 pb-1 hover:border-[#F5F3EF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]"
                >
                  <span>Inscription client</span>
                  <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Collection Gallery Section */}
        <section
          id="collection"
          aria-labelledby="collection-title"
          className="max-w-[1360px] mx-auto px-6 md:px-10 py-20 md:py-28"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/10">
            <div className="space-y-3">
              <p className="text-[12px] tracking-[0.08em] text-[#A3A09A]">
                Vestiaire permanent · {filteredGarments.length} pièce
                {filteredGarments.length > 1 ? 's' : ''}
              </p>
              <h2
                id="collection-title"
                className="font-display text-4xl md:text-5xl font-medium text-[#F5F3EF] leading-[1.08]"
              >
                La galerie
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filtrer par catégorie"
              className="flex items-center gap-5 md:gap-7 overflow-x-auto pb-1"
            >
              {CATEGORY_FILTERS.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`pb-2 text-[13px] tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors border-b cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF] ${
                      active
                        ? 'text-[#F5F3EF] border-[#F5F3EF]'
                        : 'text-[#A3A09A] border-transparent hover:text-[#F5F3EF]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-10">
            {filteredGarments.map((garment) => (
              <ProductCard
                key={garment.id}
                garment={garment}
                onAddToBag={handleAddToBag}
                onDirectOrder={handleDirectOrder}
                onOpenDetail={(item, size) => setDetailState({ garment: item, size })}
              />
            ))}

            {selectedCategory === 'Tout' && (
              <aside className="flex flex-col justify-between p-8 md:p-10 bg-[#0D0D0D] border border-white/12 min-h-[420px]">
                <div className="space-y-4">
                  <p className="text-[12px] tracking-[0.08em] text-[#A3A09A]">
                    Cercle privé · Accès anticipé
                  </p>
                  <h3 className="font-display text-3xl md:text-4xl font-medium text-[#F5F3EF] leading-[1.1] text-balance">
                    Pièces numérotées & essayages sur mesure.
                  </h3>
                  <p className="text-[14px] text-[#A3A09A] leading-relaxed">
                    Inscrivez-vous sur notre liste cliente pour recevoir les dates de nos
                    prochaines présentations parisiennes et commander chaque nouvelle silhouette en
                    priorité.
                  </p>
                </div>

                <div className="pt-8 border-t border-white/10 space-y-4">
                  <div className="flex items-center justify-between text-[13px] text-[#A3A09A]">
                    <span>Livraison express</span>
                    <span className="text-[#F5F3EF]">Offerte dès 250 €</span>
                  </div>
                  <a
                    href="#inscription"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#F5F3EF]/40 text-[13px] font-medium tracking-[0.04em] text-[#F5F3EF] hover:bg-[#F5F3EF] hover:text-[#0A0A0A] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EF]"
                  >
                    <span>Créer mon compte client</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </aside>
            )}
          </div>
        </section>

        {/* Atelier Section */}
        <section
          id="atelier"
          aria-labelledby="atelier-title"
          className="bg-[#111111] border-t border-white/10"
        >
          <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-20 md:py-24">
            <div className="max-w-xl mb-14 space-y-3">
              <p className="text-[12px] tracking-[0.08em] text-[#A3A09A]">L’Atelier</p>
              <h2
                id="atelier-title"
                className="font-display text-3xl md:text-4xl font-medium text-[#F5F3EF] leading-[1.12] text-balance"
              >
                La rigueur du tailleur, la sobriété du quotidien.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 pt-8 border-t border-white/10">
              {ATELIER_PILLARS.map((pillar) => (
                <div key={pillar.number} className="space-y-3">
                  <span className="block text-[12px] text-[#A3A09A] tabular-nums">
                    {pillar.number}
                  </span>
                  <h3 className="font-display text-2xl font-medium text-[#F5F3EF]">
                    {pillar.title}
                  </h3>
                  <p className="text-[14px] text-[#A3A09A] leading-relaxed">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Client Registration Form on Black Background */}
        <RegistrationSection
          existingProfile={clientProfile}
          onRegister={(profile) => setClientProfile(profile)}
          onResetProfile={() => setClientProfile(null)}
        />
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-[#0A0A0A] py-14 border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-2">
            <p className="font-display text-2xl text-[#F5F3EF]">Maison Véra</p>
            <p className="text-[13px] text-[#A3A09A]">
              28 rue Vieille-du-Temple, 75004 Paris · bonjour@maisonvera.fr
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#A3A09A]">
            <a href="#collection" className="hover:text-[#F5F3EF] transition-colors">
              Collection
            </a>
            <a href="#atelier" className="hover:text-[#F5F3EF] transition-colors">
              L’Atelier
            </a>
            <a href="#inscription" className="hover:text-[#F5F3EF] transition-colors">
              Inscription
            </a>
            <button
              type="button"
              onClick={handleOpenCart}
              className="hover:text-[#F5F3EF] transition-colors cursor-pointer tabular-nums"
            >
              Panier ({bagCount})
            </button>
          </div>

          <p className="text-[12px] text-[#8C8881]">
            © 2026 Maison Véra. Tous droits réservés.
          </p>
        </div>
      </footer>

      {/* Non-intrusive Add-to-Bag Notification */}
      {bagNotice && !drawerOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 left-5 sm:left-auto sm:w-[380px] z-40 bg-[#121212] border border-white/20 p-4 flex items-center justify-between gap-4 shadow-2xl animate-fade-in"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[12px] text-[#F5F3EF]">
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Ajouté au panier</span>
            </div>
            <p className="text-[13px] text-[#A3A09A] truncate mt-0.5 tabular-nums">
              {bagNotice.name} · Taille {bagNotice.size} · {formatPrice(bagNotice.price)}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenCart}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 bg-[#F5F3EF] text-[#0A0A0A] text-[12px] font-medium hover:bg-[#E5E2DC] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Voir le panier</span>
            </button>
            <button
              type="button"
              onClick={() => setBagNotice(null)}
              aria-label="Fermer la notification"
              className="w-8 h-8 inline-flex items-center justify-center text-[#A3A09A] hover:text-[#F5F3EF] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Product Detail Quick View */}
      <ProductDetailModal
        garment={detailState?.garment ?? null}
        initialSize={detailState?.size ?? 'S'}
        onClose={() => setDetailState(null)}
        onAddToBag={handleAddToBag}
        onDirectOrder={handleDirectOrder}
      />

      {/* Slide-over Interactive Cart, Delivery & Pre-validation Summary Drawer */}
      <OrderDrawer
        open={drawerOpen}
        items={bag}
        initialStep={drawerInitialStep}
        defaultCustomer={
          clientProfile
            ? {
                fullName: `${clientProfile.firstName} ${clientProfile.lastName}`,
                phone: clientProfile.phone,
              }
            : undefined
        }
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onUpdateSize={handleUpdateSize}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
        onOrderComplete={handleOrderComplete}
      />
    </div>
  );
}
