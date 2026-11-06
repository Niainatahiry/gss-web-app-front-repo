import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login, isAuthenticated } from '../../services/auth'
import { Button, Field, Input } from '../../components/admin/AdminUI'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated()) {
      navigate('/admin', { replace: true })
    }
  }, [navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login({ email: email.trim(), password })
      const destination = location.state?.from?.pathname ?? '/admin'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ??
          'Connexion impossible. Vérifie l’e-mail et le mot de passe.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-700 px-4 py-10 font-body text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="font-heading text-5xl text-white/90">
            GSS <span className="text-secondary-100">Admin</span>
          </Link>
          <p className="mt-2 text-sm text-white/45">Curation du catalogue</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-card bg-primary-600/50 p-6 ring-1 ring-white/10">
          <h1 className="font-body text-xl font-semibold text-white/90">Connexion administrateur</h1>

          <Field label="Adresse e-mail" className="mt-5">
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="admin@gss.mg"
            />
          </Field>

          <Field label="Mot de passe" className="mt-4">
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              placeholder="••••••••"
            />
          </Field>

          {error && (
            <p className="mt-4 rounded-control bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
          )}

          <Button type="submit" className="mt-5 w-full" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-white/30">
          Les comptes admin se créent avec <code className="text-white/50">php bin/console admin:create</code>
        </p>
      </div>
    </div>
  )
}
