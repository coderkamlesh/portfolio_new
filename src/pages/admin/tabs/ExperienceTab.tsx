import { useState, type FormEvent } from 'react'
import { Button, Input, SwitchField, Textarea } from '@/components/admin/ui/controls'
import { useAdminCollection } from '@/hooks/useAdminCollection'
import { splitCsv } from '@/lib/parsers'
import {
  deleteExperience,
  fetchExperience,
  saveExperience,
} from '@/services/portfolioService'
import type { ExperienceDoc } from '@/types/portfolio'

interface BulletDraft {
  text: string
  roleTagsInput: string
  showOnResume: boolean
}

interface ExperienceDraft {
  id?: string
  role: string
  company: string
  location: string
  startDate: string
  endDate: string
  order: number
  bullets: BulletDraft[]
}

function createDraft(order: number): ExperienceDraft {
  return {
    role: '',
    company: '',
    location: '',
    startDate: '',
    endDate: '',
    order,
    bullets: [{ text: '', roleTagsInput: '', showOnResume: true }],
  }
}

function toDraft(item: ExperienceDoc): ExperienceDraft {
  return {
    id: item.id,
    role: item.role,
    company: item.company,
    location: item.location,
    startDate: item.startDate,
    endDate: item.endDate,
    order: item.order,
    bullets: item.bullets.map((bullet) => ({
      text: bullet.text,
      roleTagsInput: bullet.roleTags.join(', '),
      showOnResume: bullet.showOnResume,
    })),
  }
}

export function ExperienceTab() {
  const { items, loading, error, reload } = useAdminCollection(
    fetchExperience,
    'Failed to load experience.',
  )
  const [draft, setDraft] = useState<ExperienceDraft | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  function updateBullet(index: number, patch: Partial<BulletDraft>) {
    if (!draft) return
    const nextBullets = draft.bullets.map((b, i) => (i === index ? { ...b, ...patch } : b))
    setDraft({ ...draft, bullets: nextBullets })
  }

  function addBullet() {
    if (!draft) return
    setDraft({
      ...draft,
      bullets: [...draft.bullets, { text: '', roleTagsInput: '', showOnResume: true }],
    })
  }

  function removeBullet(index: number) {
    if (!draft) return
    setDraft({
      ...draft,
      bullets: draft.bullets.filter((_, i) => i !== index),
    })
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft || busy) return
    if (!draft.role.trim() || !draft.company.trim()) {
      setMessage('Role and company are required.')
      return
    }

    setBusy(true)
    setMessage('')
    try {
      await saveExperience({
        id: draft.id,
        role: draft.role,
        company: draft.company,
        location: draft.location,
        startDate: draft.startDate,
        endDate: draft.endDate,
        order: draft.order,
        bullets: draft.bullets.map((bullet) => ({
          text: bullet.text,
          roleTags: splitCsv(bullet.roleTagsInput, true),
          showOnResume: bullet.showOnResume,
        })),
      })
      reload()
      setDraft(null)
      setMessage('Experience saved.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save experience.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this experience entry?')) return
    setBusy(true)
    setMessage('')
    try {
      await deleteExperience(id)
      reload()
      if (draft?.id === id) setDraft(null)
      setMessage('Experience deleted.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not delete experience.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p role="status">Loading experience…</p>

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-neutral-600">
          {message || error || `${items.length} experience ${items.length === 1 ? 'entry' : 'entries'}.`}
        </p>
        <Button type="button" onClick={() => setDraft(createDraft(items.length + 1))}>
          + Add experience
        </Button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="studio-card space-y-4">
          <h2>{draft.id ? 'Edit experience' : 'New experience'}</h2>
          <div className="studio-grid">
            <label>
              Role
              <Input
                value={draft.role}
                onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                required
              />
            </label>
            <label>
              Company
              <Input
                value={draft.company}
                onChange={(e) => setDraft({ ...draft, company: e.target.value })}
                required
              />
            </label>
            <label>
              Location
              <Input
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              />
            </label>
            <label>
              Display order (1 = most recent)
              <Input
                type="number"
                value={draft.order}
                onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) || 1 })}
              />
            </label>
            <label>
              Start date (e.g. Feb 2025)
              <Input
                value={draft.startDate}
                onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
              />
            </label>
            <label>
              End date (or Present)
              <Input
                value={draft.endDate}
                onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
              />
            </label>
          </div>

          <div className="space-y-3 border-t border-neutral-200 pt-4">
            <div className="flex items-center justify-between">
              <strong className="text-sm">Impact bullets (X-Y-Z format)</strong>
              <Button type="button" variant="secondary" onClick={addBullet}>
                + Add bullet
              </Button>
            </div>
            {draft.bullets.map((bullet, idx) => (
              <div
                key={`bullet-${idx}`}
                className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3"
              >
                <label>
                  Bullet text
                  <Textarea
                    rows={2}
                    value={bullet.text}
                    onChange={(e) => updateBullet(idx, { text: e.target.value })}
                  />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="min-w-[14rem] flex-1">
                    Role tags (comma-separated, e.g. backend, fullstack)
                    <Input
                      value={bullet.roleTagsInput}
                      onChange={(e) => updateBullet(idx, { roleTagsInput: e.target.value })}
                      placeholder="backend, fullstack"
                    />
                  </label>
                  <SwitchField
                    label="Show on resume"
                    checked={bullet.showOnResume}
                    onChange={(checked) => updateBullet(idx, { showOnResume: checked })}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => removeBullet(idx)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save experience'}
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
              <p className="text-xs font-mono text-neutral-500">Order #{item.order}</p>
              <h2>
                {item.role} — {item.company}
              </h2>
              <p className="mb-0 text-sm text-neutral-600">
                {[item.location, `${item.startDate} – ${item.endDate}`].filter(Boolean).join(' · ')} ·{' '}
                {item.bullets.length} bullets
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => setDraft(toDraft(item))}>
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
