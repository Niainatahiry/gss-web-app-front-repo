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
    <section className="mt-10">
      <CollapsibleContent html={text} />
    </section>
  )
}

export default ProductEditionContent
