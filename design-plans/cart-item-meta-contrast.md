# Raise the cart item meta label to an accessible contrast

Written against: `f4dd4fc` (working tree also contains the uncommitted cart drawer, header, and surface-token work; only `CartDrawer.jsx` is touched here)

Status: applied — 2026-12-10. ESLint clean, `npm run build` passes. Rendered hover/rest contrast still to be confirmed in a browser.

## Evidence chain

- **Surface:** cart drawer item card, rendered by `src/components/cart/CartDrawer.jsx` (platform label at line 190), on the `bg-menu-surface` drawer over the page canvas.
- **Problem:** the platform label uses `text-white/50` on the card fill (`bg-white/5` over `#163640`). Measured contrast is **4.09:1 at rest** and **3.72:1 on card hover** (`bg-white/10`), below the 4.5:1 required for 11 px text.
- **Design evidence:** `DESIGN.md` requires text to stay readable on dark surfaces and reserves tinting for non-essential decoration; the Web Interface Guidelines require normal text to meet contrast. The card already uses `text-white` for the title and `text-white/60` for the quantity, so the muted step is an outlier rather than a deliberate hierarchy.
- **Owner:** `src/components/cart/CartDrawer.jsx`.
- **Scope and affected surfaces:** the platform label inside cart item cards only. Title, quantity, price, header count, footer total, and the empty state are unchanged.
- **Uncertainty:** none. `text-white/60` is already used in the same card for the quantity and resolves to 5.14:1 at rest / 4.61:1 on hover.

## Design decision

Move the platform label one opacity step up, from `text-white/50` to `text-white/60`. It keeps the existing muted hierarchy (still quieter than the title and price), passes 4.5:1 in both resting and hover states, and reuses a value already present in the same component.

## Reuse

- `text-white/60` — already used by the quantity label in the same card.
- `bg-white/5` / `bg-white/10` card fill and hover fill — unchanged.
- No new token, class recipe, or component.

## Changes

1. `src/components/cart/CartDrawer.jsx`
   - Change: line 190, replace `text-white/50` with `text-white/60` on the platform paragraph.
   - Preserve: `text-[11px]`, uppercase, tracking, truncation, and the `mt-0.5` spacing.
   - Verify: in the drawer, the platform label is visibly brighter and measures 5.14:1 at rest and 4.61:1 on hover against the card fill.

## Scope

- **Inherit:** every cart item card, at rest and on hover.
- **Verify:** desktop 420 px drawer and mobile full-width drawer; long platform strings still truncate.
- **Exclude:** the drawer header count, footer `Total`, mega-menu labels, and any other `text-white/50` usage outside the card.

## Validation

- **Product:** open the cart drawer — the platform line under each title is readable without competing with the title.
- **Interface:** 375 px and 1280 px viewports; default and hover states; reduced-motion does not affect the result.
- **System:** no new color token or component; the change reuses an existing opacity step.
- **Repository:**
  - `npx eslint src/components/cart/CartDrawer.jsx` → exit 0.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if the design system adopts a dedicated secondary-text token; use that token instead of an opacity step.
- Stop if the card fill or drawer surface changes from `menu-surface` / `white/5`; re-measure before applying the same step.

## Design documentation

- None. The change uses an existing opacity step and does not introduce a new rule.
