import CollapsibleContent from './CollapsibleContent'

/**
 * Displays the Steam edition block (banner, comparison table, "includes…"
 * list) separately from the game description.
 *
 * The API only returns this block when the described edition actually has a
 * purchasable offer, so a standard page never advertises a missing Deluxe
 * edition.
 */
function ProductEditionContent({ content }) {
  const html = typeof content === 'string' ? content : content?.html
  const text = typeof html === 'string' ? html.trim() : ''

  if (!text) return null

  return (
    <section className="mt-10 pb-12">
            <div className="mb-4 sm:mb-5 md:mb-6">
        <h2 className="font-heading text-3xl text-white/90 sm:text-3xl md:text-5xl">
          L'édition inclus
        </h2>
      </div>

      <CollapsibleContent html={text} />
    </section>
  )
}

export default ProductEditionContent
