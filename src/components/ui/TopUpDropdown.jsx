// src/components/ui/TopUpDropdown.jsx
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, ChevronRight, Gem } from 'lucide-react'
import NavItem from './NavItem'
import Button from './Button'
import { cn } from '../../lib/cn'

/* 3:2 card artwork, one per pack — Free Fire and PUBG test batches. */
import freeFire110 from '../../assets/topups/free-fire-110.webp'
import freeFire231 from '../../assets/topups/free-fire-231.webp'
import freeFire583 from '../../assets/topups/free-fire-583.webp'
import freeFire1188 from '../../assets/topups/free-fire-1188.webp'
import pubg60 from '../../assets/topups/pubg-60.webp'
import pubg350 from '../../assets/topups/pubg-350.webp'
import pubg660 from '../../assets/topups/pubg-660.webp'
import pubg1800 from '../../assets/topups/pubg-1800.webp'

const CURRENCY = 'AR'

/* Placeholder catalogue. The real top-up games, packs and special offers will
   be managed from the admin back-office, so this list is deliberately static
   for now. */
/* Cover art comes from FazerCards (`GET /topups?include_ui=1` → `imageurl`).
   Roblox has no direct top-up category, so its gift-card cover is used for the
   preview. Images are square; `GameAvatar` falls back to the initial when one
   fails to load. */
const topUpGames = [
  {
    id: 'mobile-legends',
    name: 'Mobile Legends',
    studio: 'Moonton',
    imageUrl:
      'https://reseller.fazercards.com/api/v2/media/game-key-covers/9efc29a9-94e1-4983-9435-fadbba0553b6.webp',
    offers: [
      { id: 'ml-86', label: '86 Diamants', originalPrice: 15000, salePrice: 12000 },
      { id: 'ml-172', label: '172 Diamants', originalPrice: 28000, salePrice: 23000 },
      { id: 'ml-344', label: '344 Diamants', originalPrice: 52000, salePrice: 45000 },
      { id: 'ml-688', label: '688 Diamants', originalPrice: 98000, salePrice: 88000 },
    ],
    special: {
      badge: 'Offre du moment',
      highlight: '+20%',
      title: 'Bonus de recharge',
      description: '20 % de diamants offerts sur tous les packs de 344 diamants et plus.',
    },
  },
  {
    id: 'free-fire',
    name: 'Free Fire',
    studio: 'Garena',
    imageUrl:
      'https://reseller.fazercards.com/api/v2/media/game-key-covers/1f2429dd-e2eb-4f3d-84e7-ba391a2244c4.png',
    offers: [
      { id: 'ff-110', label: '110 Diamants', cardImageUrl: freeFire110, originalPrice: 13000, salePrice: 10500 },
      { id: 'ff-231', label: '231 Diamants', cardImageUrl: freeFire231, originalPrice: 27000, salePrice: 22000 },
      { id: 'ff-583', label: '583 Diamants', cardImageUrl: freeFire583, originalPrice: 62000, salePrice: 52000 },
      { id: 'ff-1188', label: '1 188 Diamants', cardImageUrl: freeFire1188, originalPrice: 120000, salePrice: 98000 },
    ],
    special: {
      badge: 'Offre du moment',
      highlight: '-15%',
      title: 'Pack survivant',
      description: '15 % de réduction sur le pack de 1 080 diamants, jusqu\'à dimanche.',
    },
  },
  {
    id: 'pubg-mobile',
    name: 'PUBG Mobile',
    studio: 'Level Infinite',
    imageUrl:
      'https://reseller.fazercards.com/api/v2/media/game-key-covers/83a9c376-0c7e-4ffa-9747-bfc844ae4060.webp',
    offers: [
      { id: 'pubg-60', label: '60 UC', cardImageUrl: pubg60, originalPrice: 12000, salePrice: 10000 },
      { id: 'pubg-350', label: '350 UC', cardImageUrl: pubg350, originalPrice: 55000, salePrice: 46000 },
      { id: 'pubg-660', label: '660 UC', cardImageUrl: pubg660, originalPrice: 105000, salePrice: 88000 },
      { id: 'pubg-1800', label: '1 800 UC', cardImageUrl: pubg1800, originalPrice: 270000, salePrice: 225000 },
    ],
    special: {
      badge: 'Offre du moment',
      highlight: '+10%',
      title: 'Bonus UC',
      description: '10 % d\'UC en plus sur les recharges de 660 UC et plus.',
    },
  },
  {
    id: 'genshin-impact',
    name: 'Genshin Impact',
    studio: 'HoYoverse',
    imageUrl:
      'https://reseller.fazercards.com/api/v2/media/game-key-covers/0f71c0f6-2108-4e5c-913e-bf9cec15f29d.jpg',
    offers: [
      { id: 'gi-60', label: '60 Cristaux', originalPrice: 12000, salePrice: 10000 },
      { id: 'gi-300', label: '300 Cristaux', originalPrice: 55000, salePrice: 47000 },
      { id: 'gi-980', label: '980 Cristaux', originalPrice: 165000, salePrice: 140000 },
      { id: 'gi-1980', label: '1 980 Cristaux', originalPrice: 320000, salePrice: 275000 },
    ],
    special: {
      badge: 'Offre du moment',
      highlight: '+15%',
      title: 'Pack de bienvenue',
      description: '15 % de cristaux bonus sur le premier achat du mois.',
    },
  },
  {
    id: 'cod-mobile',
    name: 'Call of Duty: Mobile',
    studio: 'Activision',
    imageUrl:
      'https://reseller.fazercards.com/api/v2/media/game-key-covers/3041b770-484a-44d0-b286-8ea40a4e4798.webp',
    offers: [
      { id: 'cod-80', label: '80 CP', originalPrice: 12000, salePrice: 9500 },
      { id: 'cod-420', label: '420 CP', originalPrice: 58000, salePrice: 47000 },
      { id: 'cod-880', label: '880 CP', originalPrice: 115000, salePrice: 92000 },
      { id: 'cod-2400', label: '2 400 CP', originalPrice: 295000, salePrice: 240000 },
    ],
    special: {
      badge: 'Offre du moment',
      highlight: '-20%',
      title: 'Pack opérateur',
      description: '20 % de réduction sur le pack de 2 400 CP pour la saison en cours.',
    },
  },
  {
    id: 'roblox',
    name: 'Roblox',
    studio: 'Roblox Corporation',
    imageUrl:
      'https://reseller.fazercards.com/api/v2/media/game-key-covers/95538766-ac96-467d-9675-3d9e0baa7b1e.webp',
    offers: [
      { id: 'rbx-400', label: '400 Robux', originalPrice: 25000, salePrice: 21000 },
      { id: 'rbx-800', label: '800 Robux', originalPrice: 48000, salePrice: 40000 },
      { id: 'rbx-1700', label: '1 700 Robux', originalPrice: 98000, salePrice: 82000 },
      { id: 'rbx-4500', label: '4 500 Robux', originalPrice: 250000, salePrice: 210000 },
    ],
    special: {
      badge: 'Offre du moment',
      highlight: '+10%',
      title: 'Bonus Robux',
      description: '10 % de Robux offerts sur les packs de 1 700 Robux et plus.',
    },
  },
]

