# Keep keyboard focus inside the cart drawer after removing an item

Written against: `f4dd4fc` (working tree also contains the uncommitted cart drawer, header, and surface-token work; only `CartDrawer.jsx` is touched here)

Status: applied — 2026-12-10. ESLint clean, `npm run build` passes. Keyboard flows still to be confirmed in a browser.

## Evidence chain

- **Surface:** cart drawer item cards, rendered by `src/components/cart/CartDrawer.jsx`; the trash button removes its own card (line 182), and the drawer is a focus-trapped `role="dialog"` (lines 107-120).
- **Problem:** removing an item unmounts the trash button that currently holds focus. No focus handoff exists, and the trap only intervenes on `Tab` (`CartDrawer.jsx:52-73`), so focus falls back to `<body>` outside the dialog. Keyboard users lose their place and must re-enter the drawer.
- **Design evidence:** the drawer already implements an explicit focus contract — `panelRef.current?.focus()` on open and restore to the trigger on close (`CartDrawer.jsx:34-47`), plus a Tab trap. Item removal is the one path that breaks that contract.
- **Owner:** `src/components/cart/CartDrawer.jsx`.
- **Scope and affected surfaces:** the item list's focus behavior only. Card visuals, quantity steppers, totals, removal logic, and the drawer open/close focus handling are unchanged.
- **Uncertainty:** whether the undo plan (`cart-item-undo-removal.md`) is applied; if it is, also focus the restored item's trash control after `Annuler` unmounts.

## Design decision

After a removal, move focus to the trash control of the card that took the removed card's index; if the removed card was last, focus the new last card's trash control; if the list is now empty, focus the drawer panel itself (`tabIndex={-1}`). This keeps focus inside the dialog and follows the list position the user was acting on.

## Reuse

- `panelRef` and the existing `FOCUSABLE_SELECTOR` / focus-trap pattern.
- Existing focus styling on the trash button (`focus-visible:ring-2 focus-visible:ring-secondary`).
- No new component, prop, token, or state.

## Changes

1. `src/components/cart/CartDrawer.jsx`
   - Change: expose each trash control to the handler:
     ```jsx
     <button
       type="button"
       data-cart-remove={item.id}
       ...
     ```
     Replace `removeItem` with:
     ```js
     const removeItem = (id) => {
       const index = items.findIndex((item) => item.id === id)
       if (index === -1) return

       setItems((current) => current.filter((item) => item.id !== id))

       requestAnimationFrame(() => {
         const controls = panelRef.current?.querySelectorAll('[data-cart-remove]')
         const target = controls?.[Math.min(index, controls.length - 1)]

         if (target) {
           target.focus()
         } else {
           panelRef.current?.focus()
         }
       })
     }
     ```
   - Preserve: immediate removal, header count sync, line-price and total updates, empty state, and the existing Escape/Tab behavior.
   - Verify: with keyboard only, Tab to a card's trash button, press Enter — focus lands on the next card's trash button; removing the last card focuses the previous card's trash button; removing the only card focuses the drawer panel, and Tab then reaches the close button first.

## Scope

- **Inherit:** all cart item removal paths that go through `removeItem`.
- **Verify:** first card, middle card, last card, only card; removal while the undo bar is visible; removal after the drawer was reopened.
- **Exclude:** adding focus management to quantity changes, the footer buttons, or other drawers; no roving tabindex or arrow-key navigation is introduced.

## Validation

- **Product:** remove items with the keyboard only; the next actionable trash control is focused each time and the dialog never loses focus to the page.
- **Interface:** 375 px and 1280 px; focus ring visible on the newly focused trash control; no scroll jump beyond the item list.
- **System:** one focus-handoff helper inside `removeItem`; no parallel focus utility.
- **Repository:**
  - `npx eslint src/components/cart/CartDrawer.jsx` → exit 0.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if the card is refactored into a standalone component; move the `data-cart-remove` hook and focus handoff into that component.
- Stop if removal becomes asynchronous or server-confirmed; focus the same target after the confirmed state update.
- Stop if a global focus-management utility is introduced; reuse it instead of the local query.

## Design documentation

- None. This restores the drawer's existing documented focus contract; it introduces no new visual rule.
