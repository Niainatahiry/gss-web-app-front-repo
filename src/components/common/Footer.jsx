import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowUp,
  ArrowUpRight,
  HeartHandshake,
  Plus,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import logoSrc from '../../assets/logos/gss-logo-with-white-text.png'

const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61578280547049'

const SHOP_LINKS = [
  { label: 'Tous les jeux', to: '/search' },
  { label: 'Nouveautés', to: '/search?sort=createdAt:desc' },
  { label: 'Promotions', to: '/search?sort=discount:desc' },
  { label: 'Petits prix', to: '/search?sort=price:asc' },
  { label: 'Avis clients', to: '/#avis' },
]

const PLATFORM_LINKS = [
  { label: 'Steam', to: '/search?platform=STEAM' },
  { label: 'Epic Games', to: '/search?platform=EPIC' },
  { label: 'GOG', to: '/search?platform=GOG' },
  { label: 'EA App', to: '/search?platform=EA_APP' },
  { label: 'Ubisoft', to: '/search?platform=UBISOFT' },
  { label: 'Microsoft Store', to: '/search?platform=MS_STORE' },
  { label: 'Battle.net', to: '/search?platform=BATTLE_NET' },
  { label: 'Rockstar', to: '/search?platform=ROCKSTAR' },
]

const ACCOUNT_LINKS = [
  { label: 'Se connecter', to: '/auth' },
  { label: 'Créer un compte', to: '/auth?mode=register' },
  { label: 'Mon panier', to: '/cart' },
]

const MARQUEE_ITEMS = [
  'Livraison instantanée',
  'Clés vérifiées',
  'Paiement sécurisé',
  'Support local',
  'Madagascar',
]

const linkClass =
  'group inline-flex items-center gap-2 rounded-sm font-body text-sm text-primary-200/70 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700'

const dashClass =
  'h-px w-0 bg-secondary transition-all duration-200 group-hover:w-3'

function FacebookIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

