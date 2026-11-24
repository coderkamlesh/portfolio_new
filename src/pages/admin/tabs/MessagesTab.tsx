import { useState } from 'react'
import { Button } from '@/components/admin/ui/controls'
import { useAdminCollection } from '@/hooks/useAdminCollection'
import {
  deleteMessage,
  fetchMessages,
  markMessageRead,
} from '@/services/portfolioService'
import type { MessageDoc } from '@/types/portfolio'

function formatTimestamp(value: unknown): string {
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toLocaleString()
  }
  return 'Recent'
}

export function MessagesTab() {
  const { items, setItems, loading, error, reload } = useAdminCollection(
    fetchMessages,
    'Failed to load messages.',
  )
  const [busyId, setBusyId] = useState('')
  const [status, setStatus] = useState('')

  async function toggleRead(item: MessageDoc) {
    if (!item.id) return
    setBusyId(item.id)
    try {
      const nextRead = !item.read
      await markMessageRead(item.id, nextRead)
      setItems((prev) =>
        prev.map((entry) => (entry.id === item.id ? { ...entry, read: nextRead } : entry)),
      )
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not update message.')
    } finally {
      setBusyId('')
    }
  }

  async function handleDelete(id: string | undefined) {
    if (!id || !window.confirm('Delete this message?')) return
    setBusyId(id)
    try {
      await deleteMessage(id)
      setItems((prev) => prev.filter((entry) => entry.id !== id))
      setStatus('Message deleted.')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not delete message.')
    } finally {
      setBusyId('')
    }
  }

  if (loading) return <p role="status">Loading messages…</p>

  const unreadCount = items.filter((item) => !item.read).length

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-neutral-600">
          {status || error || `${items.length} total (${unreadCount} unread).`}
        </p>
        <Button type="button" variant="secondary" onClick={reload}>
          Refresh
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="studio-card">
          <p className="mb-0">No contact messages yet.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <article key={item.id} className="studio-card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-neutral-500">
                    {formatTimestamp(item.createdAt)} · {item.read ? 'Read' : 'Unread'}
                  </p>
                  <h2>{item.name}</h2>
                  <a
                    href={`mailto:${item.email}`}
                    className="text-sm text-[#21563e] underline underline-offset-4"
                  >
                    {item.email}
                  </a>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busyId === item.id}
                    onClick={() => void toggleRead(item)}
                  >
                    {item.read ? 'Mark unread' : 'Mark read'}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    disabled={busyId === item.id}
                    onClick={() => void handleDelete(item.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
              <p className="mb-0 whitespace-pre-wrap text-sm text-neutral-800">{item.message}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
