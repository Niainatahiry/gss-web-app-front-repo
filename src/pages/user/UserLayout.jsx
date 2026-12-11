import { Outlet, useMatches } from 'react-router-dom';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import CartProvider from '../../context/CartProvider';
import { SPACING } from './layoutSpacing';

/**
 * Shared user shell.
 *
 * Spacing is declared on the route itself in App.jsx:
 *
 *   <Route
 *     path="/product/:id"
 *     element={<ProductPage />}
 *     handle={{ spacing: SPACING.headerWithFooterGap }}
 *   />
 *
 * Routes without a `spacing` handle fall back to SPACING.header, so a new page
 * automatically clears the fixed header but only gets the footer gap when it
 * asks for it.
 *
 * The shell is a full-height column: `main` grows to fill the viewport so the
 * footer stays pinned to the bottom of the screen even when the content is
 * short (loading state, empty results, API error).
 */
export default function UserLayout() {
  const matches = useMatches();

  const spacing = matches.reduce(
    (current, match) => ({ ...current, ...match.handle?.spacing }),
    SPACING.header
  );

  return (
    <CartProvider>
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">
          {spacing.top && <div className={spacing.top} />}
          <Outlet />
          {spacing.bottom && <div className={spacing.bottom} />}
        </main>
        <Footer />
      </div>
    </CartProvider>
  );
}
