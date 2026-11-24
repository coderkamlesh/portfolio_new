import { useState, type FormEvent } from 'react'
import { Button, Input, SwitchField, Textarea } from '@/components/admin/ui/controls'
import { useAdminCollection } from '@/hooks/useAdminCollection'
import { splitCsv, splitLines, webLink } from '@/lib/parsers'
import {
  deleteProject,
  fetchAllProjects,
  saveProject,
} from '@/services/portfolioService'
import type { ProjectDoc } from '@/types/portfolio'

type ProjectDraft = Omit<ProjectDoc, 'id'> & { id?: string }

function createDraft(order: number): ProjectDraft {
  return {
    title: '',
    oneLiner: '',
    myContribution: '',
    highlights: [],
    techStack: [],
    repoUrl: '',
    liveUrl: '',
    demoCredentials: '',
    roleTags: [],
    showOnPortfolio: true,
    showOnResume: true,
    order,
  }
}

export function ProjectsTab() {
  const { items, loading, error, reload } = useAdminCollection(
    fetchAllProjects,
    'Failed to load projects.',
  )
  const [draft, setDraft] = useState<ProjectDraft | null>(null)
  const [techInput, setTechInput] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [highlightsInput, setHighlightsInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  function openDraft(next: ProjectDraft) {
    setDraft(next)
    setTechInput(next.techStack.join(', '))
    setTagsInput(next.roleTags.join(', '))
    setHighlightsInput(next.highlights.join('\n'))
    setMessage('')
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft || busy) return
    if (!draft.title.trim() || !draft.oneLiner.trim()) {
      setMessage('Project title and one-liner are required.')
      return
    }
    if (draft.repoUrl?.trim() && !webLink(draft.repoUrl)) {
      setMessage('Repository URL must be a valid HTTP/HTTPS URL.')
      return
    }
    if (draft.liveUrl?.trim() && !webLink(draft.liveUrl)) {
      setMessage('Live demo URL must be a valid HTTP/HTTPS URL.')
      return
    }

    setBusy(true)
    setMessage('')
    try {
      await saveProject({
        ...draft,
        techStack: splitCsv(techInput),
        roleTags: splitCsv(tagsInput, true),
        highlights: splitLines(highlightsInput),
      })
      reload()
      setDraft(null)
      setMessage('Project saved.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save project.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this project?')) return
    setBusy(true)
    setMessage('')
    try {
      await deleteProject(id)
      reload()
      if (draft?.id === id) setDraft(null)
      setMessage('Project deleted.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not delete project.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p role="status">Loading projects…</p>

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-neutral-600">
          {message || error || `${items.length} ${items.length === 1 ? 'project' : 'projects'}.`}
        </p>
        <Button type="button" onClick={() => openDraft(createDraft(items.length + 1))}>
          + Add project
        </Button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="studio-card space-y-4">
          <h2>{draft.id ? 'Edit project' : 'New project'}</h2>
          <div className="studio-grid">
            <label>
              Project title
              <Input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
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
            Product one-liner (what it does &amp; who it is for)
            <Textarea
              rows={2}
              value={draft.oneLiner}
              onChange={(e) => setDraft({ ...draft, oneLiner: e.target.value })}
              required
            />
          </label>

          <label>
            Personal ownership &amp; architectural decision
            <Textarea
              rows={2}
              value={draft.myContribution}
              onChange={(e) => setDraft({ ...draft, myContribution: e.target.value })}
            />
          </label>

          <label>
            Impact highlights (one bullet per line)
            <Textarea
              rows={3}
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
            />
          </label>

          <div className="studio-grid">
            <label>
              Tech stack (comma-separated)
              <Input
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="Java, Spring Boot, PostgreSQL, Redis"
              />
            </label>
            <label>
              Role tags (comma-separated)
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="backend, fullstack"
              />
            </label>
            <label>
              GitHub repository URL
              <Input
                type="url"
                value={draft.repoUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, repoUrl: e.target.value })}
              />
            </label>
            <label>
              Live demo URL
              <Input
                type="url"
                value={draft.liveUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
              />
            </label>
          </div>

          <label>
            Demo credentials (optional)
            <Input
              value={draft.demoCredentials ?? ''}
              onChange={(e) => setDraft({ ...draft, demoCredentials: e.target.value })}
              placeholder="demo@app.dev / Demo1234"
            />
          </label>

          <div className="flex flex-wrap gap-6 pt-1">
            <SwitchField
              label="Show on portfolio"
              checked={draft.showOnPortfolio}
              onChange={(checked) => setDraft({ ...draft, showOnPortfolio: checked })}
            />
            <SwitchField
              label="Show on resume"
              checked={draft.showOnResume}
              onChange={(checked) => setDraft({ ...draft, showOnResume: checked })}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save project'}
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
              <p className="font-mono text-xs text-neutral-500">
                Order #{item.order} · {item.showOnPortfolio ? 'Portfolio' : 'Hidden'} ·{' '}
                {item.showOnResume ? 'Resume' : 'Not on resume'}
              </p>
              <h2>{item.title}</h2>
              <p className="mb-0 text-sm text-neutral-600">{item.oneLiner}</p>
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
