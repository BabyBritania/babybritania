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
  domain: 'babybritania.com',
  handle: 'Baby Britania',
  tagline: 'PC builds, desk setups & clean tech videos on TikTok.',
  location: 'Tech & Setup Creator',
  tiktok: {
    handle: '@baby.britania',
    url: 'https://www.tiktok.com/@baby.britania',
    followersCount: null as number | null,
    lastUpdated: '2026-12',
  },
  heroImage: {
    src: '/setup.jpg' as string | null,
    alt: 'Baby Britania desk setup',
    caption: {
      en: 'Main desk — full setup overview',
      fr: 'Bureau principal — vue d’ensemble du setup',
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
    src: '/setup-side.jpg',
    alt: 'Side angle of the desk setup',
    caption: {
      en: 'Side view — clean dark layout & lighting',
      fr: 'Profil — lumière discrète & cadrage propre',
    },
  },
  {
    id: 'rig',
    src: '/setup-rig.jpg',
    alt: 'PC case interior close-up',
    caption: {
      en: 'Rig interior — airflow & cable routing',
      fr: 'Intérieur PC — flux d’air & câbles rangés',
    },
  },
  {
    id: 'peripherals',
    src: '/setup-desk.jpg',
    alt: 'Keyboard and audio close-up',
    caption: {
      en: 'Peripherals — Hall effect board & mic arm',
      fr: 'Périphériques — clavier Hall effect & bras micro',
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
    thumbnail: '/clip-1.jpg',
  },
  {
    id: 'clip-2',
    title: 'Desk Tour: Zero Visible Cables',
    tag: 'Desk Tour',
    duration: '0:41',
    url: 'https://www.tiktok.com/@baby.britania',
    thumbnail: '/clip-2.jpg',
  },
  {
    id: 'clip-3',
    title: 'Hall Effect Keyboard Sound Test',
    tag: 'Review',
    duration: '0:28',
    url: 'https://www.tiktok.com/@baby.britania',
    thumbnail: '/clip-3.jpg',
  },
]

export const GEAR_ITEMS: GearItem[] = [
  // PC Components
  {
    id: 'cpu',
    category: 'pc',
    slot: 'CPU',
    name: 'AMD Ryzen 7 7800X3D',
    note: {
      en: 'PBO -20 CO · best 1% lows for competitive games.',
      fr: 'PBO -20 CO · excellents 1% lows en compétitif.',
    },
    badge: 'Daily',
    specCopy: 'CPU: AMD Ryzen 7 7800X3D (PBO -20 CO)',
    url: 'https://example.com',
  },
  {
    id: 'gpu',
    category: 'pc',
    slot: 'GPU',
    name: 'NVIDIA RTX 4070 Super',
    note: {
      en: 'Undervolted for quiet thermals during editing.',
      fr: 'Undervolté pour rester silencieux au montage.',
    },
    badge: 'Affiliate',
    specCopy: 'GPU: NVIDIA RTX 4070 Super',
    url: 'https://example.com',
  },
  {
    id: 'motherboard',
    category: 'pc',
    slot: 'Motherboard',
    name: 'B650 ATX Wi-Fi',
    note: {
      en: 'Clean VRM layout, BIOS updated for DDR5 EXPO.',
      fr: 'VRM propres, BIOS à jour pour la DDR5 EXPO.',
    },
    url: 'https://example.com',
  },
  {
    id: 'ram',
    category: 'pc',
    slot: 'RAM',
    name: '32GB DDR5 6000MHz',
    note: {
      en: 'CL30 EXPO profile enabled.',
      fr: 'Profil EXPO CL30 activé.',
    },
    specCopy: 'RAM: 32GB DDR5 6000MHz CL30',
    url: 'https://example.com',
  },

  // External Peripherals
  {
    id: 'monitor',
    category: 'peripherals',
    slot: 'Monitor',
    name: '27" OLED 240Hz',
    note: {
      en: 'HDR off for desktop, 240Hz + VRR in shooters.',
      fr: 'HDR coupé sur le bureau, 240Hz + VRR en FPS.',
    },
    specCopy: 'Monitor: 27" OLED 240Hz',
    url: 'https://example.com',
  },
  {
    id: 'keyboard',
    category: 'peripherals',
    slot: 'Keyboard',
    name: '60% Hall Effect Keyboard',
    note: {
      en: '0.1mm rapid trigger actuation.',
      fr: 'Activation rapid trigger à 0,1 mm.',
    },
    badge: 'Sponsor',
    specCopy: 'Keyboard: 60% Hall Effect (0.1mm RT)',
    url: 'https://example.com',
  },
  {
    id: 'mouse',
    category: 'peripherals',
    slot: 'Mouse',
    name: 'Wireless Lightweight Mouse',
    note: {
      en: '1600 DPI · 1000Hz polling.',
      fr: '1600 DPI · polling 1000Hz.',
    },
    url: 'https://example.com',
  },
  {
    id: 'audio',
    category: 'peripherals',
    slot: 'Mic / Audio',
    name: 'USB/XLR Desk Microphone',
    note: {
      en: 'Low-cut filter + boom arm out of frame.',
      fr: 'Coupe-bas actif + bras hors champ.',
    },
    url: 'https://example.com',
  },
]