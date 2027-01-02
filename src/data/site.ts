export interface LocalizedText {
  en: string
  fr: string
}

export interface GearItem {
  id: string
  category: 'pc' | 'peripherals'
  slot: string
  name: string
  note?: string | LocalizedText
  badge?: 'Affiliate' | 'Sponsor' | 'Daily'
  specCopy?: string
  url: string
  image?: string
}

export interface GalleryPhoto {
  id: string
  src: string
  alt: string
  caption: string | LocalizedText
}

export interface TikTokClip {
  id: string
  title: string
  tag: string
  duration: string
  url: string
  thumbnail?: string
}

export interface MediaKitFormat {
  id: string
  label: LocalizedText
  detail: LocalizedText
}

export const SITE_CONFIG = {
  domain: '@baby.britania',
  handle: 'Baby Britania',
  tagline: {
    en: 'French tech & setup creator. Sharing my custom PC build, clean desk setups, and honest gear reviews on TikTok.',
    fr: 'Créateur tech & setup français. Je partage mon PC custom, mon bureau et mes avis matos sur TikTok.',
  } satisfies LocalizedText,
  location: {
    en: 'Tech & Setup Creator',
    fr: 'Créateur Tech & Setup',
  } satisfies LocalizedText,
  setupNote: {
    en: 'Last tweak (12/2026): tidied cable routing behind the PSU shroud.',
    fr: 'Dernier ajustement (12/2026) : passages câbles repris derrière le cache alim.',
  } satisfies LocalizedText,
  showClips: false,
  tiktok: {
    handle: '@baby.britania',
    url: 'https://www.tiktok.com/@baby.britania',
    followersCount: null as number | null,
    lastUpdated: '2026-12',
  },
  heroImage: {
    src: '/setup.webp' as string | null,
    alt: 'Baby Britania setup',
    caption: {
      en: 'Main desk — warm wood & black under the lightbar',
      fr: 'Bureau principal — bois sombre & noir sous la lightbar',
    },
  },
  contactEmail: 'lecorroncevan@gmail.com',
  formspreeId: 'mbgybzvz',
}

export const MEDIA_KIT_FORMATS: MediaKitFormat[] = [
  {
    id: 'build',
    label: { en: 'Dedicated Build / Review', fr: 'Vidéo Build / Test dédiée' },
    detail: {
      en: '30–60s vertical · Hook & clean B-roll',
      fr: '30–60s vertical · Hook & B-roll soigné',
    },
  },
  {
    id: 'sound',
    label: { en: 'Sound Test / Feature', fr: 'Sound Test / Mise en avant' },
    detail: {
      en: '15–30s · Peripherals & desk shots',
      fr: '15–30s · Périphériques & plans bureau',
    },
  },
  {
    id: 'integration',
    label: { en: 'Setup Integration', fr: 'Intégration Setup' },
    detail: {
      en: 'Organic mention + pinned link in bio',
      fr: 'Mention naturelle + lien épinglé en bio',
    },
  },
]

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'wide',
    src: '/close-up-gear.webp',
    alt: 'Close-up of the keyboard and mouse',
    caption: {
      en: 'Desk cam angle — switch sound tests & keycap reflections',
      fr: 'Angle cam — tests sonores des switches & reflets keycaps',
    },
  },
  {
    id: 'rig',
    src: '/pc.webp',
    alt: 'PC case interior close-up',
    caption: {
      en: 'Inside the A3 — airflow kept quiet on long edits',
      fr: 'Dans le A3 — flux d’air tenu discret sur les longs montages',
    },
  },
  {
    id: 'peripherals',
    src: '/screen.webp',
    alt: 'Close-up of the AOC Q27G42ZE monitor',
    caption: {
      en: 'Color check — dialing contrast before exporting',
      fr: 'Contrôle couleur — contraste calé avant export',
    },
  },
]

export const TIKTOK_CLIPS: TikTokClip[] = [
  {
    id: 'clip-1',
    title: 'Full Blackout PC Build in 60s',
    tag: 'PC Build',
    duration: '0:54',
    url: 'https://www.tiktok.com/@baby.britania',
    thumbnail: '/clip-1.webp',
  },
  {
    id: 'clip-2',
    title: 'Desk Tour: Zero Visible Cables',
    tag: 'Desk Tour',
    duration: '0:41',
    url: 'https://www.tiktok.com/@baby.britania',
    thumbnail: '/clip-2.webp',
  },
  {
    id: 'clip-3',
    title: 'Hall Effect Keyboard Sound Test',
    tag: 'Review',
    duration: '0:28',
    url: 'https://www.tiktok.com/@baby.britania',
    thumbnail: '/clip-3.webp',
  },
]

