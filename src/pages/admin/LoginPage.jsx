import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login, isAuthenticated } from '../../services/auth'
import { Button, Field, Input } from '../../components/admin/AdminUI'
import logoMark from '../../assets/logos/gss-logo-no-border.png'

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
    <div className="admin-theme flex min-h-screen items-center justify-center bg-admin-background px-4 py-10 font-body text-admin-foreground">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link to="/" className="flex items-center gap-3" aria-label="GSS Admin">
            <img src={logoMark} alt="" className="h-11 w-auto" />
            <span className="font-body text-2xl font-semibold tracking-tight text-slate-900">Admin</span>
          </Link>
          <p className="mt-2 text-sm text-slate-500">Curation du catalogue</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-card border border-admin-border bg-admin-card p-6 shadow-sm"
        >
          <h1 className="font-body text-lg font-semibold tracking-tight text-slate-900">
            Connexion administrateur
          </h1>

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
            <p className="mt-4 rounded-control border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" className="mt-5 w-full" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Les comptes admin se créent avec{' '}
          <code className="text-slate-600">php bin/console admin:create</code>
        </p>
      </div>
    </div>
  )
}
