export type Lang = 'en' | 'fr'

export const TRANSLATIONS = {
  en: {
    nav: {
      gear: 'My Gear',
      clips: 'Clips',
      contact: 'Work With Me',
    },
    theme: {
      toLight: 'Switch to light mode',
      toDark: 'Switch to dark mode',
    },
    hero: {
      tagline: 'PC builds, desk setups & clean tech videos on TikTok.',
      followFallback: 'Follow on TikTok',
      followersSuffix: 'followers',
      ctaContact: 'Work With Me',
    },
    gear: {
      title: 'My Gear',
      subtitle: 'Current hardware inside the rig and on the desk.',
      tabPc: 'PC Components',
      tabPeripherals: 'External Peripherals',
      copySpec: 'Copy spec',
      copyAll: 'Copy full list',
      copiedAll: 'List copied',
      copied: 'Copied',
      link: 'Link',
      disclosure:
        'Transparency: links marked Affiliate may earn a small commission at no extra cost. Sponsored gear is clearly badged.',
    },
    clips: {
      title: 'Featured Clips',
      subtitle: 'Recent build logs, desk tours, and sound tests on TikTok.',
      allVideos: 'All videos →',
      watch: 'Watch on TikTok',
    },
    mediaKit: {
      title: 'Collaboration Formats',
      meta: 'EN / FR · Turnaround 5–7 days · Usage rights on request',
    },
    contact: {
      title: 'Work With Me',
      subtitlePrefix:
        'Sponsorships, product reviews, affiliate partnerships, and setup features. Inquiries are sent directly to',
      successTitle: 'Inquiry sent',
      successDescPrefix:
        'Thanks for reaching out. Your message has been routed to',
      sendAnother: 'Send another message',
      nameLabel: 'Your name',
      namePlaceholder: 'Alex',
      emailLabel: 'Email',
      emailPlaceholder: 'brand@company.com',
      emailError: 'Please enter a valid email address.',
      botError: 'Please wait a moment before sending.',
      companyLabel: 'Brand / Company (optional)',
      companyPlaceholder: 'Hardware brand, agency...',
      messageLabel: 'Brief / Campaign details',
      messagePlaceholder:
        'Tell me about the product, timeline, and deliverables.',
      submit: 'Send inquiry',
      submitting: 'Sending...',
    },
    footer: {
      version: 'v4.1 · EN / FR',
    },
    lightbox: {
      close: 'Close',
      prev: 'Previous',
      next: 'Next',
    },
  },
  fr: {
    nav: {
      gear: 'Mon Matériel',
      clips: 'Clips',
      contact: 'Collaborations',
    },
    theme: {
      toLight: 'Passer en mode clair',
      toDark: 'Passer en mode sombre',
    },
    hero: {
      tagline: 'Montages PC, desk setups et vidéos tech épurées sur TikTok.',
      followFallback: 'Suivre sur TikTok',
      followersSuffix: 'abonnés',
      ctaContact: 'Collaborations',
    },
    gear: {
      title: 'Mon Matériel',
      subtitle: 'Les composants dans le PC et les périphériques sur le bureau.',
      tabPc: 'Composants PC',
      tabPeripherals: 'Périphériques',
      copySpec: 'Copier la spec',
      copyAll: 'Copier toute la liste',
      copiedAll: 'Liste copiée',
      copied: 'Copié',
      link: 'Lien',
      disclosure:
        'Transparence : les liens marqués Affiliate peuvent générer une petite commission sans surcoût. Le matériel sponsorisé est clairement indiqué.',
    },
    clips: {
      title: 'Clips à la une',
      subtitle: 'Derniers montages PC, desk tours et sound tests sur TikTok.',
      allVideos: 'Toutes les vidéos →',
      watch: 'Voir sur TikTok',
    },
    mediaKit: {
      title: 'Formats de collaboration',
      meta: 'EN / FR · Délai 5–7 jours · Droits d’usage sur demande',
    },
    contact: {
      title: 'Collaborations',
      subtitlePrefix:
        'Sponsoring, tests produits, affiliation et mises en avant de setup. Les demandes sont envoyées directement à',
      successTitle: 'Message envoyé',
      successDescPrefix:
        'Merci pour ton message. Il a bien été transmis à',
      sendAnother: 'Envoyer un autre message',
      nameLabel: 'Ton nom',
      namePlaceholder: 'Alex',
      emailLabel: 'Email',
      emailPlaceholder: 'marque@entreprise.com',
      emailError: 'Merci de saisir une adresse email valide.',
      botError: 'Patiente un instant avant d’envoyer.',
      companyLabel: 'Marque / Entreprise (optionnel)',
      companyPlaceholder: 'Marque hardware, agence...',
      messageLabel: 'Brief / Détails de la campagne',
      messagePlaceholder:
        'Parle-moi du produit, du timing et des livrables attendus.',
      submit: 'Envoyer la demande',
      submitting: 'Envoi...',
    },
    footer: {
      version: 'v4.1 · EN / FR',
    },
    lightbox: {
      close: 'Fermer',
      prev: 'Précédent',
      next: 'Suivant',
    },
  },
} as const