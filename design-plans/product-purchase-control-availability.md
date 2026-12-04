# Disable purchase controls when the price is unavailable

Written against: `9ad5e21` (working tree also contains the applied search-toolbar change and the uncommitted SearchFilters edits; neither is touched here)

Status: applied — 2026-11-26. ESLint clean, `npm run build` passes. Rendered-state checks (first load, priced product, missing price, out of stock) still to be confirmed in a browser.

## Evidence chain

- **Surface:** product detail route `/jeu/:platformCode/:familySlug/:itemSlug`, purchase panel rendered by `src/components/product/ProductInformation.jsx`. States covered: first load (item not yet fetched), loaded with a price, out of stock, in stock without a price.
- **Problem:** the panel renders the price as `Indisponible` while the primary `Acheter` button and the add-to-cart icon remain enabled. This happens on every first load, because `inStock` is derived as `item?.inStock !== false` and therefore defaults to `true` while `item` is still `null`; it also happens for any loaded item whose price is missing.
- **Design evidence:** the same panel already knows how to disable itself for an unavailable product — `disabled={!inStock}` on the primary button and the add-to-cart icon. `ProductInfoPanel` states the governing rule for this material: “Never advertise a price or a discount for something we cannot sell.” The price slot itself resolves to `null` (rendered as `Indisponible`) under exactly the condition the controls should respect.
- **Owner:** `src/components/product/ProductInformation.jsx`.
- **Scope and affected surfaces:** the product page purchase panel only. `ProductInfoPanel` (cards), the Wishlist button, the metadata block, and the out-of-stock warning are unchanged.
- **Uncertainty:** whether an in-stock item with no price is expected to remain purchasable. This plan treats “no price” as “not purchasable”; see Stop conditions.

## Design decision

Derive one availability value for purchasing — in stock **and** priced — and use it for both purchase controls. The panel then never offers `Acheter` next to a price it cannot show, and the existing disabled treatment (`opacity-50`, `pointer-events-none` from `Button`) communicates the state without new styling.

## Reuse

- `inStock` and `product.price` already computed in `ProductInformation.jsx` (`inStock` line 66; `product.price` lines 90–91).
- Existing disabled treatment on `Button` (`disabled:pointer-events-none disabled:opacity-50`), inherited by `IconButton`.
- Existing out-of-stock warning block (lines 296–300) — unchanged.
- Exemplar for the guard: the current `disabled={!inStock}` usage on the same controls.

No new component, prop, token, or copy string is required.

## Changes

1. `src/components/product/ProductInformation.jsx`
   - Change: after the `product` object, add one derived value:

     ```js
     const canPurchase = inStock && product.price != null
     ```

     Use it on both purchase controls:
     - primary button (currently `disabled={!inStock}`): `disabled={!canPurchase}`
     - add-to-cart `IconButton` (currently `disabled={!inStock}`): `disabled={!canPurchase}`

   - Preserve: the primary label logic (`inStock ? 'Acheter' : 'Rupture de stock'`), the `!inStock` warning block, the Wishlist button (not a purchase action, stays enabled), sizes, layout, and the optimistic-item behavior.
   - Verify: while the item is absent, the price reads `Indisponible` and both purchase controls are visibly disabled; once a priced item is present, both are enabled.

## Scope

- **Inherit:** the product page purchase panel.
- **Verify:** loaded priced product (both enabled), out-of-stock product (both disabled + warning + `Rupture de stock` label), in-stock product without a price (both disabled, label stays `Acheter`), optimistic edition switch (new item immediately priced → enabled).
- **Exclude:** the hardcoded fallback metadata and rating, the `Indisponible` copy, `ProductInfoPanel`/cards, the Wishlist action, the search and admin surfaces.

## Validation

- **Product:** open a discounted, in-stock product — `Acheter` and the cart icon are interactive. Reload on Slow 3G — during the skeleton phase both are disabled and no price is asserted. Simulate an in-stock item with `price: null` — both stay disabled.
- **Interface:** 375 px and 1280 px; hover and focus on the controls when disabled (no hover lift, focus ring not reachable); `disabled` attribute present on both.
- **System:** one availability rule shared by price and controls; no second disabled style; Wishlist deliberately unaffected.
- **Repository:**
  - `npx eslint src/components/product/ProductInformation.jsx` → exit 0, no output.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if an in-stock item without a price is meant to be purchasable (price resolved later in the cart). In that case gate only on `!item` and re-scope the finding.
- Stop if the add-to-cart icon is expected to work with an unresolved price.
- Stop if the API starts returning an explicit `purchasable` flag — use it instead of the derived value.
- Stop if the panel is reworked to hide entirely while loading — that is a different presentation decision.

## Design documentation

- After acceptance and validation: add one rule to `DESIGN.md` under `## Do's and Don'ts` — “Don't offer a purchase action while the price is unavailable; the controls share the price's availability.” No other documentation change.
