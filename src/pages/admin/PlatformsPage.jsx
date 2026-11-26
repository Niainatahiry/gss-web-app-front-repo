import { useCallback, useEffect, useState } from 'react'
import { Plus, RefreshCw, Save } from 'lucide-react'
import { createPlatform, getPlatforms, updatePlatform } from '../../services/admin'
import {
  Button,
  Field,
  Input,
  Loading,
  PageHeader,
  Panel,
  Table,
  Td,
  Th,
} from '../../components/admin/AdminUI'

export default function PlatformsPage() {
  const [platforms, setPlatforms] = useState([])
  const [newPlatform, setNewPlatform] = useState({ code: '', label: '', logoUrl: '', sortOrder: 100 })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getPlatforms()
      setPlatforms(data.items ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function add() {
    if (!newPlatform.code.trim() || !newPlatform.label.trim()) return
    setSaving(true)
    try {
      await createPlatform({
        code: newPlatform.code.trim().toUpperCase(),
        label: newPlatform.label.trim(),
        logoUrl: newPlatform.logoUrl.trim() || null,
        sortOrder: Number(newPlatform.sortOrder) || 100,
      })
      setNewPlatform({ code: '', label: '', logoUrl: '', sortOrder: 100 })
      await load()
    } catch (error) {
      window.alert(error.response?.data?.message ?? 'Création impossible.')
    } finally {
      setSaving(false)
    }
  }

  async function save(platform) {
    await updatePlatform(platform.id, {
      label: platform.label,
      logoUrl: platform.logoUrl || null,
      sortOrder: Number(platform.sortOrder) || 0,
      isActive: Boolean(platform.isActive),
    })
    await load()
  }

  if (loading) return <Loading label="Chargement des plateformes…" />

  return (
    <div>
      <PageHeader
        title="Plateformes"
        subtitle="Plateformes canoniques utilisées par le catalogue."
        actions={<Button variant="secondary" onClick={load}><RefreshCw size={16} /> Rafraîchir</Button>}
      />

      <Panel className="mb-6">
        <h2 className="mb-3 font-body text-lg font-semibold tracking-tight text-slate-900">Ajouter une plateforme</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="Code"><Input value={newPlatform.code} onChange={(event) => setNewPlatform({ ...newPlatform, code: event.target.value })} placeholder="STEAM" /></Field>
          <Field label="Libellé"><Input value={newPlatform.label} onChange={(event) => setNewPlatform({ ...newPlatform, label: event.target.value })} placeholder="Steam" /></Field>
          <Field label="Logo URL"><Input value={newPlatform.logoUrl} onChange={(event) => setNewPlatform({ ...newPlatform, logoUrl: event.target.value })} /></Field>
          <Field label="Ordre"><Input type="number" value={newPlatform.sortOrder} onChange={(event) => setNewPlatform({ ...newPlatform, sortOrder: event.target.value })} /></Field>
        </div>
        <Button className="mt-3" onClick={add} disabled={saving}><Plus size={16} /> Ajouter</Button>
      </Panel>

      <Panel className="p-0">
        <Table>
          <thead className="bg-slate-50">
            <tr>
              <Th>Logo</Th>
              <Th>Code</Th>
              <Th>Libellé</Th>
              <Th>Logo URL</Th>
              <Th>Ordre</Th>
              <Th />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {platforms.map((platform) => (
              <tr key={platform.id}>
                <Td>{platform.logoUrl ? <img src={platform.logoUrl} alt="" className="h-8 w-8 object-contain" /> : '—'}</Td>
                <Td><code className="text-blue-600">{platform.code}</code></Td>
                <Td>
                  <Input
                    value={platform.label}
                    onChange={(event) => setPlatforms((current) => current.map((entry) => entry.id === platform.id ? { ...entry, label: event.target.value } : entry))}
                    className="py-1.5"
                  />
                </Td>
                <Td>
                  <Input
                    value={platform.logoUrl ?? ''}
                    onChange={(event) => setPlatforms((current) => current.map((entry) => entry.id === platform.id ? { ...entry, logoUrl: event.target.value } : entry))}
                    className="py-1.5"
                  />
                </Td>
                <Td>
                  <Input
                    type="number"
                    value={platform.sortOrder}
                    onChange={(event) => setPlatforms((current) => current.map((entry) => entry.id === platform.id ? { ...entry, sortOrder: event.target.value } : entry))}
                    className="w-20 py-1.5"
                  />
                </Td>
                <Td><Button variant="ghost" onClick={() => save(platform)}><Save size={14} /></Button></Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </div>
  )
}
