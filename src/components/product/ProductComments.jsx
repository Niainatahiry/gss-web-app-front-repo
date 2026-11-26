import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import TestimonialCard from '../ui/TestimonialCard'
import IconButton from '../ui/IconButton'

// ── Static comments — placeholder until reviews are exposed by the API ──
// The card footer expects a `gameName`; here it carries the publication date
// so the comment card reads "Il y a 22 jours" like a review list.
const commentsData = [
  {
    id: 1,
    username: 'Yohan R',
    avatar: null,
    rating: 5,
    testimonial: "Parfait, comme d'hab, réception du code immédiat après achat, franchement je recommande.",
    date: 'Il y a 22 jours',
  },
  {
    id: 2,
    username: 'Xavier E',
    avatar: null,
    rating: 5,
    testimonial: 'Rapide',
    date: 'Il y a 22 jours',
  },
  {
    id: 3,
    username: 'Anthony S',
    avatar: null,
    rating: 1,
    testimonial: "Jeux plantent constamment, impossible de se faire rembourser, j'ai perdu 50 balles à fuir",
    date: 'Il y a un mois',
  },
  {
    id: 4,
    username: 'Nambinintsoa R',
    avatar: null,
    rating: 5,
    testimonial: 'dingue',
    date: 'Il y a un mois',
  },
  {
    id: 5,
    username: 'Miora T',
    avatar: null,
    rating: 5,
    testimonial: 'super',
    date: 'Il y a un mois',
  },
  {
    id: 6,
    username: 'Fanja A',
    avatar: null,
    rating: 5,
    testimonial: 'excellent comme toujours les frr',
    date: 'Il y a un mois',
  },
  {
    id: 7,
    username: 'Toky R',
    avatar: null,
    rating: 5,
    testimonial: 'Livraison instantanée, jeu fonctionnel, rien à dire.',
    date: 'Il y a 2 mois',
  },
  {
    id: 8,
    username: 'Hery N',
    avatar: null,
    rating: 4,
    testimonial: "Très bon service, juste un peu d'attente pour le support.",
    date: 'Il y a 2 mois',
  },
  {
    id: 9,
    username: 'Lalaina M',
    avatar: null,
    rating: 5,
    testimonial: 'Deuxième achat ici, toujours aussi sérieux.',
    date: 'Il y a 2 mois',
  },
  {
    id: 10,
    username: 'Andry K',
    avatar: null,
    rating: 5,
    testimonial: 'Clé reçue en quelques minutes, compte parfait.',
    date: 'Il y a 3 mois',
  },
  {
    id: 11,
    username: 'Sitraka R',
    avatar: null,
    rating: 3,
    testimonial: "Le jeu est bien, mais j'ai eu un souci de connexion au départ.",
    date: 'Il y a 3 mois',
  },
  {
    id: 12,
    username: 'Rado H',
    avatar: null,
    rating: 5,
    testimonial: 'Prix imbattable et code valide du premier coup.',
    date: 'Il y a 3 mois',
  },
  {
    id: 13,
    username: 'Tiana R',
    avatar: null,
    rating: 5,
    testimonial: 'Toujours au top, merci pour la rapidité.',
    date: 'Il y a 4 mois',
  },
  {
    id: 14,
    username: 'Mamy A',
    avatar: null,
    rating: 4,
    testimonial: "Bonne expérience dans l'ensemble, je recommande.",
    date: 'Il y a 4 mois',
  },
  {
    id: 15,
    username: 'Feno R',
    avatar: null,
    rating: 5,
    testimonial: 'Service client réactif, problème réglé en cinq minutes.',
    date: 'Il y a 5 mois',
  },
  {
    id: 16,
    username: 'Nico R',
    avatar: null,
    rating: 2,
    testimonial: 'Commande annulée sans explication, dommage.',
    date: 'Il y a 5 mois',
  },
]

const COMMENTS_PER_PAGE = 6

function ProductComments() {
  const [page, setPage] = useState(0)

  const pageCount = Math.ceil(commentsData.length / COMMENTS_PER_PAGE)

  const visibleComments = useMemo(
    () => commentsData.slice(page * COMMENTS_PER_PAGE, (page + 1) * COMMENTS_PER_PAGE),
    [page]
  )

  return (
    <section
      className="w-full bg-primary-100/5 py-12 sm:py-14 md:py-16"
      aria-labelledby="product-comments-title"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 lg:px-10 xl:px-0">
        <div className="mb-4 flex items-center justify-between gap-4 sm:mb-5 md:mb-6">
          <h2
            id="product-comments-title"
            className="font-heading text-3xl text-white/80 sm:text-3xl md:text-5xl"
          >
            {commentsData.length} commentaires
          </h2>

          {pageCount > 1 ? (
            <div className="flex items-center gap-2">
              <IconButton
                variant="outline"
                shape="pill"
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                disabled={page === 0}
                aria-label="Commentaires précédents"
                className="h-10 w-10 text-white/70 hover:text-white"
              >
                <ChevronLeft size={18} strokeWidth={2} />
              </IconButton>

              <IconButton
                variant="outline"
                shape="pill"
                onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
                disabled={page === pageCount - 1}
                aria-label="Commentaires suivants"
                className="h-10 w-10 text-white/70 hover:text-white"
              >
                <ChevronRight size={18} strokeWidth={2} />
              </IconButton>
            </div>
          ) : null}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {visibleComments.map(({ date, ...comment }, index) => (
            <TestimonialCard
              key={comment.id}
              data={{ ...comment, gameName: date }}
              index={page * COMMENTS_PER_PAGE + index}
              fluid
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProductComments
