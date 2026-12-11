/**
 * Heading + stack for the right-hand summary column. The cards themselves are
 * rendered by the caller (`SummaryCard`) so the summary can be one panel
 * (cart) or two panels (items + price).
 */
function SummaryShell({ children }) {
  return (
    <div className="lg:sticky lg:top-40">
      <h2
        id="order-summary-title"
        className="font-display text-lg font-semibold text-white"
      >
        Résumé
      </h2>

      <div className="mt-4 space-y-4">{children}</div>
    </div>
  )
}

export default SummaryShell
