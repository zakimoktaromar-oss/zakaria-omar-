import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
}

const NAV_LINKS = [
  { href: '#collection', label: 'Collection' },
  { href: '#atelier', label: "L'Atelier" },
  { href: '#inscription', label: 'Inscription' },
  { href: '#contact', label: 'Contact' },
];

export function Header({ bagCount, onOpenBag }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1360px] mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
        <a
          href="#accueil"
          className="font-display text-2xl font-medium tracking-[0.04em] text-[#F5F3EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]/60"
        >
          Maison Véra
        </a>

        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8 text-[13px] tracking-[0.04em] text-[#A3A09A]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#F5F3EF] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]/60"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Ouvrir le panier (${bagCount} article${bagCount > 1 ? 's' : ''})`}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-[13px] font-medium tracking-[0.02em] text-[#0A0A0A] bg-[#F5F3EF] hover:bg-[#E5E2DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Panier ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#F5F3EF] hover:bg-white/5 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F3EF]/60"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden border-t border-white/10 bg-[#0A0A0A] px-6 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 text-[15px] text-[#E5E2DC] border-b border-white/5 last:border-b-0 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
