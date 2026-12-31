export type SizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL';

export type CategoryFilter = 'Tout' | 'Manteaux' | 'Robes' | 'Tailleurs' | 'Maille' | 'Pantalons';

export interface Garment {
  id: string;
  reference: string;
  name: string;
  category: Exclude<CategoryFilter, 'Tout'>;
  fabric: string;
  color: string;
  price: number;
  image: string;
  imageAlt: string;
  description: string;
  composition: string;
  care: string;
  fit: string;
  sizes: Record<SizeCode, boolean>;
  edition?: string;
}

export const ALL_SIZES: SizeCode[] = ['XS', 'S', 'M', 'L', 'XL'];

export const CATEGORY_FILTERS: CategoryFilter[] = [
  'Tout',
  'Manteaux',
  'Robes',
  'Tailleurs',
  'Maille',
  'Pantalons',
];

export const HERO_IMAGE = '/src/assets/images/hero_campaign_1798748858543.jpg';

export const GARMENTS: Garment[] = [
  {
    id: 'manteau-solene',
    reference: 'MV-2601',
    name: 'Manteau Solène',
    category: 'Manteaux',
    fabric: 'Cachemire & Laine vierge',
    color: 'Noir profond',
    price: 690,
    image: '/src/assets/images/garment_manteau_noir_1798748859435.jpg',
    imageAlt: 'Manteau long croisé noir en cachemire et laine vierge porté sur fond anthracite',
    description:
      'Un manteau long à double boutonnage taillé dans un drap de laine vierge et cachemire italien. Épaule nette, tombé droit et revers généreux pour une silhouette architecturale.',
    composition: '80 % laine vierge, 20 % cachemire · Doublure cupro 100 %',
    care: 'Nettoyage à sec délicat uniquement',
    fit: 'Coupe droite légèrement cintrée. Prenez votre taille habituelle.',
    sizes: {
      XS: true,
      S: true,
      M: true,
      L: true,
      XL: false,
    },
    edition: 'Pièce signature',
  },
  {
    id: 'robe-celeste',
    reference: 'MV-2602',
    name: 'Robe Céleste',
    category: 'Robes',
    fabric: 'Soie satinée',
    color: 'Champagne ivoire',
    price: 420,
    image: '/src/assets/images/garment_robe_soie_1798748859666.jpg',
    imageAlt: 'Robe longue fluide en satin de soie ivoire champagne portée sur fond noir mat',
    description:
      'Robe nuisette longue coupée dans le biais pour épouser délicatement le mouvement. Bretelles spaghetti réglables et décolleté subtil en V pour le soir comme sous un blazer.',
    composition: '100 % soie de mûrier 22 mommes',
    care: 'Lavage à la main à froid ou pressing soie',
    fit: 'Tombé fluide en biais. Entre deux tailles, privilégiez la taille supérieure.',
    sizes: {
      XS: true,
      S: true,
      M: true,
      L: false,
      XL: true,
    },
    edition: 'Édition limitée',
  },
  {
    id: 'blazer-alma',
    reference: 'MV-2603',
    name: 'Blazer Alma',
    category: 'Tailleurs',
    fabric: 'Laine vierge peignée',
    color: 'Anthracite',
    price: 480,
    image: '/src/assets/images/garment_blazer_laine_1798748860364.jpg',
    imageAlt: 'Blazer structuré anthracite en laine vierge à épaules nettes sur fond noir mat',
    description:
      'Veste de tailleur à boutonnage simple, épaules structurées à la main et taille subtilement marquée. Finie avec des boutons en corne teintée et des poches à rabat.',
    composition: '100 % laine vierge Super 120s · Doublure viscose',
    care: 'Brossage doux et nettoyage à sec',
    fit: 'Coupe ajustée aux épaules. Longueur mi-hanche.',
    sizes: {
      XS: true,
      S: true,
      M: true,
      L: true,
      XL: true,
    },
  },
  {
    id: 'pull-ines',
    reference: 'MV-2604',
    name: 'Pull Inès',
    category: 'Maille',
    fabric: 'Laine mérinos extra-fine',
    color: 'Écru naturel',
    price: 260,
    image: '/src/assets/images/garment_pull_merinos_1798748860676.jpg',
    imageAlt: 'Pull à col roulé en côtes anglaises écru en laine mérinos sur pantalon tailleur noir',
    description:
      'Maille épaisse tricotée en côtes anglaises généreuses à partir de fils mérinos certifiés. Col roulé souple qui tient parfaitement sa tenue sans serrer.',
    composition: '100 % laine mérinos extra-fine',
    care: 'Lavage à la main à froid, séchage à plat',
    fit: 'Coupe légèrement ample pour un porté rentré ou lâché.',
    sizes: {
      XS: false,
      S: true,
      M: true,
      L: true,
      XL: true,
    },
  },
  {
    id: 'pantalon-marceau',
    reference: 'MV-2605',
    name: 'Pantalon Marceau',
    category: 'Pantalons',
    fabric: 'Flanelle de laine',
    color: 'Noir fusain',
    price: 310,
    image: '/src/assets/images/garment_pantalon_plisse_1798748861159.jpg',
    imageAlt: 'Pantalon large taille haute à doubles plis noir fusain sur fond anthracite',
    description:
      'Pantalon ample taille haute structuré par de profonds plis avant qui allongent la jambe. Ceinture intérieure façonnée et fermeture crochet discrète.',
    composition: '98 % laine vierge, 2 % élasthanne',
    care: 'Nettoyage à sec recommandé',
    fit: 'Taille haute marquée, jambe large longue. Retouches ourlet offertes.',
    sizes: {
      XS: true,
      S: true,
      M: false,
      L: true,
      XL: true,
    },
  },
];

export const ATELIER_PILLARS = [
  {
    number: '01.',
    title: 'Coupe parisienne',
    description:
      'Chaque patron est dessiné et essayé dans notre atelier du Marais afin d’offrir un tombé net et une aisance durable.',
  },
  {
    number: '02.',
    title: 'Matières nobles',
    description:
      'Laine vierge Super 120s, cachemire peigné et soie de mûrier sélectionnés auprès de filatures européennes familiales.',
  },
  {
    number: '03.',
    title: 'Service direct',
    description:
      'Expédition offerte dès 250 € sous 24 heures, retours sous 30 jours et paiement sécurisé ou à la livraison.',
  },
];

export const formatPrice = (price: number): string => {
  return `${price.toLocaleString('fr-FR')} €`;
};
