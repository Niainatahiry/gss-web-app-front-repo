/**
 * Intercepts a click on a product <Link> so the parent can switch the product
 * optimistically before the router navigates.
 *
 * Modified clicks (Ctrl/Cmd/Shift/Alt, middle button) are left untouched: the
 * browser opens the target in a new tab and the current tab keeps its state.
 */
export function handleProductLinkClick(event, product, onSelect) {
  if (!onSelect || !product?.url) return

  if (
    event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
    || event.button !== 0
  ) {
    return
  }

  event.preventDefault()
  onSelect(product)
}
