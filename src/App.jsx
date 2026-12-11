import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router-dom';
import { lazy, Suspense } from 'react';
import UserLayout from './pages/user/UserLayout';
import AdminLayout from './pages/admin/AdminLayout';
import LoginPage from './pages/admin/LoginPage';
import Dashboard from './pages/admin/Dashboard';
import SupplierProductsPage from './pages/admin/SupplierProductsPage';
import KinguinOrdersPage from './pages/admin/KinguinOrdersPage';
import KinguinProductSearchPage from './pages/admin/KinguinProductSearchPage';
import CatalogPage from './pages/admin/CatalogPage';
import FamiliesPage from './pages/admin/FamiliesPage';
import FamilyPage from './pages/admin/FamilyPage';
import OfferIssuesPage from './pages/admin/OfferIssuesPage';
import MadagascarAlertsPage from './pages/admin/MadagascarAlertsPage';
import PlatformsPage from './pages/admin/PlatformsPage';
import HomePage from './pages/user/HomePage';
import SearchPage from './pages/user/SearchPage';
import ProductPage from './pages/user/ProductPage';
import ProductRedirectPage from './pages/user/ProductRedirectPage';
import FamilyRedirectPage from './pages/user/FamilyRedirectPage';
import CartPage from './pages/user/CartPage';
import CheckoutPage from './pages/user/CheckoutPage';
import AuthPage from './pages/user/AuthPage';
import DebugOverlay from './components/debug/DebugOverlay';
import { SPACING } from './pages/user/layoutSpacing';

// The catalog item form embeds the TipTap edition editor: load it on demand so
// the storefront bundle does not ship the admin editor.
const CatalogItemPage = lazy(() => import('./pages/admin/CatalogItemPage'));

function AdminPageFallback() {
  return <div className="py-16 text-center font-body text-sm text-slate-500">Chargement…</div>;
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* User routes with shared layout */}
      <Route element={<UserLayout />}>
        <Route path="/" element={<HomePage />} handle={{ spacing: SPACING.none }} />
        <Route path="/search" element={<SearchPage />} handle={{ spacing: SPACING.headerWithFooterGapCompact }} />
        <Route
          path="/jeu/:platformCode/:familySlug/:itemSlug"
          element={<ProductPage />}
          handle={{ spacing: SPACING.headerWithFooterGap }}
        />
        <Route
          path="/jeu/:platformCode/:familySlug"
          element={<FamilyRedirectPage />}
          handle={{ spacing: SPACING.header }}
        />
        <Route
          path="/product/:id"
          element={<ProductRedirectPage />}
          handle={{ spacing: SPACING.header }}
        />
        <Route path="/cart" element={<CartPage />} handle={{ spacing: SPACING.header }} />
        <Route
          path="/checkout"
          element={<CheckoutPage />}
          handle={{ spacing: SPACING.headerWithFooterGapCompact }}
        />
      </Route>

      {/* Auth : page dédiée (logo du header, pied de page légal propre) */}
      <Route path="/auth" element={<AuthPage />} />

      {/* Admin routes */}
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="supplier-products" element={<SupplierProductsPage />} />
        <Route path="kinguin-orders" element={<KinguinOrdersPage />} />
        <Route path="kinguin-orders/products" element={<KinguinProductSearchPage />} />
        <Route path="families" element={<FamiliesPage />} />
        <Route path="families/new" element={<FamilyPage />} />
        <Route path="families/:id" element={<FamilyPage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route
          path="catalog/:id"
          element={(
            <Suspense fallback={<AdminPageFallback />}>
              <CatalogItemPage />
            </Suspense>
          )}
        />
        <Route path="offer-issues" element={<OfferIssuesPage />} />
        <Route path="madagascar" element={<MadagascarAlertsPage />} />
        <Route path="platforms" element={<PlatformsPage />} />
      </Route>
    </>
  )
);

function App() {
  return (
    <>
      <DebugOverlay />
      <RouterProvider router={router} />
    </>
  );
}

export default App;
