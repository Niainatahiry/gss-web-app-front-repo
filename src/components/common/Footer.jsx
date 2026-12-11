import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowUp,
  ArrowUpRight,
} from 'lucide-react'
import markSrc from '../../assets/logos/gss-logo-transparent-for-dark-background.png'
import { scrollToTop } from '../../utils/scrollToTop'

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
  { label: 'Mon panier', to: '/checkout?etape=panier' },
]

const linkClass =
  'group inline-flex items-center gap-2 rounded-sm font-body text-sm text-white/65 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700'

const dashClass =
  'h-px w-0 bg-secondary transition-[width] duration-200 group-hover:w-3'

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

function FooterColumn({ title, links }) {
  return (
    <div>
      <h3 className="font-heading text-2xl uppercase leading-none tracking-[0.06em] text-white sm:whitespace-nowrap sm:text-3xl">
        {title}
      </h3>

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

  return (
    <footer
      aria-labelledby="footer-heading"
      className="relative isolate overflow-hidden bg-surface-deep/95 font-body text-white/90"
    >
      {/* Large cropped brand mark peeking from the bottom-right corner. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-12 hidden w-[18rem] select-none min-[1800px]:block"
      >
        <img src={markSrc} alt="" className="h-auto w-full" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-32 h-96 w-96 rounded-full bg-secondary/[0.07] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-24 h-[26rem] w-[26rem] rounded-full bg-tertiary/[0.08] blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[88rem] px-4 sm:px-6 lg:px-10">
        <h2 id="footer-heading" className="sr-only">Pied de page GSS</h2>

        {/* ── Brand + directory ────────────────────────────────────────── */}
        <div className="flex flex-col gap-10 pt-14 pb-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16 lg:pt-20 lg:pb-12">
          <div className="min-w-0 lg:max-w-[34rem]">
            <h2 className="font-heading text-[clamp(2.75rem,4.6vw,4.5rem)] uppercase leading-[0.88] tracking-[0.01em]">
              Ton prochain
              <span className="block">jeu t'attend.</span>
            </h2>

            <p className="mt-5 font-display font-medium text-[10px] uppercase tracking-[0.24em] text-white/45">
              Jeux vidéo · Madagascar
            </p>

            <p className="mt-6 text-sm leading-relaxed text-white/65 sm:text-base">
              Des clés et des comptes pour tes jeux préférés, livrés en quelques minutes.
              Une boutique pensée à Madagascar, pour jouer sans frontières.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link
                to="/search"
                className="group inline-flex h-13 items-center justify-center gap-2 rounded-control bg-secondary px-6 font-body text-sm font-semibold text-secondary-700 shadow-slab [--slab-x:3px] [--slab-y:5px] transition-[background-color,transform] duration-200 ease-material hover:bg-secondary-100 active:translate-y-px active:[--slab-x:0px] active:[--slab-y:0px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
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
                className="inline-flex h-13 items-center justify-center gap-2 rounded-control border border-white/15 px-6 font-body text-sm font-semibold text-white/90 transition-colors duration-200 hover:border-white/30 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <FacebookIcon className="h-4 w-4" />
                Suivre la page
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:flex lg:flex-1 lg:justify-end lg:gap-x-16">
            <FooterColumn title="Explorer" links={SHOP_LINKS} />
            <FooterColumn title="Plateformes" links={PLATFORM_LINKS} />
            <FooterColumn title="Mon compte" links={ACCOUNT_LINKS} />
          </div>
        </div>

        {/* ── Legal bar ───────────────────────────────────────────────── */}
        <div className="relative z-10 flex flex-col gap-5 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="font-display font-medium text-[10px] uppercase tracking-[0.16em] text-white/35">
              © 2026 GSS — Tous droits réservés.
            </p>
            <span aria-hidden="true" className="hidden h-3 w-px bg-white/10 sm:block" />
            <p className="font-display font-medium text-[10px] uppercase tracking-[0.16em] text-white/35">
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
              className="ml-0 inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-display font-medium text-[9px] uppercase tracking-[0.14em] text-white/55 transition-colors duration-200 hover:border-secondary/40 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary sm:ml-2"
            >
              Haut de page
              <ArrowUp size={12} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Oversized wordmark — clipped by the footer, purely decorative. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 select-none overflow-hidden">
        <p className="translate-y-[0.18em] whitespace-nowrap text-center font-heading text-[22vw] leading-[0.62] tracking-tight text-white/[0.012]">
          GAMESSOURCES
        </p>
      </div>
    </footer>
  )
}

export default Footer