export const GEAR_ITEMS: GearItem[] = [
  // PC Components
  {
    id: 'cpu',
    category: 'pc',
    slot: 'CPU',
    name: 'AMD Ryzen 7 5700X (8-Core)',
    note: {
      en: '8 cores / 16 threads · solid AM4 efficiency.',
      fr: '8 cœurs / 16 threads · très efficace sur AM4.',
    },
    badge: 'Daily',
    specCopy: 'CPU: AMD Ryzen 7 5700X (8-Core)',
    url: 'https://www.amazon.fr/s?k=AMD+Ryzen+7+5700X',
    image: '/gear/cpu-5700x.webp',
  },
  {
    id: 'gpu',
    category: 'pc',
    slot: 'GPU',
    name: 'AMD Radeon RX 9060 XT 16GB',
    note: {
      en: '16GB VRAM for gaming & video editing.',
      fr: '16 Go de VRAM pour le jeu et le montage.',
    },
    badge: 'Daily',
    specCopy: 'GPU: AMD Radeon RX 9060 XT 16GB VRAM',
    url: 'https://www.amazon.fr/s?k=AMD+Radeon+RX+9060+XT+16GB',
    image: '/gear/gpu-9060xt.webp',
  },
  {
    id: 'motherboard',
    category: 'pc',
    slot: 'Motherboard',
    name: 'MSI B550M PRO-VDH',
    note: {
      en: 'Micro-ATX AM4 motherboard.',
      fr: 'Carte mère AM4 au format Micro-ATX.',
    },
    specCopy: 'Motherboard: MSI B550M PRO-VDH',
    url: 'https://www.amazon.fr/s?k=MSI+B550M+PRO-VDH',
    image: '/gear/mobo-b550m.webp',
  },
  {
    id: 'ram',
    category: 'pc',
    slot: 'RAM',
    name: '16GB DDR4 Corsair Vengeance',
    note: {
      en: 'Dual-channel DDR4 memory.',
      fr: 'Mémoire DDR4 en dual-channel.',
    },
    specCopy: 'RAM: 16GB DDR4 Corsair Vengeance',
    url: 'https://www.amazon.fr/s?k=Corsair+Vengeance+16GB+DDR4',
    image: '/gear/ram-corsair.webp',
  },
  {
    id: 'storage',
    category: 'pc',
    slot: 'Storage',
    name: '1TB Kingston NVMe SSD',
    note: {
      en: 'Fast boot & project files.',
      fr: 'Démarrage rapide & fichiers de projets.',
    },
    specCopy: 'Storage: 1TB Kingston NVMe SSD',
    url: 'https://www.amazon.fr/s?k=Kingston+1TB+NVMe+SSD',
    image: '/gear/ssd-kingston.webp',
  },
  {
    id: 'cooler',
    category: 'pc',
    slot: 'CPU Cooler',
    name: 'Thermalright Assassin X 120 R SE Plus',
    note: {
      en: 'Quiet & clean air cooling.',
      fr: 'Refroidissement air silencieux et sobre.',
    },
    specCopy: 'Cooler: Thermalright Assassin X 120 R SE Plus',
    url: 'https://www.amazon.fr/s?k=Thermalright+Assassin+X+120+R+SE+Plus',
    image: '/gear/cooler-assassin.webp',
  },
  {
    id: 'psu',
    category: 'pc',
    slot: 'PSU',
    name: 'Corsair RM750e (750W)',
    note: {
      en: 'Fully modular power supply.',
      fr: 'Alimentation entièrement modulaire.',
    },
    specCopy: 'PSU: Corsair RM750e 750W',
    url: 'https://www.amazon.fr/s?k=Corsair+RM750e',
    image: '/gear/psu-rm750e.webp',
  },
  {
    id: 'case',
    category: 'pc',
    slot: 'Case',
    name: 'Lian Li A3-mATX Wood Edition (Black)',
    note: {
      en: 'Compact mATX case with dark wood front panel.',
      fr: 'Boîtier mATX compact avec façade en bois foncé.',
    },
    specCopy: 'Case: Lian Li A3-mATX Wood Edition (Black)',
    url: 'https://www.amazon.fr/s?k=Lian+Li+A3+mATX+Wood+Black',
    image: '/gear/case-lian-li-a3.webp',
  },

  // External Peripherals & Desk
  {
    id: 'monitor',
    category: 'peripherals',
    slot: 'Monitor',
    name: 'AOC Q27G42ZE',
    note: {
      en: '27" QHD high-refresh main display.',
      fr: 'Écran principal 27" QHD haute fréquence.',
    },
    badge: 'Daily',
    specCopy: 'Monitor: AOC Q27G42ZE',
    url: 'https://www.amazon.fr/s?k=AOC+Q27G42ZE',
    image: '/gear/monitor-aoc.webp',
  },
  {
    id: 'laptop',
    category: 'peripherals',
    slot: 'Laptop',
    name: 'MacBook Air M4 (16GB RAM)',
    note: {
      en: 'Editing, studying & mobile workflow.',
      fr: 'Montage, cours et mobilité.',
    },
    badge: 'Daily',
    specCopy: 'Laptop: MacBook Air M4 16GB',
    url: 'https://www.amazon.fr/s?k=MacBook+Air+M4+16Go',
    image: '/gear/macbook-m4.webp',
  },
  {
    id: 'keyboard',
    category: 'peripherals',
    slot: 'Keyboard',
    name: 'Royal Kludge M70',
    note: {
      en: 'Clean compact wireless mechanical keyboard.',
      fr: 'Clavier mécanique sans fil compact.',
    },
    badge: 'Daily',
    specCopy: 'Keyboard: Royal Kludge M70',
    url: 'https://www.amazon.fr/s?k=Royal+Kludge+M70',
    image: '/gear/rk-m70.webp',
  },
  {
    id: 'mouse',
    category: 'peripherals',
    slot: 'Mouse',
    name: 'Keychron M3',
    note: {
      en: 'Lightweight wireless mouse.',
      fr: 'Souris sans fil légère.',
    },
    specCopy: 'Mouse: Keychron M3',
    url: 'https://www.amazon.fr/s?k=Keychron+M3',
    image: '/gear/keychron-m3.webp',
  },
  {
    id: 'headset',
    category: 'peripherals',
    slot: 'Headset',
    name: 'SteelSeries Arctis Nova 5 Wireless',
    note: {
      en: 'Gaming & daily wireless audio.',
      fr: 'Audio sans fil jeu & quotidien.',
    },
    specCopy: 'Headset: SteelSeries Arctis Nova 5 Wireless',
    url: 'https://www.amazon.fr/s?k=SteelSeries+Arctis+Nova+5+Wireless',
    image: '/gear/arctis-nova5.webp',
  },
  {
    id: 'audio-interface',
    category: 'peripherals',
    slot: 'Audio Interface',
    name: 'Focusrite Scarlett 2i2',
    note: {
      en: 'Clean XLR preamp & monitoring.',
      fr: 'Préampli XLR propre & monitoring.',
    },
    specCopy: 'Audio Interface: Focusrite Scarlett 2i2',
    url: 'https://www.amazon.fr/s?k=Focusrite+Scarlett+2i2',
    image: '/gear/scarlett-2i2.webp',
  },
  {
    id: 'lightbar',
    category: 'peripherals',
    slot: 'Monitor Light',
    name: 'Quntis Lightbar',
    note: {
      en: 'Zero screen glare for night sessions.',
      fr: 'Zéro reflet sur l’écran le soir.',
    },
    specCopy: 'Monitor Light: Quntis Lightbar',
    url: 'https://www.amazon.fr/s?k=Quntis+Lightbar',
    image: '/gear/quntis-lightbar.webp',
  },
  {
    id: 'led-strip',
    category: 'peripherals',
    slot: 'Desk Lighting',
    name: 'Govee LED Strip',
    note: {
      en: 'Ambient backlight behind the desk.',
      fr: 'Éclairage d’ambiance derrière le bureau.',
    },
    specCopy: 'Desk Lighting: Govee LED Strip',
    url: 'https://www.amazon.fr/s?k=Govee+LED+Strip',
    image: '/gear/govee-strip.webp',
  },
  {
    id: 'floor-lamp',
    category: 'peripherals',
    slot: 'Floor Lamp',
    name: 'Govee Floor Lamp',
    note: {
      en: 'Vertical corner lighting for videos.',
      fr: 'Éclairage d’angle vertical pour les vidéos.',
    },
    specCopy: 'Floor Lamp: Govee Floor Lamp',
    url: 'https://www.amazon.fr/s?k=Govee+Floor+Lamp',
    image: '/gear/govee-floor.webp',
  },
  {
    id: 'key-light',
    category: 'peripherals',
    slot: 'Video Light',
    name: 'Ulanzi K20',
    note: {
      en: 'Compact fill/key light for setup shots.',
      fr: 'Lumière d’appoint compacte pour les plans setup.',
    },
    specCopy: 'Video Light: Ulanzi K20',
    url: 'https://www.amazon.fr/s?k=Ulanzi+K20',
    image: '/gear/ulanzi-k20.webp',
  },
  {
    id: 'drawers',
    category: 'peripherals',
    slot: 'Desk Drawers',
    name: 'IKEA Alex Drawers',
    note: {
      en: 'Storage & clean desk base.',
      fr: 'Rangement & base du bureau.',
    },
    specCopy: 'Desk Drawers: IKEA Alex',
    url: 'https://www.ikea.com/fr/fr/search/?q=ALEX',
    image: '/gear/ikea-alex.webp',
  },
  {
    id: 'countertop',
    category: 'peripherals',
    slot: 'Desk Top',
    name: 'IKEA Ekbacken Countertop',
    note: {
      en: 'Long clean workspace.',
      fr: 'Grand plan de travail épuré.',
    },
    specCopy: 'Desk Top: IKEA Ekbacken',
    url: 'https://www.ikea.com/fr/fr/search/?q=EKBACKEN',
    image: '/gear/ikea-ekbacken.webp',
  },
]