# Keep the card price slot at full white and one weight

Written against: `9ad5e21` (working tree also contains applied search/product fixes and the uncommitted SearchFilters retint; none of it is touched here)

Status: applied — 2026-11-26. ESLint clean, `npm run build` passes, `DESIGN.md` lint 0 errors. Rendered checks (discounted, out of stock, `size="lg"`) still to be confirmed in a browser. Follow-up: `MiniGameCard` and `GameCardThirdType` still repeat the old tints.

## Evidence chain

- **Surface:** `ProductInfoPanel` text on the `tertiary-400` teal band, rendered by `ProductCard` (search grid, home best-sellers/recommendations, product-family editions) and `HeroGameCard`. States: discounted (original + sale price) and out of stock (label replaces the price).
- **Problem:** two essential labels are tinted on a material whose own rule is full white, and the unavailable state drops the price slot’s weight: the struck original price is `text-white/50`, the out-of-stock label is `text-white/70 font-semibold`, while the price it replaces is `text-white font-bold`.
- **Design evidence:** `Select.jsx` lines 26–28 record the material rule — on `tertiary-400`, white measures ≈4.4:1, “a /60 tint would fall well below AA”, and essential text stays at full white. `ProductInfoPanel.jsx` panel background line 38 is `bg-tertiary-400`; original price line 80 is `text-white/50`; stock label line 89 is `text-white/70 font-semibold`; sale price line 85 is `text-white font-bold`. The stock label occupies the same slot as the price and is mutually exclusive with it.
- **Owner:** `src/components/ui/ProductInfoPanel.jsx`.
- **Scope and affected surfaces:** every `ProductCard` consumer and `HeroGameCard`. Title, sale price, badge, layout, sizes, and the strike-through are unchanged.
- **Uncertainty:** the muted original price is an aesthetic de-emphasis. This plan keeps that hierarchy through size and strike-through instead of opacity; the alternative (darkening the band material so tints can pass) is a different, larger decision.

## Design decision

Treat the price slot as one piece of content: essential text on the teal band is full white, and the unavailable label keeps the slot’s bold weight. The struck original price stays subordinate through its smaller size and line-through, not through opacity, so it no longer drops into the sub-4.5:1 range.

## Reuse

- Full-white essential text on `tertiary-400` — the rule and exemplar in `src/components/ui/Select.jsx` (trigger text).
- `font-bold` for the price slot — the sale-price treatment in the same component (line 85).
- `line-through` + the smaller `originalSize` for the struck price — already present.

No new token, component, or copy is required.

## Changes

1. `src/components/ui/ProductInfoPanel.jsx`
   - Change: original-price classes (line 80) `text-white/50 line-through whitespace-nowrap` → `text-white line-through whitespace-nowrap`.
   - Change: out-of-stock label classes (line 89) `text-white/70 font-semibold whitespace-nowrap` → `text-white font-bold whitespace-nowrap`.
   - Preserve: `line-through`, the `originalSize` / `stockSize` steps, `whitespace-nowrap`, the `hasOriginalPrice` / `hasPrice` conditions, and the panel background.
   - Verify: no text tint remains inside the teal band; the available and unavailable states share the slot’s color and weight.

## Scope

- **Inherit:** `ProductCard` on search, home, and product-family surfaces; `HeroGameCard`.
- **Verify:** discounted product (original struck, sale bold, both white), out-of-stock product (label bold white, no prices), product without an original price (sale only), `size="lg"` variant on the product page.
- **Exclude:** the panel background step, title weight, badge, launcher logo, and the duplicated recipes in `MiniGameCard` / `GameCardThirdType` — they repeat the old tints and should adopt the panel (or the rule) in a follow-up.

## Validation

- **Product:** a discounted card still reads “discount → price” in that order; the struck original is subordinate by size and strike, not by fading out.
- **Interface:** 375 px, 768 px, 1280 px; check the struck price against the teal band at 1× and 2× zoom; out-of-stock label weight matches the price.
- **System:** one text rule for the band (full white); the stock label reuses the price slot treatment; the `Select` rule and the card now agree.
- **Repository:**
  - `npx eslint src/components/ui/ProductInfoPanel.jsx` → exit 0, no output.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if the unavailable state is meant to be deliberately quieter than a purchasable price. That is a valid intent, but then it needs its own token/opacity decision rather than reusing the price slot.
- Stop if the team prefers a muted original price over legibility. In that case the fix moves to the panel material (a darker teal step), which is a separate plan.
- Stop if `MiniGameCard` / `GameCardThirdType` are changed in the same pass — reconcile them only after this rule is accepted, so the panel and the duplicated recipes do not drift further.

## Design documentation

- After acceptance and validation: add one rule to `DESIGN.md` under `## Do's and Don'ts` — “Don’t tint essential text on the teal surface; it stays full white (the material caps at ≈4.4:1 with pure white).” No other documentation change.
