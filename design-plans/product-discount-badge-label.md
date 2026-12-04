# Use the shared discount-badge label color on the product page

Written against: `9ad5e21` (working tree also contains the applied search-toolbar change and the uncommitted SearchFilters edits; neither is touched here)

Status: applied — 2026-11-26. ESLint clean, `npm run build` passes. The paired-badge comparison (hero + discounted related edition) still to be confirmed in a browser.

## Evidence chain

- **Surface:** product detail route `/jeu/:platformCode/:familySlug/:itemSlug` — the hero discount badge in the purchase panel. The same page renders discounted related editions through `ProductCard` → `ProductInfoPanel`, so both badge implementations can be visible together.
- **Problem:** the hero badge labels its yellow chip with `tertiary-500` (a dark teal), while the discount badge on the related-product cards labels the same kind of chip with `secondary-700` (near-black). Two discount badges on one screen therefore use two different label colors.
- **Design evidence:** `ProductInfoPanel.jsx` line 72 defines the storefront discount badge as `bg-secondary-100 … text-secondary-700`. `Button.jsx` line 34 pairs the yellow accent with `text-secondary-700`, and `DESIGN.md` records that pairing as `components.button-primary.textColor`. `ProductInformation.jsx` lines 250–261 are the only discount badge that departs from it.
- **Owner:** `src/components/product/ProductInformation.jsx` (hero badge). The shared card badge in `ProductInfoPanel.jsx` is the exemplar, not a change target.
- **Scope and affected surfaces:** the product page hero badge only. The badge’s background step, size, padding, radius, and weight are not part of this change; the card badge is untouched.
- **Uncertainty:** none for the label pairing. The background step difference (`secondary` vs `secondary-100`) is a separate property with no documented rule and is deliberately out of scope.

## Design decision

Set the hero badge’s label to `secondary-700`, the token already used for text on the yellow accent by the shared discount badge and the primary button. This removes the page-level drift without changing the badge’s shape, size, or fill, and it keeps the label well above the AA contrast floor.

## Reuse

- `text-secondary-700` — the label color used by the shared discount badge (`ProductInfoPanel.jsx` line 72) and the primary button (`Button.jsx` line 34).
- `bg-secondary` on the hero badge — unchanged.
- Exemplar: `src/components/ui/ProductInfoPanel.jsx` lines 71–75.

No new token, component, or variant is required.

## Changes

1. `src/components/product/ProductInformation.jsx`
   - Change: in the hero discount badge class list, replace `text-tertiary-500` with `text-secondary-700`.
   - Preserve: `bg-secondary`, `px-6 py-3`, `rounded-sm`, `text-xl font-bold`, `shrink-0`, and the conditional `{product.discount && …}`.
   - Verify: the hero badge label renders near-black on the yellow fill, matching the related-product badge label.

## Scope

- **Inherit:** the product page hero badge.
- **Verify:** a discounted product whose related editions are also discounted — both badge labels visibly match. The badge keeps its current size and fill.
- **Exclude:** the card badge, the badge background step, the home hero/other badges, the search filter count badge, and any app-wide text-on-yellow normalization (the codebase uses several pairings; this plan intentionally scopes to the product page contradiction).

## Validation

- **Product:** open a discounted product with at least one discounted “Autres éditions” card — the two discount badges use the same label color.
- **Interface:** 375 px and 1280 px; long discount values (`-75%`) still fit the badge; the label remains legible (contrast improves from ≈4.9:1 to ≈10.9:1).
- **System:** no new color token or class recipe; the change reuses the shared badge’s label token.
- **Repository:**
  - `npx eslint src/components/product/ProductInformation.jsx` → exit 0, no output.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if the teal label is an intentional brand decision for the hero badge — no source comment or design document records it, so it would need an explicit decision first.
- Stop if a discount-badge component/token is introduced — reuse it instead of the inline class.
- Stop if the scope is widened to all text-on-yellow surfaces; that is a separate system-wide audit, not this plan.

## Design documentation

- None. The label pairing is already expressed by `components.button-primary.textColor` in `DESIGN.md` and by the shared badge implementation; adding a second wording would duplicate it.
