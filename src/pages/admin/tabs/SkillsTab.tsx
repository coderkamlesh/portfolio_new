import { useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/admin/ui/controls'
import { useAdminCollection } from '@/hooks/useAdminCollection'
import { splitCsv } from '@/lib/parsers'
import {
  deleteSkillCategory,
  fetchSkills,
  saveSkillCategory,
} from '@/services/portfolioService'
import type { SkillCategoryDoc } from '@/types/portfolio'

type SkillDraft = Omit<SkillCategoryDoc, 'id'> & { id?: string }

function createDraft(order: number): SkillDraft {
  return {
    category: '',
    items: [],
    rolePriority: [],
    order,
  }
}

export function SkillsTab() {
  const { items, loading, error, reload } = useAdminCollection(
    fetchSkills,
    'Failed to load skills.',
  )
  const [draft, setDraft] = useState<SkillDraft | null>(null)
  const [itemsInput, setItemsInput] = useState('')
  const [priorityInput, setPriorityInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  function openDraft(next: SkillDraft) {
    // Legacy fallback IDs are read-only; saving creates a clean doc in `skills` collection.
    const cleanId = next.id?.startsWith('legacy-') ? undefined : next.id
    setDraft({ ...next, id: cleanId })
    setItemsInput(next.items.join(', '))
    setPriorityInput((next.rolePriority ?? []).join(', '))
    setMessage('')
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft || busy) return
    const parsedItems = splitCsv(itemsInput)
    if (!draft.category.trim() || parsedItems.length === 0) {
      setMessage('Category name and at least one skill item are required.')
      return
    }

    setBusy(true)
    setMessage('')
    try {
      await saveSkillCategory({
        ...draft,
        items: parsedItems,
        rolePriority: splitCsv(priorityInput, true),
      })
      reload()
      setDraft(null)
      setMessage('Skill category saved.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save skill category.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: string) {
    if (id.startsWith('legacy-')) {
      setMessage('Legacy site_config/skills entries must be replaced by saving new skills.')
      return
    }
    if (!window.confirm('Delete this skill category?')) return
    setBusy(true)
    setMessage('')
    try {
      await deleteSkillCategory(id)
      reload()
      if (draft?.id === id) setDraft(null)
      setMessage('Skill category deleted.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not delete skill category.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p role="status">Loading skills…</p>

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-neutral-600">
          {message || error || `${items.length} skill ${items.length === 1 ? 'category' : 'categories'}.`}
        </p>
        <Button type="button" onClick={() => openDraft(createDraft(items.length + 1))}>
          + Add skill category
        </Button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="studio-card space-y-4">
          <h2>{draft.id ? 'Edit skill category' : 'New skill category'}</h2>
          <div className="studio-grid">
            <label>
              Category (e.g. Languages, Frameworks)
              <Input
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                required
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
            Skills (comma-separated plain text)
            <Input
              value={itemsInput}
              onChange={(e) => setItemsInput(e.target.value)}
              placeholder="Java, TypeScript, SQL, Go"
              required
            />
          </label>

          <label>
            Role priority tags (optional, comma-separated)
            <Input
              value={priorityInput}
              onChange={(e) => setPriorityInput(e.target.value)}
              placeholder="backend, fullstack"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save category'}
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
              <h2>{item.category}</h2>
              <p className="mb-0 text-sm text-neutral-600">{item.items.join(' · ')}</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => openDraft(item)}>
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
