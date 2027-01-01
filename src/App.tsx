import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm, ValidationError } from '@formspree/react'
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Film,
  Mail,
  Moon,
  Play,
  Send,
  Sun,
  X,
} from 'lucide-react'
import {
  GALLERY_PHOTOS,
  GEAR_ITEMS,
  MEDIA_KIT_FORMATS,
  SITE_CONFIG,
  TIKTOK_CLIPS,
  type GearItem,
  type LocalizedText,
} from './data/site'
import { TRANSLATIONS, type Lang } from './data/i18n'

type GearTab = 'pc' | 'peripherals'
type ThemeMode = 'dark' | 'light'

interface LightboxSlide {
  id: string
  src: string
  alt: string
  caption: string | LocalizedText
}

function resolveText(value: string | LocalizedText | undefined, lang: Lang): string {
  if (!value) return ''
  return typeof value === 'string' ? value : value[lang]
}

function formatFollowers(
  count: number | null,
  fallback: string,
  suffix: string
): string {
  if (count === null) return fallback
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M ${suffix}`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K ${suffix}`
  return `${count} ${suffix}`
}

function badgeStyles(
  badge: NonNullable<GearItem['badge']>,
  isLight: boolean
): string {
  if (badge === 'Sponsor') {
    return isLight
      ? 'border-amber-700/25 bg-amber-50 text-amber-800'
      : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
  }
  if (badge === 'Affiliate') {
    return isLight
      ? 'border-teal-700/25 bg-teal-50 text-teal-800'
      : 'border-teal-500/35 bg-teal-500/10 text-teal-300'
  }
  return isLight
    ? 'border-emerald-700/25 bg-emerald-50 text-emerald-800'
    : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
}

