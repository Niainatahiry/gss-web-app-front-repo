import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { clearSession, getStoredUser } from '../../services/auth'
import { Button } from './AdminUI'

function AdminHeader() {
  const navigate = useNavigate()
  const user = getStoredUser()

  function handleLogout() {
    clearSession()
    navigate('/admin/login', { replace: true })
  }

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-admin-border bg-white/90 px-5 backdrop-blur">
      <div>
        <p className="font-body text-xs uppercase tracking-widest text-slate-400">Espace administrateur</p>
        <p className="font-body text-sm text-slate-600">Curation du catalogue GSS</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="font-body text-sm font-semibold text-slate-900">{user?.username ?? 'Admin'}</p>
          <p className="font-body text-xs text-slate-500">{user?.email}</p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut size={16} />
          Déconnexion
        </Button>
      </div>
    </header>
  )
}

export default AdminHeader