function Marquee() {
  return (
    <div
      className="relative overflow-hidden border-b border-primary-700/10 bg-secondary text-primary-700"
      aria-hidden="true"
    >
      <div className="footer-marquee flex w-max py-2.5">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 items-center gap-6 pr-6 font-mono text-[10px] font-bold uppercase tracking-[0.24em]"
          >
            {MARQUEE_ITEMS.map((item) => (
              <span key={`${copy}-${item}`} className="flex shrink-0 items-center gap-6">
                {item}
                <span className="text-primary-700/40">//</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function FooterColumn({ index, title, links }) {
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[10px] font-bold tracking-widest text-secondary">
          {index}
        </span>
        <h3 className="font-display text-[11px] font-semibold uppercase tracking-[0.24em] text-white">
          {title}
        </h3>
      </div>

      <ul className="mt-5 space-y-2.5">
        {links.map((link) => (
          <li key={link.to ?? link.label}>
            {link.href ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                <span aria-hidden="true" className={dashClass} />
                {link.label}
              </a>
            ) : (
              <Link to={link.to} className={linkClass}>
                <span aria-hidden="true" className={dashClass} />
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function CornerBrackets() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-2">
      <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-secondary/40" />
      <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-secondary/40" />
      <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-secondary/40" />
      <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-secondary/40" />
    </div>
  )
}

function ServiceCard() {
  return (
    <aside
      className="relative overflow-hidden rounded-card border border-white/12 bg-white/[0.045] p-5 shadow-e3 backdrop-blur-sm sm:p-6"
      aria-label="Informations sur la boutique"
    >
      <CornerBrackets />

      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-white/40">
          GSS / Service
        </p>
        <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-white/40">
          Mada
        </span>
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-white">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary" />
        </span>
        Boutique en ligne
        <span className="ml-auto font-mono text-[9px] tracking-widest text-secondary/80">
          OUVERTE
        </span>
      </div>

      <ul className="mt-5 space-y-4">
        <li className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] text-secondary">
            <Zap size={15} strokeWidth={2} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-white/90">
              Livraison instantanée
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-white/45">
              Ta commande arrive par e-mail, sans attente.
            </span>
          </span>
        </li>

        <li className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] text-secondary">
            <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-white/90">
              Clés vérifiées
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-white/45">
              Chaque offre est contrôlée avant publication.
            </span>
          </span>
        </li>

        <li className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] text-secondary">
            <HeartHandshake size={15} strokeWidth={2} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-white/90">
              Support local
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-white/45">
              Une vraie équipe, qui parle ta langue.
            </span>
          </span>
        </li>
      </ul>

      <a
        href={FACEBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex items-center justify-between gap-3 rounded-control border border-white/10 bg-white/[0.03] px-3.5 py-3 text-xs font-semibold text-white/80 transition-colors duration-200 hover:border-secondary/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
      >
        Écrire à l'équipe
        <ArrowUpRight size={15} strokeWidth={2.5} className="text-secondary" aria-hidden="true" />
      </a>
    </aside>
  )
}

function SupportCard() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-card border border-secondary/20 bg-secondary/[0.06] p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-secondary/10 blur-2xl"
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-secondary/80">
            Support / local
          </p>
          <HeartHandshake size={18} strokeWidth={2} className="text-secondary/70" aria-hidden="true" />
        </div>

        <h3 className="mt-4 font-heading text-3xl leading-none text-white">
          Besoin d'un coup de main ?
        </h3>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/55">
          Une question sur une commande, une clé ou une activation ? L'équipe te répond depuis Madagascar.
        </p>

        <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
          {[
            {
              question: 'Comment recevoir ma clé ?',
              answer: 'Par e-mail, dès que le paiement est confirmé.',
            },
            {
              question: 'Où activer mon jeu ?',
              answer: 'Les instructions sont indiquées sur chaque fiche produit.',
            },
          ].map((item) => (
            <details key={item.question} className="group py-2.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-body text-xs font-semibold text-white/70 transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus
                  size={12}
                  strokeWidth={2.5}
                  aria-hidden="true"
                  className="shrink-0 text-secondary transition-transform duration-200 group-open:rotate-45"
                />
              </summary>
              <p className="mt-1.5 text-xs leading-relaxed text-white/45">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="relative mt-4 space-y-2">
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 rounded-control bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-700 transition-colors duration-200 hover:bg-secondary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
        >
          Nous écrire
          <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
        </a>

        <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">
          <ShieldCheck size={12} strokeWidth={2} className="text-secondary/70" aria-hidden="true" />
          Paiement sécurisé · Livraison numérique
        </p>
      </div>
    </div>
  )
}

function Footer() {
  const { hash } = useLocation()

  // Keeps in-page links (e.g. /#avis) working after an SPA navigation.
  useEffect(() => {
    if (!hash) return

    const id = decodeURIComponent(hash.slice(1))
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [hash])

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <footer
      aria-labelledby="footer-heading"
      className="relative isolate overflow-hidden bg-primary-700 text-primary-100"
    >
      <Marquee />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-32 h-96 w-96 rounded-full bg-secondary/[0.07] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-24 h-[26rem] w-[26rem] rounded-full bg-tertiary/[0.08] blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[88rem] px-4 sm:px-6 lg:px-10">
        {/* ── Editorial opener ─────────────────────────────────────────── */}
        <div className="grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end lg:gap-16 lg:py-20 xl:gap-24">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700"
              aria-label="GSS — Accueil"
            >
              <img src={logoSrc} alt="GSS" className="h-9 w-auto" />
              <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 sm:block" />
              <span className="hidden font-mono text-[9px] uppercase leading-relaxed tracking-[0.24em] text-white/45 sm:block">
                Jeux vidéo
                <br />
                Madagascar
              </span>
            </Link>

            <p className="mt-8 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-secondary">
              <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-secondary" />
              GSS // Game sources
            </p>

            <h2
              id="footer-heading"
              className="mt-6 font-heading text-[clamp(3.6rem,9vw,7.75rem)] uppercase leading-[0.82] tracking-[0.01em]"
            >
              Ton prochain
              <span className="block">
                <span className="text-secondary">jeu</span>{' '}
                <span className="text-white/30">t'attend.</span>
              </span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-primary-200/70 sm:text-base">
              Des clés et des comptes pour tes jeux préférés, livrés en quelques minutes.
              Une boutique pensée à Madagascar, pour jouer sans frontières.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link
                to="/search"
                className="group inline-flex h-13 items-center justify-center gap-2 rounded-control bg-secondary px-6 font-body text-sm font-semibold text-secondary-700 shadow-slab [--slab-x:3px] [--slab-y:5px] transition-all duration-200 ease-material hover:bg-secondary-100 active:translate-y-px active:[--slab-x:0px] active:[--slab-y:0px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
              >
                Explorer la boutique
                <ArrowUpRight
                  size={16}
                  strokeWidth={2.5}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-control border border-white/15 px-6 font-body text-sm font-semibold text-primary-100 transition-colors duration-200 hover:border-white/30 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <FacebookIcon className="h-4 w-4" />
                Suivre la page
              </a>
            </div>
          </div>

          <ServiceCard />
        </div>

        {/* ── Platforms ───────────────────────────────────────────────── */}
        <div className="border-t border-white/10 py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-white/35">
                Plateformes
              </p>
              <span aria-hidden="true" className="h-px w-8 bg-white/10" />
              <p className="font-body text-xs text-white/40">Choisis ton launcher</p>
            </div>

            <ul className="flex flex-wrap gap-2">
              {PLATFORM_LINKS.map((platform) => (
                <li key={platform.to}>
                  <Link
                    to={platform.to}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55 transition-colors duration-200 hover:border-secondary/40 hover:bg-secondary/5 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                  >
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-current opacity-60" />
                    {platform.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Directory ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/10 py-12 sm:grid-cols-3 lg:grid-cols-12 lg:gap-8 lg:py-14">
          <div className="lg:col-span-3">
            <FooterColumn index="01" title="Explorer" links={SHOP_LINKS} />
          </div>

          <div className="lg:col-span-3">
            <FooterColumn index="02" title="Plateformes" links={PLATFORM_LINKS} />
          </div>

          <div className="lg:col-span-2">
            <FooterColumn index="03" title="Mon compte" links={ACCOUNT_LINKS} />
          </div>

          <div className="col-span-2 sm:col-span-3 lg:col-span-4">
            <SupportCard />
          </div>
        </div>

        {/* ── Legal bar ───────────────────────────────────────────────── */}
        <div className="relative z-10 flex flex-col gap-5 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              © 2026 GSS — Tous droits réservés.
            </p>
            <span aria-hidden="true" className="hidden h-3 w-px bg-white/10 sm:block" />
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              Conçu à Madagascar
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href="#"
              className="rounded-sm font-body text-xs text-white/50 transition-colors duration-200 hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700"
            >
              Conditions générales
            </a>
            <a
              href="#"
              className="rounded-sm font-body text-xs text-white/50 transition-colors duration-200 hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700"
            >
              Confidentialité
            </a>
            <a
              href="#"
              className="rounded-sm font-body text-xs text-white/50 transition-colors duration-200 hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700"
            >
              Mentions légales
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              className="ml-0 inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/55 transition-colors duration-200 hover:border-secondary/40 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary sm:ml-2"
            >
              Haut de page
              <ArrowUp size={12} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Oversized wordmark — clipped by the footer, purely decorative. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 select-none overflow-hidden">
        <p className="translate-y-[0.18em] whitespace-nowrap text-center font-heading text-[22vw] leading-[0.62] tracking-tight text-white/[0.025]">
          GAMESSOURCES
        </p>
      </div>
    </footer>
  )
}

export default Footer
