# Toolbar count mirrors loading and error state on /search

Written against: `9ad5e215cd1ce58f7439343992c76eb5a91646e7`

Status: applied — 2026-11-26. ESLint clean, `npm run build` passes, `DESIGN.md` lint 0 errors. Rendered-state checks (loading, error, single result) still to be confirmed in a browser.

## Evidence chain

- **Surface:** `/search` results page — `src/pages/user/SearchPage.jsx`, rendered inside `src/pages/user/UserLayout.jsx`. States covered: first load, refetch after filter/sort/page change, API error, empty results, populated results.
- **Problem:** The page summary resolves its label from request state and shows `Chargement…` or `Produits indisponibles`, while `SearchToolbar` always renders a numeric count. On first load `totalItems` is `0`; on every subsequent request it holds the previous response's total. The same screen therefore shows skeletons plus “Chargement…” in the header and “0 résultat” or a stale count in the toolbar.
- **Design evidence:** `SearchPage.jsx` lines 66 and 295–299 establish the surface contract — the count is only stated when it is known. `SearchToolbar.jsx` lines 36–39 bypass that contract by rendering `count` unconditionally. The reuse source is the existing summary copy in the same file (`Chargement…`, `Produits indisponibles`).
- **Owner:** `src/pages/user/SearchPage.jsx` owns request state; `src/components/search/SearchToolbar.jsx` owns its presentation.
- **Scope and affected surfaces:** `/search` only. `SearchToolbar` has a single consumer (`SearchPage.jsx` line 324). The uncommitted changes in `SearchFilters.jsx` and `SearchFiltersDrawer.jsx` are untouched.
- **Uncertainty:** None. The correct labels already exist on the page; no new copy or token is needed.

## Design decision

Make the toolbar's count line state-resolved, exactly like the page summary: while a request is in flight it says `Chargement…`, on failure it says `Produits indisponibles`, and only when data is present does it show the total with the existing pluralization rule. This removes the false “0 résultat” on first load and the stale count during refetches without changing layout, typography, or interaction.

## Reuse

- `Chargement…` and `Produits indisponibles` — existing summary strings in `src/pages/user/SearchPage.jsx` (lines 295–299).
- Existing count markup and pluralization (`résultat` / `résultats`, singular at 1 and 0) in `src/components/search/SearchToolbar.jsx` lines 36–39.
- Existing typography/color classes on that paragraph: `font-body text-sm text-white/50`, count emphasized with `font-semibold text-white/80`.
- Exemplar: `src/pages/user/SearchPage.jsx` header summary block.

No new primitive, component, token, or copy string is required.

## Changes

1. `src/components/search/SearchToolbar.jsx`
   - Change: add `loading = false` and `error = false` to the props destructure. Replace the fixed count paragraph with a state-resolved one, preserving the element and classes:

     ```jsx
     <p className="font-body text-sm text-white/50">
       {loading ? (
         'Chargement…'
       ) : error ? (
         'Produits indisponibles'
       ) : (
         <>
           <span className="font-semibold text-white/80">{count}</span>{' '}
           résultat{count > 1 ? 's' : ''}
         </>
       )}
     </p>
     ```

     Keep the filters button, its badge, the sort select, the chips row, and all responsive classes unchanged.
   - Preserve: the count's singular/plural rule, the emphasized count styling, the toolbar's flex layout and wrapping.
   - Verify: with `loading` or `error` true, the toolbar renders no digits.

2. `src/pages/user/SearchPage.jsx`
   - Change: pass the already-derived flags to the toolbar at line 324:

     ```jsx
     <SearchToolbar
       count={totalItems}
       loading={loading}
       error={error}
       sort={sort}
       ...
     />
     ```

     Leave every other prop and handler as-is.
   - Preserve: `count={totalItems}`, sort/filter/page handlers, the header summary, skeleton logic, and the error/empty blocks.
   - Verify: on `/search`, the toolbar label and the header summary always agree.

## Scope

- **Inherit:** `/search` results toolbar only.
- **Verify:** the filters badge, sort select, chip removal, and `Tout effacer` still behave and render unchanged; the toolbar still aligns with the filters button on mobile and desktop.
- **Exclude:** the page header summary (already correct), `SearchFilters.jsx` and `SearchFiltersDrawer.jsx` working-tree changes, `Pagination`, `ProductCard`/`ProductInfoPanel`, the mobile `SearchBar`, API/error handling, and any other route.

## Validation

- **Product:** On `/search`, refine the keyword, toggle a platform, change sort, and paginate. Expected: the toolbar shows `Chargement…` while skeletons are visible, then the new total once the response lands. No stale number is ever shown.
- **Interface:**
  - First load with an empty URL.
  - API failure (DevTools → Network → Offline or block the products request): header and toolbar both read `Produits indisponibles`.
  - Empty result set and single-result set (singular label).
  - Viewports: 375 px, 768 px, 1280 px.
  - Slow 3G throttle to confirm the loading label is observable, not just a flash.
- **System:** confirm the toolbar reuses the page's strings and state; no new copy, token, or component is introduced; `SearchToolbar` still has only the `/search` consumer.
- **Repository:**
  - `npx eslint src/components/search/SearchToolbar.jsx src/pages/user/SearchPage.jsx` → exit 0, no output.
  - `npm run build` → succeeds.

## Stop conditions

- Stop if another surface starts consuming `SearchToolbar` and depends on the unconditional numeric count.
- Stop if `SearchPage` gains a single status/label value for the summary — use that value in both places instead of duplicating the conditionals.
- Stop if the desired error wording changes: update the header and toolbar in the same change so they cannot diverge.
- Stop if the toolbar paragraph is reworked into a shared status primitive — re-scope this plan to that owner instead of layering a second pattern.

## Design documentation

- After acceptance and validation: add one rule to `DESIGN.md` under `## Do's and Don'ts` — “Don't state a result count while it is unknown; the toolbar mirrors the page summary's loading and error labels.” No other documentation change.
