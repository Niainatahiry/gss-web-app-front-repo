import { NavLink } from 'react-router-dom'
import {
  AlertTriangle,
  Gamepad2,
  Inbox,
  LayoutDashboard,
  Library,
  Monitor,
  ShieldAlert,
} from 'lucide-react'
import { cn } from '../../lib/cn'

const MENU = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Inbox fournisseur', path: '/admin/supplier-products', icon: Inbox },
  { label: 'Familles', path: '/admin/families', icon: Gamepad2 },
  { label: 'Fiches catalogue', path: '/admin/catalog', icon: Library },
  { label: 'Offres à traiter', path: '/admin/offer-issues', icon: AlertTriangle },
  { label: 'À vérifier Madagascar', path: '/admin/madagascar', icon: ShieldAlert },
  { label: 'Plateformes', path: '/admin/platforms', icon: Monitor },
]

function AdminSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-primary-700/90 lg:flex">
      <div className="flex h-16 items-center border-b border-white/10 px-5">
        <NavLink to="/admin" className="font-heading text-3xl text-white/90">
          GSS <span className="text-secondary-100">Admin</span>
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
                    ? 'bg-secondary/15 font-semibold text-secondary-100'
                    : 'text-white/55 hover:bg-white/5 hover:text-white'
                )
              }
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-4 font-body text-xs text-white/30">
        Données brutes + curation manuelle
      </div>
    </aside>
  )
}

export default AdminSidebar
