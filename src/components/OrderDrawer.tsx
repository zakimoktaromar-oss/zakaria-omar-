import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { ALL_SIZES, formatPrice, type Garment, type SizeCode } from '../data/products';

export interface BagItem {
  key: string;
  garment: Garment;
  size: SizeCode;
  quantity: number;
}

export interface OrderRecord {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: 'Carte bancaire' | 'Paiement à la livraison';
  total: number;
  items: { name: string; size: SizeCode; quantity: number; price: number }[];
  createdAt: string;
}

type DrawerStep = 'cart' | 'details' | 'review' | 'confirmed';

interface OrderDrawerProps {
  open: boolean;
  items: BagItem[];
  initialStep?: 'cart' | 'details';
  defaultCustomer?: {
    fullName: string;
    phone: string;
  };
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onUpdateSize: (key: string, newSize: SizeCode) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onOrderComplete: (record: OrderRecord) => void;
}

const FREE_SHIPPING_THRESHOLD = 250;
const SHIPPING_FEE = 12;

const STEPS: { id: Exclude<DrawerStep, 'confirmed'>; label: string }[] = [
  { id: 'cart', label: '01. Panier' },
  { id: 'details', label: '02. Livraison' },
  { id: 'review', label: '03. Récapitulatif' },
];

export function OrderDrawer({
  open,
  items,
  initialStep = 'cart',
  defaultCustomer,
  onClose,
  onUpdateQty,
  onUpdateSize,
  onRemoveItem,
  onClearBag,
  onOrderComplete,
}: OrderDrawerProps) {
  const [step, setStep] = useState<DrawerStep>(initialStep);
  const [customerName, setCustomerName] = useState(defaultCustomer?.fullName ?? '');
  const [phone, setPhone] = useState(defaultCustomer?.phone ?? '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'Carte bancaire' | 'Paiement à la livraison'
  >('Carte bancaire');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (open) {
      setStep(items.length === 0 ? 'cart' : initialStep);
      setError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialStep]);

  useEffect(() => {
    if (defaultCustomer?.fullName && !customerName) {
      setCustomerName(defaultCustomer.fullName);
    }
    if (defaultCustomer?.phone && !phone) {
      setPhone(defaultCustomer.phone);
    }
  }, [defaultCustomer, customerName, phone]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleCloseDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!open) return null;

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.garment.price * item.quantity, 0);
  const shipping = items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCloseDrawer = () => {
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  const handleDetailsSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (items.length === 0) {
      setStep('cart');
      return;
    }

    if (!customerName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setError('Veuillez renseigner vos coordonnées complètes avant de passer au récapitulatif.');
      return;
    }

    setError('');
    setStep('review');
  };

  const handleConfirmOrder = () => {
    if (items.length === 0) return;

    const orderNumber = `MV-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: OrderRecord = {
      orderNumber,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      paymentMethod,
      total,
      items: items.map((item) => ({
        name: item.garment.name,
        size: item.size,
        quantity: item.quantity,
        price: item.garment.price,
      })),
      createdAt: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    };

    onOrderComplete(record);
    setConfirmedOrder(record);
    setStep('confirmed');
    onClearBag();
  };

  const headerTitle =
    step === 'confirmed'
      ? 'Commande confirmée'
      : step === 'review'
        ? 'Récapitulatif'
        : step === 'details'
          ? 'Livraison & paiement'
          : 'Votre panier';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Panier d'achat et récapitulatif de commande"
      onClick={handleCloseDrawer}
    >
      <div
        className="w-full max-w-lg h-full bg-[#0D0D0D] border-l border-white/12 flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 pt-5 pb-4 border-b border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#F5F3EF]">{headerTitle}</h2>
              {step !== 'confirmed' && items.length > 0 && (
                <p className="text-[12px] text-[#A3A09A] mt-0.5 tabular-nums">
                  {totalCount} article{totalCount > 1 ? 's' : ''} · Total {formatPrice(total)}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleCloseDrawer}
              aria-label="Fermer le panneau du panier"
              className="w-10 h-10 inline-flex items-center justify-center text-[#A3A09A] hover:text-[#F5F3EF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Indicator */}
          {step !== 'confirmed' && items.length > 0 && (
            <nav aria-label="Étapes de la commande" className="grid grid-cols-3 gap-2">
              {STEPS.map((s) => {
                const isActive = step === s.id;
                const stepOrder = ['cart', 'details', 'review'];
                const isReached = stepOrder.indexOf(step) >= stepOrder.indexOf(s.id);
                const canClick =
                  s.id === 'cart' ||
                  s.id === 'details' ||
                  (s.id === 'review' &&
                    customerName.trim() !== '' &&
                    phone.trim() !== '' &&
                    address.trim() !== '' &&
                    city.trim() !== '');

                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!canClick}
                    onClick={() => {
                      setError('');
                      setStep(s.id);
                    }}
                    className={`pb-2 text-left text-[12px] tracking-[0.03em] border-b transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF] ${
                      isActive
                        ? 'text-[#F5F3EF] border-[#F5F3EF] font-medium cursor-pointer'
                        : isReached
                          ? 'text-[#CFCBC4] border-white/35 hover:text-[#F5F3EF] cursor-pointer'
                          : canClick
                            ? 'text-[#A3A09A] border-white/10 hover:text-[#F5F3EF] cursor-pointer'
                            : 'text-[#6A6762] border-white/8 cursor-not-allowed'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6 animate-fade-in">
              <div className="border border-white/15 bg-[#121212] p-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-[13px] text-[#F5F3EF]">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Référence {confirmedOrder.orderNumber} enregistrée</span>
                </div>
                <p className="text-[14px] text-[#A3A09A] leading-relaxed">
                  Merci {confirmedOrder.customerName}. Votre commande est en cours de préparation
                  dans notre atelier parisien. Un récapitulatif complet est affiché ci-dessous.
                </p>
              </div>

              <div className="space-y-3 border-b border-white/10 pb-5">
                <h3 className="text-[12px] tracking-[0.06em] text-[#A3A09A]">
                  Coordonnées de livraison
                </h3>
                <p className="text-[14px] text-[#F5F3EF] leading-relaxed">
                  {confirmedOrder.customerName}
                  <br />
                  {confirmedOrder.address}, {confirmedOrder.city}
                  <br />
                  {confirmedOrder.phone}
                </p>
                <p className="text-[13px] text-[#A3A09A]">
                  Règlement : {confirmedOrder.paymentMethod} · {confirmedOrder.createdAt}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-[12px] tracking-[0.06em] text-[#A3A09A] mb-2">
                  Articles commandés
                </h3>
                {confirmedOrder.items.map((item, index) => (
                  <div
                    key={`${item.name}-${item.size}-${index}`}
                    className="flex items-center justify-between text-[14px]"
                  >
                    <span className="text-[#CFCBC4]">
                      {item.name} — Taille {item.size} × {item.quantity}
                    </span>
                    <span className="text-[#F5F3EF] tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[16px] font-medium">
                  <span className="text-[#F5F3EF]">Total TTC</span>
                  <span className="text-[#F5F3EF] tabular-nums">
                    {formatPrice(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full min-h-[46px] bg-[#F5F3EF] text-[#0A0A0A] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E5E2DC] transition-colors cursor-pointer"
              >
                Continuer la visite
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-4">
              <p className="font-display text-2xl text-[#F5F3EF]">Votre panier est vide</p>
              <p className="text-[14px] text-[#A3A09A] max-w-xs leading-relaxed">
                Sélectionnez vos pièces et leurs tailles depuis la galerie pour consulter le
                récapitulatif de votre commande.
              </p>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="mt-2 min-h-[44px] px-6 border border-white/20 text-[13px] text-[#F5F3EF] hover:border-[#F5F3EF] transition-colors cursor-pointer"
              >
                Découvrir la collection
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-6 animate-fade-in">
              {/* Free shipping progress */}
              <div className="space-y-2 pb-5 border-b border-white/10">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-[#A3A09A]">
                    {remainingForFreeShipping > 0
                      ? `Plus que ${formatPrice(remainingForFreeShipping)} pour la livraison offerte`
                      : 'Livraison express offerte incluse'}
                  </span>
                  <span className="text-[#F5F3EF] tabular-nums">{shippingProgress}%</span>
                </div>
                <div className="h-px w-full bg-white/12 overflow-hidden">
                  <div
                    className="h-full bg-[#F5F3EF] transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${shippingProgress / 100})` }}
                  />
                </div>
              </div>

              {/* Cart Items */}
              <div className="space-y-6">
                {items.map((item) => {
                  const availableSizes = ALL_SIZES.filter((s) => item.garment.sizes[s]);
                  return (
                    <div
                      key={item.key}
                      className="flex gap-4 pb-6 border-b border-white/10 last:border-b-0"
                    >
                      <div className="w-22 h-28 bg-[#161616] shrink-0 overflow-hidden">
                        <img
                          src={item.garment.image}
                          alt={item.garment.imageAlt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-xl text-[#F5F3EF] leading-snug">
                              {item.garment.name}
                            </h3>
                            <span className="text-[14px] font-medium text-[#F5F3EF] tabular-nums whitespace-nowrap">
                              {formatPrice(item.garment.price * item.quantity)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <span className="text-[12px] text-[#A3A09A] truncate">
                              {item.garment.color} · {formatPrice(item.garment.price)} / unité
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          {/* Inline Size Switcher */}
                          <label className="inline-flex items-center gap-2 text-[12px] text-[#A3A09A]">
                            <span>Taille</span>
                            <select
                              aria-label={`Modifier la taille de ${item.garment.name}`}
                              value={item.size}
                              onChange={(e) =>
                                onUpdateSize(item.key, e.target.value as SizeCode)
                              }
                              className="h-8 px-2 bg-[#141414] border border-white/18 text-[12px] text-[#F5F3EF] focus:outline-none focus:border-[#F5F3EF] cursor-pointer"
                            >
                              {availableSizes.map((s) => (
                                <option key={s} value={s} className="bg-[#0D0D0D]">
                                  {s}
                                </option>
                              ))}
                            </select>
                          </label>

                          {/* Quantity Stepper */}
                          <div className="inline-flex items-center border border-white/18">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label={`Diminuer la quantité de ${item.garment.name}`}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#E5E2DC] hover:bg-white/10 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span
                              aria-label={`Quantité ${item.quantity}`}
                              className="w-8 text-center text-[13px] tabular-nums text-[#F5F3EF]"
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label={`Augmenter la quantité de ${item.garment.name}`}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#E5E2DC] hover:bg-white/10 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Retirer ${item.garment.name} du panier`}
                            className="inline-flex items-center gap-1 text-[12px] text-[#A3A09A] hover:text-[#F5F3EF] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Retirer</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Totals Preview */}
              <div className="border-t border-white/10 pt-5 space-y-2.5 text-[14px]">
                <div className="flex items-center justify-between text-[#A3A09A]">
                  <span>Sous-total ({totalCount} article{totalCount > 1 ? 's' : ''})</span>
                  <span className="tabular-nums text-[#F5F3EF]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-[#A3A09A]">
                  <span>Livraison express</span>
                  <span className="tabular-nums text-[#F5F3EF]">
                    {shipping === 0 ? 'Offerte' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[16px] font-medium pt-3 border-t border-white/10">
                  <span className="text-[#F5F3EF]">Total estimé</span>
                  <span className="tabular-nums text-[#F5F3EF]">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          ) : step === 'details' ? (
            <form
              id="delivery-details-form"
              onSubmit={handleDetailsSubmit}
              noValidate
              className="space-y-5 animate-fade-in"
            >
              <p className="text-[13px] text-[#A3A09A] leading-relaxed">
                Indiquez vos coordonnées de livraison. Vous pourrez vérifier l’ensemble de votre
                panier et de vos informations à l’étape suivante avant validation définitive.
              </p>

              <div>
                <label htmlFor="order-name" className="block text-[12px] text-[#A3A09A] mb-1.5">
                  Nom complet
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Claire Laurent"
                  className="w-full min-h-[44px] px-3.5 bg-[#141414] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#6A6762] focus:outline-none focus:border-[#F5F3EF]"
                />
              </div>

              <div>
                <label htmlFor="order-phone" className="block text-[12px] text-[#A3A09A] mb-1.5">
                  Téléphone
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+33 6 12 34 56 78"
                  className="w-full min-h-[44px] px-3.5 bg-[#141414] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#6A6762] focus:outline-none focus:border-[#F5F3EF]"
                />
              </div>

              <div>
                <label htmlFor="order-address" className="block text-[12px] text-[#A3A09A] mb-1.5">
                  Adresse de livraison
                </label>
                <input
                  id="order-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="14 rue de Turenne"
                  className="w-full min-h-[44px] px-3.5 bg-[#141414] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#6A6762] focus:outline-none focus:border-[#F5F3EF]"
                />
              </div>

              <div>
                <label htmlFor="order-city" className="block text-[12px] text-[#A3A09A] mb-1.5">
                  Code postal & ville
                </label>
                <input
                  id="order-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="75004 Paris"
                  className="w-full min-h-[44px] px-3.5 bg-[#141414] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#6A6762] focus:outline-none focus:border-[#F5F3EF]"
                />
              </div>

              <fieldset className="space-y-2 pt-1">
                <legend className="text-[12px] text-[#A3A09A] mb-1">Mode de paiement</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(['Carte bancaire', 'Paiement à la livraison'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`min-h-[44px] px-3 text-[12px] font-medium border transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-[#F5F3EF] text-[#0A0A0A] border-[#F5F3EF]'
                          : 'text-[#CFCBC4] border-white/18 hover:border-white/45'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </fieldset>

              {error && (
                <p role="alert" className="text-[13px] text-[#E6B8B8]">
                  {error}
                </p>
              )}
            </form>
          ) : (
            /* Step 3: Pre-validation Summary ("Récapitulatif avant la validation") */
            <div className="space-y-6 animate-fade-in">
              <p className="text-[13px] text-[#A3A09A] leading-relaxed">
                Vérifiez vos articles, quantités et coordonnées avant de valider définitivement
                votre commande.
              </p>

              {/* Itemized Summary */}
              <div className="border border-white/12 bg-[#121212] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-[12px] tracking-[0.06em] text-[#A3A09A]">
                    Articles sélectionnés ({totalCount})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="text-[12px] text-[#F5F3EF] underline underline-offset-4 hover:text-[#D8D4CD] transition-colors cursor-pointer"
                  >
                    Modifier
                  </button>
                </div>

                <ul className="space-y-4">
                  {items.map((item) => (
                    <li key={item.key} className="flex items-center gap-3.5">
                      <div className="w-12 h-16 bg-[#181818] shrink-0 overflow-hidden">
                        <img
                          src={item.garment.image}
                          alt={item.garment.imageAlt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-lg text-[#F5F3EF] leading-tight truncate">
                          {item.garment.name}
                        </p>
                        <p className="text-[12px] text-[#A3A09A] tabular-nums mt-0.5">
                          Taille {item.size} · Qté {item.quantity} ×{' '}
                          {formatPrice(item.garment.price)}
                        </p>
                      </div>
                      <span className="text-[14px] text-[#F5F3EF] tabular-nums whitespace-nowrap">
                        {formatPrice(item.garment.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Delivery & Payment Summary */}
              <div className="border border-white/12 bg-[#121212] p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-[12px] tracking-[0.06em] text-[#A3A09A]">
                    Livraison & règlement
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className="text-[12px] text-[#F5F3EF] underline underline-offset-4 hover:text-[#D8D4CD] transition-colors cursor-pointer"
                  >
                    Modifier
                  </button>
                </div>
                <div className="text-[14px] text-[#F5F3EF] space-y-1 leading-relaxed">
                  <p>{customerName}</p>
                  <p className="text-[#CFCBC4]">
                    {address}, {city}
                  </p>
                  <p className="text-[#CFCBC4]">{phone}</p>
                </div>
                <p className="text-[12px] text-[#A3A09A] pt-2 border-t border-white/8">
                  Mode de règlement : <span className="text-[#F5F3EF]">{paymentMethod}</span>
                </p>
              </div>

              {/* Final Totals */}
              <div className="border-t border-white/10 pt-4 space-y-2.5 text-[14px]">
                <div className="flex items-center justify-between text-[#A3A09A]">
                  <span>Sous-total</span>
                  <span className="tabular-nums text-[#F5F3EF]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-[#A3A09A]">
                  <span>Livraison express</span>
                  <span className="tabular-nums text-[#F5F3EF]">
                    {shipping === 0 ? 'Offerte' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[17px] font-medium pt-3 border-t border-white/12">
                  <span className="text-[#F5F3EF]">Total TTC à régler</span>
                  <span className="tabular-nums text-[#F5F3EF]">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Drawer Footer Actions */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-6 py-4 border-t border-white/10 bg-[#0A0A0A] space-y-2.5">
            {step === 'cart' && (
              <>
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#F5F3EF] text-[#0A0A0A] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E5E2DC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EF]"
                >
                  <span>Continuer vers la livraison</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <div className="flex items-center justify-between text-[12px] text-[#A3A09A]">
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="hover:text-[#F5F3EF] transition-colors cursor-pointer"
                  >
                    Poursuivre mes achats
                  </button>
                  <button
                    type="button"
                    onClick={onClearBag}
                    className="hover:text-[#F5F3EF] transition-colors cursor-pointer"
                  >
                    Vider le panier
                  </button>
                </div>
              </>
            )}

            {step === 'details' && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('cart');
                  }}
                  className="min-h-[46px] px-4 inline-flex items-center justify-center gap-1.5 border border-white/18 text-[13px] text-[#F5F3EF] hover:border-[#F5F3EF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Panier</span>
                </button>
                <button
                  type="submit"
                  form="delivery-details-form"
                  className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#F5F3EF] text-[#0A0A0A] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E5E2DC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Voir le récapitulatif</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {step === 'review' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#F5F3EF] text-[#0A0A0A] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E5E2DC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EF]"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Valider la commande · {formatPrice(total)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="w-full text-center text-[12px] text-[#A3A09A] hover:text-[#F5F3EF] transition-colors cursor-pointer py-1"
                >
                  Revenir à mes coordonnées
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