function GameAvatar({ game, isActive }) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(game.imageUrl) && !failed

  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-control bg-surface-deep',
        'font-display text-sm font-semibold ring-1 ring-white/10 transition-colors duration-200',
        isActive ? 'text-white' : 'text-white/60 group-hover:text-white'
      )}
    >
      {showImage ? (
        <img
          src={game.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        game.name.charAt(0)
      )}
    </span>
  )
}

function GameRow({ game, isActive, onActivate }) {
  return (
    <a
      href="#"
      title={game.name}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={(event) => {
        // Placeholder: the game page does not exist yet, so the click keeps the
        // preview instead of jumping to the top of the page.
        event.preventDefault()
        onActivate()
      }}
      className={cn(
        'group flex items-center gap-3 rounded-control px-3 py-2 transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary',
        'focus-visible:ring-offset-2 focus-visible:ring-offset-primary',
        isActive
          ? 'bg-white/10 text-white ring-1 ring-white/15'
          : 'text-white/70 hover:bg-white/5 hover:text-white'
      )}
    >
      <GameAvatar game={game} isActive={isActive} />

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{game.name}</span>
        <span className="block truncate text-xs text-white/45">{game.studio}</span>
      </span>

      <ChevronRight
        size={14}
        strokeWidth={2}
        className={cn(
          'shrink-0 transition-opacity duration-200',
          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
        )}
      />
    </a>
  )
}

