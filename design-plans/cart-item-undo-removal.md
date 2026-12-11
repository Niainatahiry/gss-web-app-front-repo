# Add an undo window to cart item removal

Written against: `f4dd4fc` (working tree also contains the uncommitted cart drawer, header, and surface-token work; only `CartDrawer.jsx` is touched here)

Status: applied — 2026-12-10. ESLint clean, `npm run build` passes. Timer and focus behavior still to be confirmed in a browser.

## Evidence chain

- **Surface:** cart drawer item cards, rendered by `src/components/cart/CartDrawer.jsx`; removal is triggered by the trash button (line 182).
- **Problem:** `removeItem` filters the item out immediately (`CartDrawer.jsx:87-89`) with no confirmation and no recovery path. An accidental click forces the customer to find and add the product again.
- **Design evidence:** the Web Interface Guidelines require destructive actions to have a confirmation modal or an undo window — never an immediate, irreversible action. `DESIGN.md` reserves red for destructive operations, which the trash hover already uses.
- **Owner:** `src/components/cart/CartDrawer.jsx`.
- **Scope and affected surfaces:** the item list, the area directly above the drawer footer, and the header article count. The card layout, quantity stepper, totals, empty state, and footer buttons are unchanged.
- **Uncertainty:** none for the undo behavior. No global toast system exists in the repo, so the recovery UI lives inside the drawer rather than inventing a shared primitive.

## Design decision

Keep single-click removal, but show an inline undo bar above the footer for 5 seconds: `« <product> » retiré.` with an `Annuler` action. A second removal replaces the pending bar (the previous removal is committed). This preserves the fast cart flow, avoids a modal, and satisfies the destructive-action rule without introducing a toast dependency.

## Reuse

- `Button` (`variant="outline"`, `size="sm"`) for `Annuler`.
- Existing drawer chrome: `border-t border-white/10`, `px-5 py-3`, `font-body text-sm`, `text-white/80`.
- Existing removal and count-sync flow (`removeItem`, `itemCount` effect).
- Exemplar for compact inline actions: the drawer footer action row.

## Changes

1. `src/components/cart/CartDrawer.jsx`
   - Change: add state and a timer ref:
     ```js
     const undoTimerRef = useRef(null)
     const [undoRemoval, setUndoRemoval] = useState(null)
     ```
     Clear the timer on unmount:
     ```js
     useEffect(() => () => clearTimeout(undoTimerRef.current), [])
     ```
     Replace `removeItem` with:
     ```js
     const removeItem = (id) => {
       const index = items.findIndex((item) => item.id === id)
       if (index === -1) return

       const removed = items[index]
       setItems((current) => current.filter((item) => item.id !== id))
       setUndoRemoval({ item: removed, index })

       clearTimeout(undoTimerRef.current)
       undoTimerRef.current = setTimeout(() => setUndoRemoval(null), 5000)
     }
     ```
     Add:
     ```js
     const undoRemove = () => {
       if (!undoRemoval) return

       setItems((current) => {
         const next = [...current]
         next.splice(Math.min(undoRemoval.index, next.length), 0, undoRemoval.item)
         return next
       })

       setUndoRemoval(null)
       clearTimeout(undoTimerRef.current)
     }
     ```
     Render the bar between the item list/empty state and the footer:
     ```jsx
     {undoRemoval && (
       <div
         role="status"
         aria-live="polite"
         className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 px-5 py-3"
       >
         <p className="min-w-0 truncate font-body text-sm text-white/80">
           «&nbsp;{undoRemoval.item.productName}&nbsp;» retiré.
         </p>
         <Button variant="outline" size="sm" onClick={undoRemove}>
           Annuler
         </Button>
       </div>
     )}
     ```
   - Preserve: instant removal, header count sync through `onCountChange`, line-price and total recalculation, empty state, fixed `h-24` cards, `Payer` disabled at zero items.
   - Verify: removing an item shows the bar; `Annuler` restores it at its original position and restores count/total; after 5 seconds the bar disappears and the removal stays committed; removing another item while the bar is visible commits the previous removal and shows the new one.

## Scope

- **Inherit:** every cart item card and the drawer footer spacing.
- **Verify:** last item removed (empty state + undo bar coexist), undo on the last item, removal while the drawer is open and after reopening, rapid successive removals.
- **Exclude:** confirmation modals, global toast infrastructure, persistence, and product-page add-to-cart behavior.

## Validation

- **Product:** remove an item, confirm the message names it, click `Annuler` — the card returns in the same position and the total matches the pre-removal value.
- **Interface:** 375 px and 1280 px; bar does not overlap the footer; long product names truncate; `Annuler` has a visible focus ring; screen readers announce the status via `role="status"`.
- **System:** one inline recovery pattern inside the drawer; no second toast or modal pattern is introduced.
- **Repository:**
  - `npx eslint src/components/cart/CartDrawer.jsx` → exit 0.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if a shared notification/toast system is introduced; move the undo action there and keep the same 5-second contract.
- Stop if removals must be persisted server-side before the undo window ends; the plan currently commits only to local drawer state.
- Stop if the drawer is being replaced by a full cart page interaction model — re-scope the recovery surface.

## Design documentation

- After acceptance and validation: add one rule to `DESIGN.md` under `## Do's and Don'ts` — “Do give cart removals a short undo window instead of confirming every removal.” No other documentation change.
