/**
 * Scrolls the window back to the top, honouring the user's reduced-motion
 * preference. Shared by the footer button and the product page's optimistic
 * navigation so both feel the same.
 */
export function scrollToTop() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
}
