import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { clearSession, getStoredUser } from '../../services/auth'

function AdminHeader() {
  const navigate = useNavigate()
  const user = getStoredUser()

  function handleLogout() {
    clearSession()
    navigate('/admin/login', { replace: true })
  }

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-primary-700/80 px-5 backdrop-blur">
      <div>
        <p className="font-body text-xs uppercase tracking-widest text-white/35">Espace administrateur</p>
        <p className="font-body text-sm text-white/70">Curation du catalogue GSS</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="font-body text-sm font-semibold text-white/80">{user?.username ?? 'Admin'}</p>
          <p className="font-body text-xs text-white/40">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex cursor-pointer items-center gap-2 rounded-control bg-white/5 px-3 py-2 font-body text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut size={16} />
          Déconnexion
        </button>
      </div>
    </header>
  )
}

export default AdminHeader
