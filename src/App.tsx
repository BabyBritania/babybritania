import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Languages,
  Mail,
  Moon,
  Send,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'
import {
  GALLERY_PHOTOS,
  GEAR_ITEMS,
  MEDIA_KIT_FORMATS,
  SITE_CONFIG,
  TIKTOK_CLIPS,
  type GalleryPhoto,
  type GearItem,
  type LocalizedText,
} from './data/site'

type Lang = 'en' | 'fr'
type Theme = 'dark' | 'light'

interface LightboxState {
  src: string
  alt: string
  caption?: string
  index?: number
}

interface CopyFeedback {
  scope: 'all' | 'item'
  itemId?: string
  ok: boolean
}

function resolveLocalized(
  value: string | LocalizedText | null | undefined,
  lang: Lang,
): string {
  if (!value) return ''
  if (typeof value === 'string') return value
  return value[lang] || value.en
}

function assetUrl(src: string | null | undefined): string {
  if (!src) return ''
  if (/^(https?:)?\/\//i.test(src) || src.startsWith('data:')) return src
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/?$/, '/')}${src.replace(/^\/+/, '')}`
}

function GearPreview({
  item,
  broken,
  theme,
  onError,
}: {
  item: GearItem
  broken: boolean
  theme: Theme
  onError: () => void
}) {
  const imgSrc = assetUrl(item.image)

  if (imgSrc && !broken) {
    return (
      <img
        src={imgSrc}
        alt={item.name}
        loading="lazy"
        onError={onError}
        className={`h-14 w-14 shrink-0 rounded-lg border bg-white object-contain p-1 ${
          theme === 'dark' ? 'border-zinc-800/80' : 'border-zinc-200'
        }`}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border font-mono text-[10px] uppercase tracking-wider ${
        theme === 'dark'
          ? 'border-zinc-800/80 bg-zinc-950/70 text-zinc-500'
          : 'border-zinc-200 bg-zinc-100 text-zinc-500'
      }`}
    >
      {item.slot.slice(0, 3)}
    </div>
  )
}