export function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark'
    const saved = window.localStorage.getItem('bb_theme')
    return saved === 'light' ? 'light' : 'dark'
  })
  const isLight = theme === 'light'
  const t = TRANSLATIONS[lang]

  const [activeTab, setActiveTab] = useState<GearTab>('pc')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [copiedAll, setCopiedAll] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({})
  const [brokenClips, setBrokenClips] = useState<Record<string, boolean>>({})

  const lightboxSlides = useMemo<LightboxSlide[]>(() => {
    const slides: LightboxSlide[] = []
    if (SITE_CONFIG.heroImage.src) {
      slides.push({
        id: 'hero',
        src: SITE_CONFIG.heroImage.src,
        alt: SITE_CONFIG.heroImage.alt,
        caption: SITE_CONFIG.heroImage.caption ?? SITE_CONFIG.heroImage.alt,
      })
    }
    for (const photo of GALLERY_PHOTOS) {
      slides.push({
        id: photo.id,
        src: photo.src,
        alt: photo.alt,
        caption: photo.caption,
      })
    }
    return slides
  }, [])

  const activeSlide =
    lightboxIndex !== null ? lightboxSlides[lightboxIndex] ?? null : null

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
    website: '', // honeypot anti-spam
  })
  const [emailError, setEmailError] = useState('')
  const [botError, setBotError] = useState('')
  const [honeypotTriggered, setHoneypotTriggered] = useState(false)
  const mountedAtRef = useRef<number>(0)

  useEffect(() => {
    mountedAtRef.current = Date.now()
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    window.localStorage.setItem('bb_theme', theme)
  }, [theme])

  const [state, submitToFormspree, resetFormspree] = useForm(
    SITE_CONFIG.formspreeId
  )

  const filteredGear = useMemo<GearItem[]>(
    () => GEAR_ITEMS.filter((item) => item.category === activeTab),
    [activeTab]
  )

  useEffect(() => {
    if (lightboxIndex === null || lightboxSlides.length === 0) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxIndex(null)
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % lightboxSlides.length
        )
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + lightboxSlides.length) % lightboxSlides.length
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxIndex, lightboxSlides.length])

  function openLightboxById(id: string) {
    const idx = lightboxSlides.findIndex((s) => s.id === id)
    if (idx !== -1) setLightboxIndex(idx)
  }

  async function handleCopySpec(item: GearItem) {
    const text = item.specCopy ?? `${item.slot}: ${item.name}`
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(item.id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev))
      }, 1800)
    } catch {
      setCopiedId(null)
    }
  }

  async function handleCopyFullList() {
    const heading =
      activeTab === 'pc'
        ? `${SITE_CONFIG.handle} — ${t.gear.tabPc}`
        : `${SITE_CONFIG.handle} — ${t.gear.tabPeripherals}`
    const lines = filteredGear.map(
      (item) => `- ${item.specCopy ?? `${item.slot}: ${item.name}`}`
    )
    const fullText = [heading, ...lines].join('\n')

    try {
      await navigator.clipboard.writeText(fullText)
      setCopiedAll(true)
      window.setTimeout(() => setCopiedAll(false), 1800)
    } catch {
      setCopiedAll(false)
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBotError('')

    if (formState.website.trim() !== '') {
      setHoneypotTriggered(true)
      return
    }

    if (mountedAtRef.current === 0 || Date.now() - mountedAtRef.current < 2500) {
      setBotError(t.contact.botError)
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formState.email.trim())) {
      setEmailError(t.contact.emailError)
      return
    }

    setEmailError('')
    await submitToFormspree(e)
  }

  const isSucceeded = state.succeeded || honeypotTriggered

  const surfaceCard = isLight
    ? 'border-zinc-200/90 bg-white shadow-sm shadow-zinc-900/5'
    : 'border-zinc-800/90 bg-zinc-900/55 shadow-lg shadow-black/30'

  const focusRing = isLight
    ? 'focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none'
    : 'focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-400/15 focus:outline-none'

  return (
    <div
      className={`min-h-screen antialiased transition-colors duration-200 ${
        isLight
          ? 'bg-[#f6f8f7] text-zinc-900 selection:bg-emerald-700 selection:text-white'
          : 'bg-zinc-950 text-zinc-100 selection:bg-emerald-400 selection:text-zinc-950'
      }`}
    >
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur-md ${
          isLight
            ? 'border-zinc-200/80 bg-[#f6f8f7]/85'
            : 'border-zinc-900/90 bg-zinc-950/85'
        }`}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4 text-sm">
          <a
            href="#"
            className="inline-flex items-center gap-2 font-medium tracking-tight"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLight
                  ? 'bg-emerald-600'
                  : 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.75)]'
              }`}
            />
            <span>{SITE_CONFIG.handle}</span>
          </a>

          <div className="flex items-center gap-4">
            <nav
              className={`flex items-center gap-4 ${
                isLight ? 'text-zinc-600' : 'text-zinc-400'
              }`}
            >
              <a
                href="#gear"
                className={`transition ${
                  isLight ? 'hover:text-emerald-800' : 'hover:text-emerald-300'
                }`}
              >
                {t.nav.gear}
              </a>
              <a
                href="#clips"
                className={`transition ${
                  isLight ? 'hover:text-emerald-800' : 'hover:text-emerald-300'
                }`}
              >
                {t.nav.clips}
              </a>
              <a
                href="#work-with-me"
                className={`transition ${
                  isLight ? 'hover:text-emerald-800' : 'hover:text-emerald-300'
                }`}
              >
                {t.nav.contact}
              </a>
            </nav>

            <button
              type="button"
              onClick={() =>
                setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
              }
              aria-label={isLight ? t.theme.toDark : t.theme.toLight}
              title={isLight ? t.theme.toDark : t.theme.toLight}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition ${
                isLight
                  ? 'border-zinc-300/90 bg-white text-zinc-700 shadow-2xs hover:border-emerald-600/50 hover:text-emerald-800'
                  : 'border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300'
              }`}
            >
              {isLight ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </button>

            <div
              role="group"
              aria-label="Language"
              className={`inline-flex rounded-md border p-0.5 text-[11px] font-medium ${
                isLight
                  ? 'border-zinc-300/90 bg-zinc-100'
                  : 'border-zinc-800 bg-zinc-900/80'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setLang('en')
                  setEmailError('')
                  setBotError('')
                }}
                className={`rounded px-2 py-0.5 transition ${
                  lang === 'en'
                    ? isLight
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-400 text-zinc-950'
                    : isLight
                      ? 'text-zinc-600 hover:text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('fr')
                  setEmailError('')
                  setBotError('')
                }}
                className={`rounded px-2 py-0.5 transition ${
                  lang === 'fr'
                    ? isLight
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-400 text-zinc-950'
                    : isLight
                      ? 'text-zinc-600 hover:text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                FR
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6">
        {/* Hero */}
        <section
          className={`flex flex-col items-center border-b py-16 text-center ${
            isLight ? 'border-zinc-200/90' : 'border-zinc-900'
          }`}
        >
          <p
            className={`text-xs font-medium uppercase tracking-[0.22em] ${
              isLight ? 'text-emerald-700' : 'text-emerald-400/90'
            }`}
          >
            {SITE_CONFIG.domain}
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            {SITE_CONFIG.handle}
          </h1>
          <p
            className={`mt-4 max-w-xl text-base leading-relaxed ${
              isLight ? 'text-zinc-600' : 'text-zinc-400'
            }`}
          >
            {t.hero.tagline}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={SITE_CONFIG.tiktok.url}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                isLight
                  ? 'border-emerald-700/25 bg-white text-zinc-900 shadow-sm shadow-emerald-950/5 hover:border-emerald-700/50 hover:bg-emerald-50/50'
                  : 'border-emerald-500/35 bg-zinc-900/90 text-zinc-100 shadow-md shadow-black/30 hover:border-emerald-400/60 hover:bg-zinc-800/90'
              }`}
            >
              <span>TikTok · {SITE_CONFIG.tiktok.handle}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs tabular-nums ${
                  isLight
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-emerald-500/15 text-emerald-300'
                }`}
              >
                {formatFollowers(
                  SITE_CONFIG.tiktok.followersCount,
                  t.hero.followFallback,
                  t.hero.followersSuffix
                )}
              </span>
              <ArrowUpRight
                className={`h-4 w-4 ${
                  isLight ? 'text-emerald-700' : 'text-emerald-400'
                }`}
              />
            </a>

            <a
              href="#work-with-me"
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                isLight
                  ? 'border-zinc-300 bg-white/80 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950'
                  : 'border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              <Mail className="h-4 w-4" />
              {t.hero.ctaContact}
            </a>
          </div>

          {SITE_CONFIG.heroImage.src && (
            <div
              className={`mt-10 w-full overflow-hidden rounded-2xl border ${surfaceCard}`}
            >
              {!brokenPhotos.hero ? (
                <button
                  type="button"
                  onClick={() => openLightboxById('hero')}
                  className="block w-full text-left transition hover:opacity-95"
                >
                  <img
                    src={SITE_CONFIG.heroImage.src}
                    alt={SITE_CONFIG.heroImage.alt}
                    onError={() =>
                      setBrokenPhotos((prev) => ({ ...prev, hero: true }))
                    }
                    className="aspect-video w-full object-cover"
                  />
                </button>
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center gap-1 px-4 text-center text-xs text-zinc-500">
                  <span>Setup image not found</span>
                  <code className="font-mono text-[11px]">
                    {SITE_CONFIG.heroImage.src}
                  </code>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 grid w-full grid-cols-3 gap-3">
            {GALLERY_PHOTOS.map((photo) => {
              const isBroken = Boolean(brokenPhotos[photo.id])
              return (
                <div
                  key={photo.id}
                  className={`overflow-hidden rounded-xl border text-left transition ${surfaceCard} ${
                    isLight
                      ? 'hover:border-emerald-700/40'
                      : 'hover:border-emerald-500/40'
                  }`}
                >
                  {!isBroken ? (
                    <button
                      type="button"
                      onClick={() => openLightboxById(photo.id)}
                      className="group block w-full text-left"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        onError={() =>
                          setBrokenPhotos((prev) => ({
                            ...prev,
                            [photo.id]: true,
                          }))
                        }
                        className="aspect-video w-full object-cover transition duration-200 group-hover:scale-[1.03]"
                      />
                    </button>
                  ) : (
                    <div
                      className={`flex aspect-video w-full flex-col items-center justify-center px-2 text-center text-[11px] ${
                        isLight
                          ? 'bg-zinc-100 text-zinc-500'
                          : 'bg-zinc-950/70 text-zinc-500'
                      }`}
                    >
                      <span>Add image</span>
                      <code className="mt-0.5 font-mono text-[10px] opacity-80">
                        public{photo.src}
                      </code>
                    </div>
                  )}
                  <span
                    className={`block px-2.5 py-1.5 text-[11px] leading-snug ${
                      isLight ? 'text-zinc-600' : 'text-zinc-400'
                    }`}
                  >
                    {resolveText(photo.caption, lang)}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        {/* My Gear */}
        <section
          id="gear"
          className={`border-b py-16 ${
            isLight ? 'border-zinc-200/90' : 'border-zinc-900'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                {t.gear.title}
              </h2>
              <p
                className={`mt-1 text-sm ${
                  isLight ? 'text-zinc-600' : 'text-zinc-400'
                }`}
              >
                {t.gear.subtitle}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Gear categories"
              className={`inline-flex rounded-lg border p-1 text-sm ${
                isLight
                  ? 'border-zinc-200 bg-zinc-100/90 shadow-2xs'
                  : 'border-zinc-800 bg-zinc-900/80'
              }`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'pc'}
                onClick={() => setActiveTab('pc')}
                className={`rounded-md px-3.5 py-1.5 font-medium transition ${
                  activeTab === 'pc'
                    ? isLight
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'bg-emerald-400 text-zinc-950'
                    : isLight
                      ? 'text-zinc-600 hover:text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {t.gear.tabPc}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'peripherals'}
                onClick={() => setActiveTab('peripherals')}
                className={`rounded-md px-3.5 py-1.5 font-medium transition ${
                  activeTab === 'peripherals'
                    ? isLight
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'bg-emerald-400 text-zinc-950'
                    : isLight
                      ? 'text-zinc-600 hover:text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {t.gear.tabPeripherals}
              </button>
            </div>
          </div>

          <div
            className={`mt-8 divide-y rounded-xl border ${surfaceCard} ${
              isLight ? 'divide-zinc-200/80' : 'divide-zinc-800/70'
            }`}
          >
            {filteredGear.map((item) => {
              const isCopied = copiedId === item.id
              const noteText = resolveText(item.note, lang)
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`font-mono text-[11px] uppercase tracking-wider ${
                          isLight ? 'text-emerald-800/80' : 'text-emerald-400/80'
                        }`}
                      >
                        {item.slot}
                      </p>
                      {item.badge && (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeStyles(
                            item.badge,
                            isLight
                          )}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-0.5 truncate text-sm font-medium sm:text-base ${
                        isLight ? 'text-zinc-900' : 'text-zinc-100'
                      }`}
                    >
                      {item.name}
                    </p>
                    {noteText && (
                      <p
                        className={`mt-1 text-xs ${
                          isLight ? 'text-zinc-600' : 'text-zinc-400'
                        }`}
                      >
                        {noteText}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopySpec(item)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                        isLight
                          ? 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-emerald-700/40 hover:text-emerald-800'
                          : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300'
                      }`}
                      title={t.gear.copySpec}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          {t.gear.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {t.gear.copySpec}
                        </>
                      )}
                    </button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                        isLight
                          ? 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-emerald-700/40 hover:text-emerald-800'
                          : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300'
                      }`}
                    >
                      {t.gear.link}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-[11px] leading-relaxed text-zinc-500">
              {t.gear.disclosure}
            </p>

            <button
              type="button"
              onClick={handleCopyFullList}
              className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border px-3 py-1.5 text-xs font-medium transition sm:self-auto ${
                isLight
                  ? 'border-zinc-200 bg-white text-zinc-700 shadow-2xs hover:border-emerald-700/40 hover:text-emerald-800'
                  : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300'
              }`}
            >
              {copiedAll ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  {t.gear.copiedAll}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  {t.gear.copyAll}
                </>
              )}
            </button>
          </div>
        </section>

        {/* TikTok Clips */}
        <section
          id="clips"
          className={`border-b py-16 ${
            isLight ? 'border-zinc-200/90' : 'border-zinc-900'
          }`}
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                {t.clips.title}
              </h2>
              <p
                className={`mt-1 text-sm ${
                  isLight ? 'text-zinc-600' : 'text-zinc-400'
                }`}
              >
                {t.clips.subtitle}
              </p>
            </div>
            <a
              href={SITE_CONFIG.tiktok.url}
              target="_blank"
              rel="noreferrer"
              className={`text-xs font-medium transition ${
                isLight
                  ? 'text-emerald-700 hover:text-emerald-900'
                  : 'text-emerald-400 hover:text-emerald-300'
              }`}
            >
              {t.clips.allVideos}
            </a>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {TIKTOK_CLIPS.map((clip) => {
              const showThumb = Boolean(clip.thumbnail && !brokenClips[clip.id])
              return (
                <a
                  key={clip.id}
                  href={clip.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex flex-col overflow-hidden rounded-xl border transition ${surfaceCard} ${
                    isLight
                      ? 'hover:border-emerald-700/40'
                      : 'hover:border-emerald-500/40'
                  }`}
                >
                  {showThumb && (
                    <div
                      className={`relative aspect-[4/5] w-full overflow-hidden border-b ${
                        isLight
                          ? 'border-zinc-200/80 bg-zinc-100'
                          : 'border-zinc-800/80 bg-zinc-950'
                      }`}
                    >
                      <img
                        src={clip.thumbnail}
                        alt={clip.title}
                        onError={() =>
                          setBrokenClips((prev) => ({
                            ...prev,
                            [clip.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent" />
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="flex h-10 w-10 scale-95 items-center justify-center rounded-full border border-white/25 bg-black/55 text-emerald-300 opacity-0 backdrop-blur-xs transition duration-200 group-hover:scale-100 group-hover:opacity-100">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </div>
                      <span className="absolute bottom-2.5 right-2.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-zinc-100 tabular-nums">
                        {clip.duration}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            isLight ? 'text-zinc-700' : 'text-zinc-300'
                          }`}
                        >
                          <Film
                            className={`h-3.5 w-3.5 ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          />
                          {clip.tag}
                        </span>
                        {!showThumb && (
                          <span className="font-mono tabular-nums">
                            {clip.duration}
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-3 text-sm font-medium leading-snug ${
                          isLight ? 'text-zinc-900' : 'text-zinc-100'
                        }`}
                      >
                        {clip.title}
                      </p>
                    </div>
                    <span
                      className={`mt-5 inline-flex items-center gap-1 text-xs transition ${
                        isLight
                          ? 'text-zinc-600 group-hover:text-emerald-800'
                          : 'text-zinc-400 group-hover:text-emerald-300'
                      }`}
                    >
                      {t.clips.watch}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </a>
              )
            })}
          </div>
        </section>

        {/* Work With Me */}
        <section id="work-with-me" className="py-16">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight">
              {t.contact.title}
            </h2>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                isLight ? 'text-zinc-600' : 'text-zinc-400'
              }`}
            >
              {t.contact.subtitlePrefix} {SITE_CONFIG.contactEmail}.
            </p>

            {/* Compact Media Kit */}
            <div className={`mt-6 rounded-xl border p-4 ${surfaceCard}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  {t.mediaKit.title}
                </p>
                <span
                  className={`font-mono text-[10px] ${
                    isLight ? 'text-emerald-800/80' : 'text-emerald-400/80'
                  }`}
                >
                  {t.mediaKit.meta}
                </span>
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {MEDIA_KIT_FORMATS.map((fmt) => (
                  <div
                    key={fmt.id}
                    className={`rounded-lg border px-3 py-2.5 ${
                      isLight
                        ? 'border-zinc-200/80 bg-zinc-50/80'
                        : 'border-zinc-800/80 bg-zinc-950/60'
                    }`}
                  >
                    <p
                      className={`text-xs font-medium ${
                        isLight ? 'text-zinc-900' : 'text-zinc-100'
                      }`}
                    >
                      {fmt.label[lang]}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-zinc-500">
                      {fmt.detail[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {isSucceeded ? (
              <div className={`mt-8 rounded-xl border p-6 ${surfaceCard}`}>
                <div
                  className={`flex items-center gap-2 text-sm font-medium ${
                    isLight ? 'text-zinc-900' : 'text-zinc-100'
                  }`}
                >
                  <Check className="h-4 w-4 text-emerald-500" />
                  {t.contact.successTitle}
                </div>
                <p
                  className={`mt-2 text-xs ${
                    isLight ? 'text-zinc-600' : 'text-zinc-400'
                  }`}
                >
                  {t.contact.successDescPrefix} {SITE_CONFIG.contactEmail}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    resetFormspree()
                    setHoneypotTriggered(false)
                    setEmailError('')
                    setBotError('')
                    setFormState({
                      name: '',
                      email: '',
                      company: '',
                      message: '',
                      website: '',
                    })
                    mountedAtRef.current = Date.now()
                  }}
                  className={`mt-4 text-xs font-medium underline underline-offset-4 ${
                    isLight ? 'text-emerald-800' : 'text-emerald-300'
                  }`}
                >
                  {t.contact.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
                <input
                  type="hidden"
                  name="_subject"
                  value={`Work With Me — ${SITE_CONFIG.domain}`}
                />

                {/* Honeypot field hidden from humans */}
                <div className="hidden" aria-hidden="true">
                  <label>
                    Website
                    <input
                      type="text"
                      name="_gotcha"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formState.website}
                      onChange={(e) =>
                        setFormState({ ...formState, website: e.target.value })
                      }
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className={isLight ? 'text-zinc-600' : 'text-zinc-400'}>
                      {t.contact.nameLabel}
                    </span>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      placeholder={t.contact.namePlaceholder}
                      className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-2xs ${focusRing} ${
                        isLight
                          ? 'border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400'
                          : 'border-zinc-800 bg-zinc-900/75 text-zinc-100 placeholder:text-zinc-600'
                      }`}
                    />
                  </label>
                  <label className="block text-sm">
                    <span className={isLight ? 'text-zinc-600' : 'text-zinc-400'}>
                      {t.contact.emailLabel}
                    </span>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formState.email}
                      onChange={(e) => {
                        setFormState({ ...formState, email: e.target.value })
                        if (emailError) setEmailError('')
                      }}
                      placeholder={t.contact.emailPlaceholder}
                      className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-2xs ${
                        emailError
                          ? 'border-red-500 focus:border-red-400 focus:outline-none'
                          : focusRing
                      } ${
                        isLight
                          ? 'border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400'
                          : 'border-zinc-800 bg-zinc-900/75 text-zinc-100 placeholder:text-zinc-600'
                      }`}
                    />
                    {emailError && (
                      <p className="mt-1.5 text-xs text-red-500">{emailError}</p>
                    )}
                    <ValidationError
                      prefix="Email"
                      field="email"
                      errors={state.errors}
                      className="mt-1.5 text-xs text-red-500"
                    />
                  </label>
                </div>

                <label className="block text-sm">
                  <span className={isLight ? 'text-zinc-600' : 'text-zinc-400'}>
                    {t.contact.companyLabel}
                  </span>
                  <input
                    type="text"
                    name="company"
                    value={formState.company}
                    onChange={(e) =>
                      setFormState({ ...formState, company: e.target.value })
                    }
                    placeholder={t.contact.companyPlaceholder}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-2xs ${focusRing} ${
                      isLight
                        ? 'border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400'
                        : 'border-zinc-800 bg-zinc-900/75 text-zinc-100 placeholder:text-zinc-600'
                    }`}
                  />
                </label>

                <label className="block text-sm">
                  <span className={isLight ? 'text-zinc-600' : 'text-zinc-400'}>
                    {t.contact.messageLabel}
                  </span>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    value={formState.message}
                    onChange={(e) =>
                      setFormState({ ...formState, message: e.target.value })
                    }
                    placeholder={t.contact.messagePlaceholder}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-2xs ${focusRing} ${
                      isLight
                        ? 'border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400'
                        : 'border-zinc-800 bg-zinc-900/75 text-zinc-100 placeholder:text-zinc-600'
                    }`}
                  />
                  <ValidationError
                    prefix="Message"
                    field="message"
                    errors={state.errors}
                    className="mt-1.5 text-xs text-red-500"
                  />
                </label>

                {botError && (
                  <p className="text-xs text-red-500">{botError}</p>
                )}

                <ValidationError
                  errors={state.errors}
                  className="text-xs text-red-500"
                />

                <button
                  type="submit"
                  disabled={state.submitting}
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition disabled:opacity-60 ${
                    isLight
                      ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-900/20 hover:bg-emerald-800'
                      : 'bg-emerald-400 text-zinc-950 shadow-md shadow-emerald-500/15 hover:bg-emerald-300'
                  }`}
                >
                  <Send className="h-4 w-4" />
                  {state.submitting ? t.contact.submitting : t.contact.submit}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer
        className={`border-t py-8 text-xs text-zinc-500 ${
          isLight ? 'border-zinc-200/90' : 'border-zinc-900'
        }`}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6">
          <span>{SITE_CONFIG.domain}</span>
          <span className="font-mono">{t.footer.version}</span>
        </div>
      </footer>

      {/* Lightbox */}
      {activeSlide && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-zinc-900 px-4 py-3 text-xs text-zinc-400">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-emerald-400 tabular-nums">
                  {lightboxIndex + 1} / {lightboxSlides.length}
                </span>
                <span className="truncate">
                  {resolveText(activeSlide.caption, lang)}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + lightboxSlides.length) %
                        lightboxSlides.length
                    )
                  }
                  aria-label={t.lightbox.prev}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % lightboxSlides.length)
                  }
                  aria-label={t.lightbox.next}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="ml-1 inline-flex items-center gap-1 rounded-md border border-zinc-800 px-2.5 py-1 text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  <X className="h-3.5 w-3.5" />
                  {t.lightbox.close}
                </button>
              </div>
            </div>
            <img
              src={activeSlide.src}
              alt={activeSlide.alt}
              className="max-h-[75vh] w-full bg-black object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default App