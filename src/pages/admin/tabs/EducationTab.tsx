import { useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/admin/ui/controls'
import { useAdminCollection } from '@/hooks/useAdminCollection'
import {
  deleteEducation,
  fetchEducation,
  saveEducation,
} from '@/services/portfolioService'
import type { EducationDoc } from '@/types/portfolio'

type EducationDraft = Omit<EducationDoc, 'id'> & { id?: string }

function createDraft(order: number): EducationDraft {
  return {
    degree: '',
    institution: '',
    period: '',
    note: '',
    order,
  }
}

export function EducationTab() {
  const { items, loading, error, reload } = useAdminCollection(
    fetchEducation,
    'Failed to load education.',
  )
  const [draft, setDraft] = useState<EducationDraft | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft || busy) return
    if (!draft.degree.trim() || !draft.institution.trim()) {
      setMessage('Degree and institution are required.')
      return
    }

    setBusy(true)
    setMessage('')
    try {
      await saveEducation(draft)
      reload()
      setDraft(null)
      setMessage('Education saved.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save education.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this education entry?')) return
    setBusy(true)
    setMessage('')
    try {
      await deleteEducation(id)
      reload()
      if (draft?.id === id) setDraft(null)
      setMessage('Education deleted.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not delete education.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p role="status">Loading education…</p>

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-neutral-600">
          {message || error || `${items.length} education ${items.length === 1 ? 'entry' : 'entries'}.`}
        </p>
        <Button type="button" onClick={() => setDraft(createDraft(items.length + 1))}>
          + Add education
        </Button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="studio-card space-y-4">
          <h2>{draft.id ? 'Edit education' : 'New education'}</h2>
          <div className="studio-grid">
            <label>
              Degree
              <Input
                value={draft.degree}
                onChange={(e) => setDraft({ ...draft, degree: e.target.value })}
                placeholder="B.Tech in Computer Science"
                required
              />
            </label>
            <label>
              Institution
              <Input
                value={draft.institution}
                onChange={(e) => setDraft({ ...draft, institution: e.target.value })}
                required
              />
            </label>
            <label>
              Period
              <Input
                value={draft.period}
                onChange={(e) => setDraft({ ...draft, period: e.target.value })}
                placeholder="2020 – 2024"
              />
            </label>
            <label>
              Display order
              <Input
                type="number"
                value={draft.order}
                onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) || 1 })}
              />
            </label>
          </div>

          <label>
            Note (optional, 1-line detail shown on resume)
            <Input
              value={draft.note ?? ''}
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
              placeholder="Pursuing online alongside full-time software engineering role"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save education'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-3">
        {items.map((item) => (
          <article key={item.id} className="studio-card flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-xs text-neutral-500">Order #{item.order}</p>
              <h2>{item.degree}</h2>
              <p className="mb-0 text-sm text-neutral-600">
                {[item.institution, item.period].filter(Boolean).join(' · ')}
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => setDraft(item)}>
                Edit
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={busy}
                onClick={() => handleDelete(item.id)}
              >
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