export function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem('bb_lang')
      return saved === 'fr' || saved === 'en' ? saved : 'en'
    } catch {
      return 'en'
    }
  })

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = window.localStorage.getItem('bb_theme')
      return saved === 'light' || saved === 'dark' ? saved : 'dark'
    } catch {
      return 'dark'
    }
  })

  const [gearFilter, setGearFilter] = useState<'pc' | 'peripherals'>('pc')
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback | null>(null)
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)
  const [brokenGearImages, setBrokenGearImages] = useState<Record<string, boolean>>({})
  const [heroBroken, setHeroBroken] = useState(false)
  const [brokenGallery, setBrokenGallery] = useState<Record<string, boolean>>({})

  const copyTimerRef = useRef<number | null>(null)

  // Contact / sponsor form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [brief, setBrief] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const isDark = theme === 'dark'

  const copy = useMemo(
    () =>
      lang === 'fr'
        ? {
            navSetup: 'Setup',
            navGear: 'Matériel',
            navClips: 'Clips',
            navKit: 'Media Kit',
            navContact: 'Contact',
            heroBadge: 'Créateur Setup & PC',
            heroCtaPrimary: 'Voir le matériel',
            heroCtaSecondary: 'TikTok',
            galleryTitle: 'Angles du setup',
            gearTitle: 'Mon matériel',
            gearSubtitle: 'Acheté par mes soins — aucun sponsor dans cette liste.',
            filterPc: 'PC',
            filterPeripherals: 'Périphériques',
            copyAll: 'Copier la liste',
            copied: 'Copié',
            copyFailed: 'Copie impossible',
            copySpec: 'Copier',
            openLink: 'Lien',
            clipsTitle: 'Clips TikTok',
            clipsSubtitle: 'Derniers formats courts publiés.',
            kitTitle: 'Media Kit & formats',
            kitSubtitle: 'Collaborations et intégrations adaptées au format vertical.',
            contactTitle: 'Contact & collabs',
            contactSubtitle: 'Une marque, un test ou une question sur le setup.',
            labelName: 'Nom / Marque',
            labelEmail: 'Email',
            labelBrief: 'Message',
            submit: 'Envoyer',
            sending: 'Envoi...',
            sent: 'Message envoyé. Merci !',
            error: 'Erreur d’envoi. Tu peux écrire directement par mail.',
            dailyBadge: 'Quotidien',
            themeToLight: 'Mode clair',
            themeToDark: 'Mode sombre',
            footerDisclaimer: 'Setup financé perso — aucun placement payant dans la liste.',
            backToTop: 'Haut de page',
          }
        : {
            navSetup: 'Setup',
            navGear: 'Gear',
            navClips: 'Clips',
            navKit: 'Media Kit',
            navContact: 'Contact',
            heroBadge: 'Setup & PC Creator',
            heroCtaPrimary: 'Browse gear',
            heroCtaSecondary: 'TikTok',
            galleryTitle: 'Setup angles',
            gearTitle: 'My gear',
            gearSubtitle: 'Self-funded daily setup — no paid sponsors in this list.',
            filterPc: 'PC',
            filterPeripherals: 'Peripherals',
            copyAll: 'Copy list',
            copied: 'Copied',
            copyFailed: 'Copy failed',
            copySpec: 'Copy',
            openLink: 'Link',
            clipsTitle: 'TikTok clips',
            clipsSubtitle: 'Recent vertical edits.',
            kitTitle: 'Media kit & formats',
            kitSubtitle: 'Clean integrations built for short-form video.',
            contactTitle: 'Contact & collabs',
            contactSubtitle: 'Brand inquiries, reviews, or setup questions.',
            labelName: 'Name / Brand',
            labelEmail: 'Email',
            labelBrief: 'Brief',
            submit: 'Send',
            sending: 'Sending...',
            sent: 'Message sent. Thanks!',
            error: 'Could not send. You can email directly instead.',
            dailyBadge: 'Daily',
            themeToLight: 'Light mode',
            themeToDark: 'Dark mode',
            footerDisclaimer: 'Self-funded setup',
            backToTop: 'Back to top',
          },
    [lang],
  )

  const filteredGear = useMemo(() => {
    return GEAR_ITEMS.filter((item) => item.category === gearFilter)
  }, [gearFilter])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'

    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'theme-color'
      document.head.appendChild(meta)
    }
    meta.content = isDark ? '#09090b' : '#fafafa'

    try {
      window.localStorage.setItem('bb_theme', theme)
    } catch {
      // Ignorer si le stockage est bloqué
    }
  }, [isDark, theme])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      window.localStorage.setItem('bb_lang', lang)
    } catch {
      // Ignorer si le stockage est bloqué
    }
  }, [lang])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
      if (e.key === 'ArrowRight' && typeof lightbox.index === 'number') {
        const nextIdx = (lightbox.index + 1) % GALLERY_PHOTOS.length
        openGalleryAt(nextIdx)
      }
      if (e.key === 'ArrowLeft' && typeof lightbox.index === 'number') {
        const prevIdx =
          (lightbox.index - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        openGalleryAt(prevIdx)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox, lang])

  function openGalleryAt(index: number) {
    const photo: GalleryPhoto = GALLERY_PHOTOS[index]
    if (!photo) return
    setLightbox({
      src: assetUrl(photo.src),
      alt: photo.alt,
      caption: resolveLocalized(photo.caption, lang),
      index,
    })
  }

  function scheduleCopyReset() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyFeedback(null)
    }, 1800)
  }

  async function writeClipboard(text: string): Promise<boolean> {
    if (!navigator.clipboard?.writeText) return false
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return false
    }
  }

  async function handleCopyItem(item: GearItem) {
    const text = item.specCopy || `${item.slot}: ${item.name}`
    const ok = await writeClipboard(text)
    setCopyFeedback({ scope: 'item', itemId: item.id, ok })
    scheduleCopyReset()
  }

  async function handleCopyAll() {
    const lines = filteredGear
      .map((item) => item.specCopy || `${item.slot}: ${item.name}`)
      .join('\n')
    const ok = await writeClipboard(lines)
    setCopyFeedback({ scope: 'all', ok })
    scheduleCopyReset()
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!SITE_CONFIG.formspreeId) return
    setStatus('sending')
    try {
      const res = await fetch(`https://formspree.io/f/${SITE_CONFIG.formspreeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, message: brief }),
      })
      if (!res.ok) throw new Error('Formspree error')
      setStatus('sent')
      setName('')
      setEmail('')
      setBrief('')
    } catch {
      setStatus('error')
    }
  }

  const heroSrc = assetUrl(SITE_CONFIG.heroImage.src)

  const surfaceCard = isDark
    ? 'border-zinc-800/80 bg-zinc-900/50'
    : 'border-zinc-200 bg-white shadow-xs'
  const mutedText = isDark ? 'text-zinc-400' : 'text-zinc-600'
  const headingText = isDark ? 'text-white' : 'text-zinc-950'
  const subtleBtn = isDark
    ? 'border-zinc-800 bg-zinc-900/70 text-zinc-200 hover:border-zinc-700'
    : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400'
  const primaryBtn = isDark
    ? 'bg-white text-zinc-950 hover:bg-zinc-200'
    : 'bg-zinc-950 text-white hover:bg-zinc-800'
  const miniBtn = isDark
    ? 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white'
    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:text-zinc-950'
  const inputCls = isDark
    ? 'border-zinc-800 bg-zinc-950 text-white focus:border-zinc-600'
    : 'border-zinc-300 bg-zinc-50 text-zinc-950 focus:border-zinc-500'

  const allFeedback = copyFeedback?.scope === 'all' ? copyFeedback : null

  return (
    <div
      className={`min-h-screen antialiased transition-colors duration-200 ${
        isDark
          ? 'bg-zinc-950 text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-200'
          : 'bg-zinc-50 text-zinc-900 selection:bg-emerald-500/20 selection:text-emerald-950'
      }`}
    >
      {/* Header */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur ${
          isDark
            ? 'border-zinc-900 bg-zinc-950/85'
            : 'border-zinc-200 bg-white/85'
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <a
            href="#top"
            className={`inline-flex items-center gap-2 font-semibold tracking-tight ${headingText}`}
          >
            <span
              aria-hidden="true"
              className={`flex h-6 w-6 items-center justify-center rounded-md border font-mono text-[10px] font-bold ${
                isDark
                  ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                  : 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
              }`}
            >
              BB
            </span>
            <span>{SITE_CONFIG.handle}</span>
          </a>

          <nav className={`hidden items-center gap-6 text-sm md:flex ${mutedText}`}>
            <a href="#setup" className={isDark ? 'hover:text-white' : 'hover:text-zinc-950'}>
              {copy.navSetup}
            </a>
            <a href="#gear" className={isDark ? 'hover:text-white' : 'hover:text-zinc-950'}>
              {copy.navGear}
            </a>
            {SITE_CONFIG.showClips && (
              <a href="#clips" className={isDark ? 'hover:text-white' : 'hover:text-zinc-950'}>
                {copy.navClips}
              </a>
            )}
            <a href="#kit" className={isDark ? 'hover:text-white' : 'hover:text-zinc-950'}>
              {copy.navKit}
            </a>
            <a href="#contact" className={isDark ? 'hover:text-white' : 'hover:text-zinc-950'}>
              {copy.navContact}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${subtleBtn}`}
              aria-label={isDark ? copy.themeToLight : copy.themeToDark}
              title={isDark ? copy.themeToLight : copy.themeToDark}
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">
                {isDark ? copy.themeToLight : copy.themeToDark}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'fr' : 'en'))}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${subtleBtn}`}
              aria-label="Switch language"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang.toUpperCase()}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl space-y-20 px-4 py-12">
        {/* Hero & Setup */}
        <section id="setup" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
                  isDark
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                    : 'border-emerald-600/20 bg-emerald-50 text-emerald-700'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {resolveLocalized(SITE_CONFIG.location, lang) || copy.heroBadge}
              </div>
              <h1 className={`text-3xl font-semibold tracking-tight sm:text-4xl ${headingText}`}>
                {SITE_CONFIG.domain}
              </h1>
              <p className={`max-w-xl text-sm sm:text-base ${mutedText}`}>
                {resolveLocalized(SITE_CONFIG.tagline, lang)}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="#gear"
                className={`rounded-lg px-4 py-2 text-sm font-medium ${primaryBtn}`}
              >
                {copy.heroCtaPrimary}
              </a>
              <a
                href={SITE_CONFIG.tiktok.url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium ${subtleBtn}`}
              >
                {copy.heroCtaSecondary}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {heroSrc && !heroBroken && (
            <figure className={`overflow-hidden rounded-2xl border ${surfaceCard}`}>
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    src: heroSrc,
                    alt: SITE_CONFIG.heroImage.alt,
                    caption: resolveLocalized(SITE_CONFIG.heroImage.caption, lang),
                  })
                }
                className="block w-full text-left"
              >
                <img
                  src={heroSrc}
                  alt={SITE_CONFIG.heroImage.alt}
                  onError={() => setHeroBroken(true)}
                  className="aspect-video w-full object-cover"
                />
              </button>
              <figcaption
                className={`border-t px-4 py-2.5 text-xs ${mutedText} ${
                  isDark ? 'border-zinc-800/70' : 'border-zinc-200'
                }`}
              >
                {resolveLocalized(SITE_CONFIG.heroImage.caption, lang)}
              </figcaption>
            </figure>
          )}

          {/* Gallery */}
          <div className="space-y-3">
            <h2 className={`text-sm font-medium ${mutedText}`}>{copy.galleryTitle}</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {GALLERY_PHOTOS.map((photo, idx) => {
                const photoSrc = assetUrl(photo.src)
                return (
                  <figure
                    key={photo.id}
                    className={`overflow-hidden rounded-xl border ${surfaceCard}`}
                  >
                    <button
                      type="button"
                      onClick={() => openGalleryAt(idx)}
                      className="block w-full text-left"
                    >
                      {!brokenGallery[photo.id] ? (
                        <img
                          src={photoSrc}
                          alt={photo.alt}
                          loading="lazy"
                          onError={() =>
                            setBrokenGallery((prev) => ({ ...prev, [photo.id]: true }))
                          }
                          className="aspect-video w-full object-cover transition duration-200 hover:scale-[1.02]"
                        />
                      ) : (
                        <div
                          className={`flex aspect-video w-full items-center justify-center text-xs ${mutedText} ${
                            isDark ? 'bg-zinc-950' : 'bg-zinc-100'
                          }`}
                        >
                          {photo.src}
                        </div>
                      )}
                    </button>
                    <figcaption className={`px-3 py-2 text-xs ${mutedText}`}>
                      {resolveLocalized(photo.caption, lang)}
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>
        </section>

        {/* Gear */}
        <section id="gear" className="space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
                {copy.gearTitle}
              </h2>
              <p className={`text-sm ${mutedText}`}>{copy.gearSubtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['pc', 'peripherals'] as const).map((filter) => {
                const label = filter === 'pc' ? copy.filterPc : copy.filterPeripherals
                const active = gearFilter === filter
                return (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGearFilter(filter)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active ? primaryBtn : `border ${subtleBtn}`
                    }`}
                  >
                    {label}
                  </button>
                )
              })}

              <button
                type="button"
                onClick={handleCopyAll}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${subtleBtn}`}
              >
                {allFeedback ? (
                  allFeedback.ok ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      {copy.copied}
                    </>
                  ) : (
                    <>
                      <X className="h-3.5 w-3.5 text-rose-500" />
                      {copy.copyFailed}
                    </>
                  )
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {copy.copyAll}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredGear.map((item) => {
              const itemFeedback =
                copyFeedback?.scope === 'item' && copyFeedback.itemId === item.id
                  ? copyFeedback
                  : null
              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 ${surfaceCard}`}
                >
                  <div className="flex items-start gap-3">
                    <GearPreview
                      item={item}
                      broken={Boolean(brokenGearImages[item.id])}
                      theme={theme}
                      onError={() =>
                        setBrokenGearImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                          {item.slot}
                        </span>
                        {item.badge === 'Daily' && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                              isDark
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'border-emerald-600/25 bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {copy.dailyBadge}
                          </span>
                        )}
                        {item.badge && item.badge !== 'Daily' && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] ${
                              isDark
                                ? 'border-zinc-700 bg-zinc-800 text-zinc-300'
                                : 'border-zinc-200 bg-zinc-100 text-zinc-700'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <h3 className={`mt-0.5 font-medium ${headingText}`}>{item.name}</h3>
                      {item.note && (
                        <p className={`mt-1 text-xs ${mutedText}`}>
                          {resolveLocalized(item.note, lang)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    className={`flex items-center justify-end gap-2 border-t pt-2.5 ${
                      isDark ? 'border-zinc-800/60' : 'border-zinc-200/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleCopyItem(item)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs ${miniBtn}`}
                    >
                      {itemFeedback ? (
                        itemFeedback.ok ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            {copy.copied}
                          </>
                        ) : (
                          <>
                            <X className="h-3 w-3 text-rose-500" />
                            {copy.copyFailed}
                          </>
                        )
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          {copy.copySpec}
                        </>
                      )}
                    </button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs ${miniBtn}`}
                    >
                      {copy.openLink}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* TikTok Clips */}
        {SITE_CONFIG.showClips && (
          <section id="clips" className="space-y-4">
            <div>
              <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
                {copy.clipsTitle}
              </h2>
              <p className={`text-sm ${mutedText}`}>{copy.clipsSubtitle}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {TIKTOK_CLIPS.map((clip) => (
                <a
                  key={clip.id}
                  href={clip.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex flex-col justify-between rounded-xl border p-4 ${surfaceCard} ${
                    isDark ? 'hover:border-zinc-700' : 'hover:border-zinc-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className={`flex items-center justify-between text-xs ${mutedText}`}>
                      <span
                        className={`rounded px-2 py-0.5 ${
                          isDark ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {clip.tag}
                      </span>
                      <span className="font-mono">{clip.duration}</span>
                    </div>
                    <h3
                      className={`font-medium ${headingText} ${
                        isDark ? 'group-hover:text-emerald-300' : 'group-hover:text-emerald-700'
                      }`}
                    >
                      {clip.title}
                    </h3>
                  </div>
                  <div className={`mt-4 inline-flex items-center gap-1 text-xs ${mutedText}`}>
                    {SITE_CONFIG.tiktok.handle}
                    <ExternalLink className="h-3 w-3" />
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Media Kit */}
        <section id="kit" className="space-y-4">
          <div>
            <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
              {copy.kitTitle}
            </h2>
            <p className={`text-sm ${mutedText}`}>{copy.kitSubtitle}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {MEDIA_KIT_FORMATS.map((fmt) => (
              <div key={fmt.id} className={`rounded-xl border p-4 ${surfaceCard}`}>
                <h3 className={`font-medium ${headingText}`}>
                  {resolveLocalized(fmt.label, lang)}
                </h3>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  {resolveLocalized(fmt.detail, lang)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="space-y-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
                {copy.contactTitle}
              </h2>
              <p className={`text-sm ${mutedText}`}>{copy.contactSubtitle}</p>
            </div>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className={`inline-flex items-center gap-1.5 text-sm hover:underline ${
                isDark ? 'text-emerald-300' : 'text-emerald-700'
              }`}
            >
              <Mail className="h-4 w-4" />
              {SITE_CONFIG.contactEmail}
            </a>
          </div>

          <form
            onSubmit={handleSubmit}
            className={`space-y-3 rounded-xl border p-5 ${surfaceCard}`}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`space-y-1 text-xs ${mutedText}`}>
                <span>{copy.labelName}</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${inputCls}`}
                />
              </label>
              <label className={`space-y-1 text-xs ${mutedText}`}>
                <span>{copy.labelEmail}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${inputCls}`}
                />
              </label>
            </div>

            <label className={`block space-y-1 text-xs ${mutedText}`}>
              <span>{copy.labelBrief}</span>
              <textarea
                rows={4}
                required
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${inputCls}`}
              />
            </label>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs">
                {status === 'sent' && (
                  <span className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>
                    {copy.sent}
                  </span>
                )}
                {status === 'error' && (
                  <span className={isDark ? 'text-rose-400' : 'text-rose-700'}>
                    {copy.error}
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={status === 'sending'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${primaryBtn}`}
              >
                <Send className="h-3.5 w-3.5" />
                {status === 'sending' ? copy.sending : copy.submit}
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* Footer */}
      <footer
        className={`border-t ${
          isDark ? 'border-zinc-900 text-zinc-500' : 'border-zinc-200 text-zinc-500'
        }`}
      >
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-2 px-4 py-6 text-xs sm:flex-row sm:items-center">
          <p>{copy.footerDisclaimer}</p>
          <div className="flex items-center gap-4">
            <a
              href={SITE_CONFIG.tiktok.url}
              target="_blank"
              rel="noreferrer"
              className={isDark ? 'hover:text-zinc-300' : 'hover:text-zinc-800'}
            >
              {SITE_CONFIG.tiktok.handle}
            </a>
            <a
              href="#top"
              className={isDark ? 'hover:text-zinc-300' : 'hover:text-zinc-800'}
            >
              {copy.backToTop}
            </a>
          </div>
        </div>
      </footer>

      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative w-full max-w-4xl space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 rounded-lg bg-zinc-900/90 p-2 text-zinc-200 hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>

            {typeof lightbox.index === 'number' && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    openGalleryAt(
                      (lightbox.index! - 1 + GALLERY_PHOTOS.length) %
                        GALLERY_PHOTOS.length,
                    )
                  }
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-lg bg-zinc-900/90 p-2 text-zinc-200 hover:bg-zinc-800"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openGalleryAt((lightbox.index! + 1) % GALLERY_PHOTOS.length)
                  }
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-lg bg-zinc-900/90 p-2 text-zinc-200 hover:bg-zinc-800"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <img
              src={lightbox.src}
              alt={lightbox.alt}
              className="max-h-[80vh] w-full rounded-xl object-contain"
            />
            {lightbox.caption && (
              <p className="text-center text-xs text-zinc-300">
                {lightbox.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App