import CollapsibleContent from './CollapsibleContent'

/**
 * Store description with a bottom fade and a borderless "Voir plus" toggle.
 * The description comes from the API as sanitized HTML (Steam) or plain text
 * (supplier import), so both are handled.
 */
function ProductDescription({ description }) {
  const text = typeof description === 'string' ? description.trim() : ''
  const isHtml = /<[a-z][\s\S]*>/i.test(text)

  if (!text) return null

  return (
    <section className="mt-10">
      <div className="mb-4 sm:mb-5 md:mb-6">
        <h2 className="font-heading text-3xl text-white/90 sm:text-3xl md:text-5xl">
          À propos du jeu
        </h2>
      </div>

      <CollapsibleContent
        html={isHtml ? text : null}
        plainText={isHtml ? null : text}
      />
    </section>
  )
}

export default ProductDescription