function OfferTile({ offer }) {
  const hasDiscount = offer.salePrice < offer.originalPrice
  const discount = hasDiscount
    ? Math.round((1 - offer.salePrice / offer.originalPrice) * 100)
    : 0

  return (
    <a
      href="#"
      className={cn(
        'group relative flex aspect-[3/2] flex-col justify-end overflow-hidden rounded-control bg-white/5 p-4',
        'ring-1 ring-white/10 shadow-e1 transition-[background-color,box-shadow] duration-200 ease-material',
        'hover:bg-white/10 hover:ring-white/20 hover:shadow-e2',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary',
        'focus-visible:ring-offset-2 focus-visible:ring-offset-primary'
      )}
    >
      {offer.cardImageUrl && (
        <>
          <img
            src={offer.cardImageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-surface-deep via-surface-deep/70 to-transparent" />
        </>
      )}

      <div className="relative min-w-0">
        <p className="truncate text-sm font-semibold text-white">{offer.label}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          {hasDiscount && (
            <span className="rounded-full bg-surface-deep/80 px-2 py-0.5 text-xs font-bold tabular-nums text-white ring-1 ring-white/15">
              -{discount}%
            </span>
          )}
          {hasDiscount && (
            <span className="text-xs text-white/50 line-through">
              {offer.originalPrice.toLocaleString()}
            </span>
          )}
          <span className="text-sm font-bold text-white">
            {offer.salePrice.toLocaleString()} {CURRENCY}
          </span>
        </div>
      </div>
    </a>
  )
}

function SpecialOfferCard({ game }) {
  const { special } = game

  return (
    <div
      className={cn(
        'relative flex flex-1 flex-col justify-end overflow-hidden rounded-card p-5',
        'bg-linear-to-br from-tertiary-550 via-tertiary-600 to-primary-700',
        'ring-1 ring-white/10 shadow-e3'
      )}
    >
      <Gem
        aria-hidden="true"
        size={180}
        strokeWidth={1}
        className="pointer-events-none absolute -right-10 -top-10 text-white/[0.06]"
      />

      <div className="relative">
        <span className="inline-block rounded-sm bg-secondary px-2 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-secondary-700">
          {special.badge}
        </span>

        <p className="mt-4 font-heading text-6xl leading-none text-secondary">
          {special.highlight}
        </p>
        <h4 className="mt-1 font-heading text-2xl uppercase leading-none tracking-[0.06em] text-white">
          {special.title}
        </h4>
        <p className="mt-2 text-sm leading-snug text-white/70">
          {special.description}
        </p>

        <Button
          size="sm"
          className="mt-5"
          aria-label={`Parcourir l'offre ${special.title}`}
        >
          Parcourir
          <ArrowRight size={14} strokeWidth={2.5} />
        </Button>
      </div>
    </div>
  )
}

/**
 * "Top up" nav dropdown. Uses the same full-width mega panel as BrowseDropdown
 * (hover to open, click to toggle, click outside to close) laid out in three
 * columns: the list of games, the active game's popular packs, and the special
 * offer of the moment. The last hovered (or focused) game stays active.
 */
function TopUpDropdown({ isOpen, onOpenChange }) {
  const containerRef = useRef(null)
  const [activeGameId, setActiveGameId] = useState(topUpGames[0].id)

  const activeGame =
    topUpGames.find((game) => game.id === activeGameId) ?? topUpGames[0]

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        onOpenChange(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onOpenChange])

  return (
    <div
      ref={containerRef}
      className="relative flex h-full items-center"
      onMouseLeave={() => onOpenChange(false)}
    >
      <NavItem
        onClick={() => onOpenChange(!isOpen)}
        onMouseEnter={() => onOpenChange(true)}
        active={isOpen}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        Top up
        <ChevronDown
          size={16}
          strokeWidth={2}
          className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </NavItem>

      {isOpen && (
        <div
          className="fixed left-0 right-0 top-36 z-40 border-y border-primary-100/10 bg-menu-surface shadow-e4"
          onMouseEnter={() => onOpenChange(true)}
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-12 gap-8">

              {/* Games offering top-up */}
              <div className="col-span-3 flex flex-col py-12">
                <h3 className="mb-5 px-1 font-heading text-2xl uppercase leading-none tracking-[0.06em] text-white">
                  Jeux
                </h3>

                <div className="flex flex-col gap-1">
                  {topUpGames.map((game) => (
                    <GameRow
                      key={game.id}
                      game={game}
                      isActive={game.id === activeGame.id}
                      onActivate={() => setActiveGameId(game.id)}
                    />
                  ))}
                </div>

                <a
                  href="#"
                  className={cn(
                    'group mt-3 inline-flex items-center gap-2 px-3 py-1',
                    'text-sm font-semibold text-white/60 transition-colors duration-200 hover:text-white',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary',
                    'focus-visible:ring-offset-2 focus-visible:ring-offset-primary'
                  )}
                >
                  Voir tous les jeux
                  <ArrowRight
                    size={14}
                    strokeWidth={2.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </a>
              </div>

              {/* Popular packs for the active game */}
              <div className="col-span-6 flex flex-col py-12">
                <div className="mb-5 flex items-baseline justify-between gap-4">
                  <h3 className="px-1 font-heading text-2xl uppercase leading-none tracking-[0.06em] text-white">
                    En vedette
                  </h3>
                  <span
                    aria-live="polite"
                    aria-atomic="true"
                    className="pr-1 font-display text-[10px] font-medium uppercase tracking-[0.12em] text-white/45"
                  >
                    {activeGame.name}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {activeGame.offers.map((offer) => (
                    <OfferTile key={offer.id} offer={offer} />
                  ))}
                </div>
              </div>

              {/* Special offer of the moment — follows the active game */}
              <div className="col-span-3 flex flex-col py-12">
                <h3 className="mb-5 px-1 font-heading text-2xl uppercase leading-none tracking-[0.06em] text-white">
                  Offre spéciale
                </h3>
                <SpecialOfferCard game={activeGame} />
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TopUpDropdown
