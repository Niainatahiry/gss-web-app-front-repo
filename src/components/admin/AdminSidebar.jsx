import { NavLink } from 'react-router-dom'
import {
  AlertTriangle,
  Gamepad2,
  Inbox,
  LayoutDashboard,
  Library,
  Monitor,
  ShieldAlert,
  ShoppingCart,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import logoMark from '../../assets/logos/gss-logo-no-border.png'

const MENU = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Inbox fournisseur', path: '/admin/supplier-products', icon: Inbox },
  { label: 'Commandes Kinguin', path: '/admin/kinguin-orders', icon: ShoppingCart },
  { label: 'Familles', path: '/admin/families', icon: Gamepad2 },
  { label: 'Fiches catalogue', path: '/admin/catalog', icon: Library },
  { label: 'Offres à traiter', path: '/admin/offer-issues', icon: AlertTriangle },
  { label: 'À vérifier Madagascar', path: '/admin/madagascar', icon: ShieldAlert },
  { label: 'Plateformes', path: '/admin/platforms', icon: Monitor },
]

function AdminSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-admin-border bg-white lg:flex">
      <div className="flex h-16 items-center border-b border-admin-border px-5">
        <NavLink to="/admin" className="flex items-center gap-2.5" aria-label="GSS Admin — Tableau de bord">
          <img src={logoMark} alt="" className="h-8 w-auto" />
          <span className="font-body text-lg font-semibold tracking-tight text-slate-900">Admin</span>
        </NavLink>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {MENU.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-control px-3 py-2.5 font-body text-sm transition-colors',
                  isActive
                    ? 'bg-blue-50 font-semibold text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )
              }
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-admin-border p-4 font-body text-xs text-slate-400">
        Données brutes + curation manuelle
      </div>
    </aside>
  )
}

export default AdminSidebar
