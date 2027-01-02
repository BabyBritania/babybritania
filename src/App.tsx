import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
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
  type GearItem,
  type LocalizedText,
} from './data/site'

type Lang = 'en' | 'fr'
type Theme = 'dark' | 'light'
type SectionId = 'setup' | 'gear' | 'clips' | 'kit' | 'contact'

interface SlideItem {
  id: string
  src: string
  alt: string
  caption: string | LocalizedText
}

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

const HERO_SLIDE_INTERVAL_MS = 10_000
const SIGNATURE_GEAR_IDS = new Set(['case', 'gpu', 'keyboard', 'monitor'])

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

function Reveal({
  children,
  delayMs = 0,
  disabled = false,
  className = '',
}: {
  children: ReactNode
  delayMs?: number
  disabled?: boolean
  className?: string
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(disabled)

  useEffect(() => {
    if (disabled) {
      setVisible(true)
      return
    }

    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      {
        rootMargin: '0px 0px -6% 0px',
        threshold: 0.08,
      },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [disabled])

  return (
    <div
      ref={ref}
      style={
        disabled || delayMs === 0
          ? undefined
          : { transitionDelay: `${delayMs}ms` }
      }
      className={`${className} ${
        disabled
          ? 'opacity-100 translate-y-0'
          : visible
            ? 'opacity-100 translate-y-0 motion-safe:transition-[opacity,transform] motion-safe:duration-500 motion-safe:ease-out'
            : 'opacity-0 translate-y-3.5 motion-safe:transition-[opacity,transform] motion-safe:duration-500 motion-safe:ease-out'
      }`}
    >
      {children}
    </div>
  )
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
        className={`h-14 w-14 shrink-0 rounded-lg border bg-white object-contain p-1 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out group-hover:scale-105 ${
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
  const [emailCopyStatus, setEmailCopyStatus] = useState<'idle' | 'ok' | 'error'>('idle')
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)
  const [brokenGearImages, setBrokenGearImages] = useState<Record<string, boolean>>({})
  const [brokenSlides, setBrokenSlides] = useState<Record<string, boolean>>({})
  const [activeSlide, setActiveSlide] = useState(0)
  const [isHeroHovered, setIsHeroHovered] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeSection, setActiveSection] = useState<SectionId>('setup')

  const copyTimerRef = useRef<number | null>(null)
  const emailTimerRef = useRef<number | null>(null)

  // Contact / sponsor form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [brief, setBrief] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const isDark = theme === 'dark'

  const heroSlides = useMemo<SlideItem[]>(() => {
    const items: SlideItem[] = []
    if (SITE_CONFIG.heroImage.src) {
      items.push({
        id: 'hero',
        src: SITE_CONFIG.heroImage.src,
        alt: SITE_CONFIG.heroImage.alt,
        caption: SITE_CONFIG.heroImage.caption,
      })
    }
    for (const photo of GALLERY_PHOTOS) {
      items.push({
        id: photo.id,
        src: photo.src,
        alt: photo.alt,
        caption: photo.caption,
      })
    }
    return items
  }, [])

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
            signatureBadge: 'Pièce clé',
            clipsTitle: 'Clips TikTok',
            clipsSubtitle: 'Derniers formats courts publiés.',
            kitTitle: 'Media Kit & formats',
            kitSubtitle: 'Collaborations et intégrations adaptées au format vertical.',
            contactTitle: 'Contact & collabs',
            contactSubtitle: 'Une marque, un test ou une question sur le setup.',
            copyEmail: 'Copier l’mail',
            emailCopied: 'Mail copié',
            emailCopyFailed: 'Copie impossible',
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
            signatureBadge: 'Core pick',
            clipsTitle: 'TikTok clips',
            clipsSubtitle: 'Recent vertical edits.',
            kitTitle: 'Media kit & formats',
            kitSubtitle: 'Clean integrations built for short-form video.',
            contactTitle: 'Contact & collabs',
            contactSubtitle: 'Brand inquiries, reviews, or setup questions.',
            copyEmail: 'Copy email',
            emailCopied: 'Email copied',
            emailCopyFailed: 'Copy failed',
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
    const list = GEAR_ITEMS.filter((item) => item.category === gearFilter)
    return [...list].sort((a, b) => {
      const aSig = SIGNATURE_GEAR_IDS.has(a.id) ? 0 : 1
      const bSig = SIGNATURE_GEAR_IDS.has(b.id) ? 0 : 1
      return aSig - bSig
    })
  }, [gearFilter])

  const setupNote = useMemo(() => {
    const raw = (SITE_CONFIG as { setupNote?: string | LocalizedText }).setupNote
    return resolveLocalized(raw, lang)
  }, [lang])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPrefersReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (heroSlides.length <= 1) return
    if (isHeroHovered || lightbox || prefersReducedMotion) return

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length)
    }, HERO_SLIDE_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [heroSlides.length, isHeroHovered, lightbox, prefersReducedMotion])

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
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0
      setScrollProgress(progress)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ids: SectionId[] = SITE_CONFIG.showClips
      ? ['setup', 'gear', 'clips', 'kit', 'contact']
      : ['setup', 'gear', 'kit', 'contact']

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as SectionId)
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.1, 0.3, 0.6],
      },
    )

    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      if (emailTimerRef.current !== null) {
        window.clearTimeout(emailTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
      if (e.key === 'ArrowRight' && typeof lightbox.index === 'number') {
        openSlideAt((lightbox.index + 1) % heroSlides.length)
      }
      if (e.key === 'ArrowLeft' && typeof lightbox.index === 'number') {
        openSlideAt((lightbox.index - 1 + heroSlides.length) % heroSlides.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox, lang, heroSlides])

  function openSlideAt(index: number) {
    const slide = heroSlides[index]
    if (!slide) return
    setActiveSlide(index)
    setLightbox({
      src: assetUrl(slide.src),
      alt: slide.alt,
      caption: resolveLocalized(slide.caption, lang),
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
    const sectionLabel =
      gearFilter === 'pc'
        ? lang === 'fr'
          ? 'PC'
          : 'PC Specs'
        : lang === 'fr'
          ? 'Périphériques'
          : 'Peripherals'
    const lines = filteredGear.map((item) => `• ${item.slot}: ${item.name}`)
    const payload = `${SITE_CONFIG.tiktok.handle} — ${sectionLabel}\n${lines.join('\n')}`
    const ok = await writeClipboard(payload)
    setCopyFeedback({ scope: 'all', ok })
    scheduleCopyReset()
  }

  async function handleCopyEmail() {
    const ok = await writeClipboard(SITE_CONFIG.contactEmail)
    setEmailCopyStatus(ok ? 'ok' : 'error')
    if (emailTimerRef.current !== null) {
      window.clearTimeout(emailTimerRef.current)
    }
    emailTimerRef.current = window.setTimeout(() => {
      setEmailCopyStatus('idle')
    }, 1800)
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

  const currentSlide = heroSlides[activeSlide] ?? heroSlides[0]

  const surfaceCard = isDark
    ? 'border-zinc-800/80 bg-zinc-900/60 backdrop-blur-xs'
    : 'border-zinc-200 bg-white/85 shadow-xs backdrop-blur-xs'
  const mutedText = isDark ? 'text-zinc-400' : 'text-zinc-600'
  const headingText = isDark ? 'text-white' : 'text-zinc-950'
  const sectionDivider = isDark ? 'border-zinc-900' : 'border-zinc-200/80'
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

  const navItems: { id: SectionId; label: string }[] = [
    { id: 'setup', label: copy.navSetup },
    { id: 'gear', label: copy.navGear },
    ...(SITE_CONFIG.showClips ? [{ id: 'clips' as const, label: copy.navClips }] : []),
    { id: 'kit', label: copy.navKit },
    { id: 'contact', label: copy.navContact },
  ]

  return (
    <div
      className={`relative min-h-screen overflow-x-clip antialiased motion-safe:transition-colors motion-safe:duration-200 ${
        isDark
          ? 'bg-zinc-950 text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-200'
          : 'bg-zinc-50 text-zinc-900 selection:bg-emerald-500/20 selection:text-zinc-950'
      }`}
    >
      {/* Ambient background: soft emerald glow + subtle wood/amber hint + faded dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className={`absolute -top-36 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full blur-3xl ${
            isDark ? 'bg-emerald-500/[0.08]' : 'bg-emerald-500/[0.09]'
          }`}
        />
        <div
          className={`absolute bottom-12 right-[-120px] h-[340px] w-[520px] rounded-full blur-3xl ${
            isDark ? 'bg-amber-500/[0.05]' : 'bg-amber-500/[0.07]'
          }`}
        />
        <div
          className="absolute inset-0 opacity-100"
          style={{
            backgroundImage: isDark
              ? 'radial-gradient(rgba(161, 161, 170, 0.14) 1px, transparent 1px)'
              : 'radial-gradient(rgba(24, 24, 27, 0.09) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            maskImage:
              'radial-gradient(ellipse 80% 65% at 50% 18%, #000 18%, transparent 82%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 65% at 50% 18%, #000 18%, transparent 82%)',
          }}
        />
      </div>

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
            {navItems.map((nav) => {
              const isActive = activeSection === nav.id
              return (
                <a
                  key={nav.id}
                  href={`#${nav.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative py-1 motion-safe:transition-colors ${
                    isActive
                      ? headingText
                      : isDark
                        ? 'hover:text-white'
                        : 'hover:text-zinc-950'
                  }`}
                >
                  {nav.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-center bg-emerald-500 motion-safe:transition-transform motion-safe:duration-200 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium motion-safe:transition-colors ${subtleBtn}`}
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
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium motion-safe:transition-colors ${subtleBtn}`}
              aria-label="Switch language"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang.toUpperCase()}
            </button>
          </div>
        </div>

        {/* Scroll progress bar */}
        <div
          aria-hidden="true"
          className={`h-0.5 w-full ${isDark ? 'bg-zinc-900' : 'bg-zinc-200/70'}`}
        >
          <div
            className="h-full origin-left bg-emerald-500 motion-safe:transition-transform motion-safe:duration-100 motion-safe:ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      <main id="top" className="relative z-10 mx-auto max-w-5xl space-y-20 px-4 py-12">
        {/* Hero & Setup */}
        <section id="setup" className="scroll-mt-24 space-y-6">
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
              {setupNote && (
                <p className="font-mono text-[11px] text-zinc-500">
                  {setupNote}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="#gear"
                className={`rounded-lg px-4 py-2 text-sm font-medium motion-safe:transition-all motion-safe:duration-200 active:scale-[0.98] ${primaryBtn}`}
              >
                {copy.heroCtaPrimary}
              </a>
              <a
                href={SITE_CONFIG.tiktok.url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium motion-safe:transition-all motion-safe:duration-200 active:scale-[0.98] ${subtleBtn}`}
              >
                {copy.heroCtaSecondary}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {heroSlides.length > 0 && (
            <figure
              onMouseEnter={() => setIsHeroHovered(true)}
              onMouseLeave={() => setIsHeroHovered(false)}
              className={`group overflow-hidden rounded-2xl border ${surfaceCard}`}
            >
              <button
                type="button"
                onClick={() => openSlideAt(activeSlide)}
                className="relative block aspect-video w-full overflow-hidden text-left"
              >
                {heroSlides.map((slide, idx) => {
                  const slideSrc = assetUrl(slide.src)
                  const isActive = idx === activeSlide
                  const isBroken = Boolean(brokenSlides[slide.id])

                  return (
                    <div
                      key={slide.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 motion-safe:transition-opacity motion-safe:duration-1000 motion-safe:ease-in-out ${
                        isActive ? 'z-10 opacity-100' : 'z-0 opacity-0'
                      }`}
                    >
                      {!isBroken && slideSrc ? (
                        <img
                          src={slideSrc}
                          alt={slide.alt}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          onError={() =>
                            setBrokenSlides((prev) => ({ ...prev, [slide.id]: true }))
                          }
                          className={`h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-[2000ms] motion-safe:ease-out ${
                            isActive ? 'scale-[1.01]' : 'scale-100'
                          }`}
                        />
                      ) : (
                        <div
                          className={`flex h-full w-full items-center justify-center text-xs ${mutedText} ${
                            isDark ? 'bg-zinc-950' : 'bg-zinc-100'
                          }`}
                        >
                          {slide.src}
                        </div>
                      )}
                    </div>
                  )
                })}
              </button>

              <figcaption
                className={`flex items-center justify-between gap-3 border-t px-4 py-2.5 text-xs ${mutedText} ${
                  isDark ? 'border-zinc-800/70' : 'border-zinc-200'
                }`}
              >
                <span className="truncate">
                  {resolveLocalized(currentSlide?.caption, lang)}
                </span>

                {heroSlides.length > 1 && (
                  <div className="flex shrink-0 items-center gap-1.5" role="tablist" aria-label="Setup slides">
                    {heroSlides.map((slide, idx) => {
                      const active = idx === activeSlide
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`Slide ${idx + 1}`}
                          onClick={() => setActiveSlide(idx)}
                          className={`h-1.5 rounded-full motion-safe:transition-all motion-safe:duration-300 ${
                            active
                              ? 'w-5 bg-emerald-500'
                              : isDark
                                ? 'w-1.5 bg-zinc-700 hover:bg-zinc-500'
                                : 'w-1.5 bg-zinc-300 hover:bg-zinc-500'
                          }`}
                        />
                      )
                    })}
                  </div>
                )}
              </figcaption>
            </figure>
          )}

          {/* Gallery */}
          <div className="space-y-3">
            <h2 className={`text-sm font-medium ${mutedText}`}>{copy.galleryTitle}</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {GALLERY_PHOTOS.map((photo, idx) => {
                const photoSrc = assetUrl(photo.src)
                const slideIdx = heroSlides.findIndex((s) => s.id === photo.id)
                const targetIdx = slideIdx >= 0 ? slideIdx : idx
                const isSelectedInHero = targetIdx === activeSlide

                return (
                  <Reveal key={photo.id} delayMs={idx * 70} disabled={prefersReducedMotion}>
                    <figure
                      className={`group overflow-hidden rounded-xl border motion-safe:transition-colors motion-safe:duration-200 ${surfaceCard} ${
                        isSelectedInHero
                          ? isDark
                            ? 'border-emerald-500/40'
                            : 'border-emerald-600/40'
                          : isDark
                            ? 'hover:border-zinc-700'
                            : 'hover:border-zinc-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => openSlideAt(targetIdx)}
                        className="block w-full overflow-hidden text-left"
                      >
                        {!brokenSlides[photo.id] ? (
                          <img
                            src={photoSrc}
                            alt={photo.alt}
                            loading="lazy"
                            onError={() =>
                              setBrokenSlides((prev) => ({ ...prev, [photo.id]: true }))
                            }
                            className="aspect-video w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out group-hover:scale-[1.03]"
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
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* Gear */}
        <section
          id="gear"
          className={`scroll-mt-24 space-y-5 border-t pt-12 ${sectionDivider}`}
        >
          <Reveal disabled={prefersReducedMotion}>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs text-amber-500/80">01</span>
                  <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
                    {copy.gearTitle}
                  </h2>
                  <span className="font-mono text-xs text-zinc-500">
                    {filteredGear.length}
                  </span>
                </div>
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
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium motion-safe:transition-all motion-safe:duration-200 active:scale-[0.97] ${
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
                  className={`inline-flex min-w-[116px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium motion-safe:transition-all motion-safe:duration-200 active:scale-[0.97] ${subtleBtn}`}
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
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredGear.map((item) => {
              const isSignature = SIGNATURE_GEAR_IDS.has(item.id)
              const itemFeedback =
                copyFeedback?.scope === 'item' && copyFeedback.itemId === item.id
                  ? copyFeedback
                  : null
              return (
                <div
                  key={item.id}
                  className={`group flex flex-col justify-between gap-3 rounded-xl border p-4 motion-safe:transition-colors motion-safe:duration-200 ${surfaceCard} ${
                    isSignature
                      ? isDark
                        ? 'border-amber-500/30 hover:border-amber-400/50'
                        : 'border-amber-600/30 hover:border-amber-600/50'
                      : isDark
                        ? 'hover:border-zinc-700'
                        : 'hover:border-zinc-300'
                  }`}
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
                        {isSignature && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                              isDark
                                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                                : 'border-amber-600/25 bg-amber-50 text-amber-800'
                            }`}
                          >
                            {copy.signatureBadge}
                          </span>
                        )}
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
                      className={`inline-flex min-w-[74px] items-center justify-center gap-1 rounded-md border px-2.5 py-1 text-xs motion-safe:transition-colors ${miniBtn}`}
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
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs motion-safe:transition-colors ${miniBtn}`}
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
          <section
            id="clips"
            className={`scroll-mt-24 space-y-4 border-t pt-12 ${sectionDivider}`}
          >
            <Reveal disabled={prefersReducedMotion}>
              <div>
                <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
                  {copy.clipsTitle}
                </h2>
                <p className={`text-sm ${mutedText}`}>{copy.clipsSubtitle}</p>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-3">
              {TIKTOK_CLIPS.map((clip, idx) => (
                <Reveal key={clip.id} delayMs={idx * 70} disabled={prefersReducedMotion}>
                  <a
                    href={clip.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`group flex h-full flex-col justify-between rounded-xl border p-4 motion-safe:transition-colors motion-safe:duration-200 ${surfaceCard} ${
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
                        className={`font-medium motion-safe:transition-colors ${headingText} ${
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
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Media Kit */}
        <section
          id="kit"
          className={`scroll-mt-24 space-y-4 border-t pt-12 ${sectionDivider}`}
        >
          <Reveal disabled={prefersReducedMotion}>
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs text-amber-500/80">02</span>
                <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
                  {copy.kitTitle}
                </h2>
              </div>
              <p className={`text-sm ${mutedText}`}>{copy.kitSubtitle}</p>
            </div>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-3">
            {MEDIA_KIT_FORMATS.map((fmt, idx) => (
              <Reveal key={fmt.id} delayMs={idx * 70} disabled={prefersReducedMotion}>
                <div
                  className={`h-full rounded-xl border p-4 motion-safe:transition-colors motion-safe:duration-200 ${surfaceCard} ${
                    isDark ? 'hover:border-zinc-700' : 'hover:border-zinc-300'
                  }`}
                >
                  <h3 className={`font-medium ${headingText}`}>
                    {resolveLocalized(fmt.label, lang)}
                  </h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    {resolveLocalized(fmt.detail, lang)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          className={`scroll-mt-24 space-y-4 border-t pt-12 ${sectionDivider}`}
        >
          <Reveal disabled={prefersReducedMotion}>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs text-amber-500/80">03</span>
                  <h2 className={`text-2xl font-semibold tracking-tight ${headingText}`}>
                    {copy.contactTitle}
                  </h2>
                </div>
                <p className={`text-sm ${mutedText}`}>{copy.contactSubtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className={`inline-flex items-center gap-1.5 text-sm hover:underline ${
                    isDark ? 'text-emerald-300' : 'text-emerald-700'
                  }`}
                >
                  <Mail className="h-4 w-4" />
                  {SITE_CONFIG.contactEmail}
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex min-w-[104px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium motion-safe:transition-colors ${subtleBtn}`}
                >
                  {emailCopyStatus === 'ok' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      {copy.emailCopied}
                    </>
                  ) : emailCopyStatus === 'error' ? (
                    <>
                      <X className="h-3.5 w-3.5 text-rose-500" />
                      {copy.emailCopyFailed}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {copy.copyEmail}
                    </>
                  )}
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={90} disabled={prefersReducedMotion}>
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
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none motion-safe:transition-colors ${inputCls}`}
                  />
                </label>
                <label className={`space-y-1 text-xs ${mutedText}`}>
                  <span>{copy.labelEmail}</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none motion-safe:transition-colors ${inputCls}`}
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
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none motion-safe:transition-colors ${inputCls}`}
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
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium motion-safe:transition-all motion-safe:duration-200 active:scale-[0.98] disabled:opacity-60 ${primaryBtn}`}
                >
                  <Send className="h-3.5 w-3.5" />
                  {status === 'sending' ? copy.sending : copy.submit}
                </button>
              </div>
            </form>
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer
        className={`relative z-10 border-t ${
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
              className={`motion-safe:transition-colors ${isDark ? 'hover:text-zinc-300' : 'hover:text-zinc-800'}`}
            >
              {SITE_CONFIG.tiktok.handle}
            </a>
            <a
              href="#top"
              className={`motion-safe:transition-colors ${isDark ? 'hover:text-zinc-300' : 'hover:text-zinc-800'}`}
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs motion-safe:animate-[fadeIn_180ms_ease-out]"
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
              className="absolute right-3 top-3 z-10 rounded-lg bg-zinc-900/90 p-2 text-zinc-200 motion-safe:transition-colors hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>

            {typeof lightbox.index === 'number' && heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    openSlideAt((lightbox.index! - 1 + heroSlides.length) % heroSlides.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-lg bg-zinc-900/90 p-2 text-zinc-200 motion-safe:transition-colors hover:bg-zinc-800"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => openSlideAt((lightbox.index! + 1) % heroSlides.length)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-lg bg-zinc-900/90 p-2 text-zinc-200 motion-safe:transition-colors hover:bg-zinc-800"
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