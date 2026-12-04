# Use the resting yellow for the card discount badge

Written against: `9ad5e21` (working tree also contains applied search/product fixes and the uncommitted SearchFilters retint; none of it is touched here)

Status: applied — 2026-11-26. ESLint clean, `npm run build` passes. Side-by-side comparison with the hero/`GameCardThirdType` badges still to be confirmed in a browser.

## Evidence chain

- **Surface:** the discount badge inside `ProductInfoPanel`, rendered by `ProductCard` (search grid, home best-sellers/recommendations, product-family editions) and by `HeroGameCard`.
- **Problem:** the badge is filled with `secondary-100`, the token the system uses as the **hover** step of the yellow accent, while every other discount badge and the documented primary fill use the resting `secondary`.
- **Design evidence:** `ProductInfoPanel.jsx` line 72 uses `bg-secondary-100`. `Button.jsx` line 34 and the Footer CTA (line 149) rest on `bg-secondary` and move to `hover:bg-secondary-100`. `GameCardThirdType.jsx` 46, `MiniGameCard.jsx` 25, the home Hero badge (437) and the product-page hero badge all use `bg-secondary` with `text-secondary-700`. `DESIGN.md` records `components.button-primary.backgroundColor: {colors.secondary}`.
- **Owner:** `src/components/ui/ProductInfoPanel.jsx`.
- **Scope and affected surfaces:** every `ProductCard` consumer and `HeroGameCard`. The label color, padding, radius, and height are unchanged.
- **Uncertainty:** none. The product-page hero badge already uses the same resting fill + label pair after the previous change.

## Design decision

Fill the card discount badge with the accent’s resting step (`secondary`) so all discount badges in the app share one fill. The badge is a static highlight, not a hovered control, so it must not borrow the hover token.

## Reuse

- `bg-secondary` + `text-secondary-700` — the pair used by `GameCardThirdType` (46), the home Hero badge (437), the product-page hero badge, and the primary Button (`Button.jsx` 34).
- Exemplar: `src/components/ui/GameCardThirdType.jsx` line 46.

No new token or component is required.

## Changes

1. `src/components/ui/ProductInfoPanel.jsx`
   - Change: in the discount badge class list (line 72), `bg-secondary-100` → `bg-secondary`.
   - Preserve: `text-secondary-700`, `font-bold`, `px-2.5 py-0.5`, `rounded`, `h-full`, `shrink-0`, and the `hasDiscount` condition.
   - Verify: the badge fill matches the badge on a `GameCardThirdType` card and the product-page hero badge.

## Scope

- **Inherit:** `ProductCard` on search, home, and product-family surfaces; `HeroGameCard`.
- **Verify:** discounted cards at 375 px and 1280 px; a card with no discount renders no badge; out-of-stock cards still hide the badge.
- **Exclude:** `MiniGameCard` (its badge already uses `bg-secondary` but a different label token — separate concern), `CompactGameCard`, the browse dropdown badge, and any hover behavior.

## Validation

- **Product:** open a grid with discounted cards — every badge fill is the same yellow as the product-page hero badge.
- **Interface:** 375 px, 768 px, 1280 px; badge text remains legible (`secondary-700` on `secondary` ≈10.9:1); long values (`-75%`) still fit.
- **System:** one fill token for discount badges; no new class recipe.
- **Repository:**
  - `npx eslint src/components/ui/ProductInfoPanel.jsx` → exit 0, no output.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if `secondary-100` was chosen deliberately to separate the badge from the card’s yellow hover affordances — no source comment or design document records it, so that needs an explicit decision first.
- Stop if a shared `badge` component/token is introduced — reuse it instead of the inline class.

## Design documentation

- None. The resting fill is already expressed by `components.button-primary.backgroundColor` in `DESIGN.md` and by the sibling badge implementations.
