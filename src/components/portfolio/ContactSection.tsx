import { useState, type FormEvent } from 'react'
import { submitContactMessage } from '@/services/portfolioService'

interface ContactSectionProps {
  email: string
  linkedinUrl: string
}

/** Direct contact links and Firestore-backed message form using pure HTML + Tailwind. */
export function ContactSection({ email, linkedinUrl }: ContactSectionProps) {
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ kind: 'idle' | 'success' | 'error'; text: string }>({
    kind: 'idle',
    text: '',
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const senderEmail = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()

    if (!name || !senderEmail || !message) {
      setStatus({ kind: 'error', text: 'Please fill in your name, email, and message.' })
      return
    }

    setSubmitting(true)
    setStatus({ kind: 'idle', text: '' })

    try {
      await submitContactMessage({ name, email: senderEmail, message })
      form.reset()
      setStatus({ kind: 'success', text: 'Message sent. Thanks for reaching out!' })
    } catch {
      setStatus({
        kind: 'error',
        text: 'Could not send your message right now. Please email directly.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="mb-8 rounded-2xl bg-[#163b30] p-6 text-white sm:p-10"
    >
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 id="contact-title" className="text-2xl font-semibold">
            Contact
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-emerald-100/90">
            Open to mid-level backend and full-stack engineering roles. Reach out directly or send a quick note.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {email && (
              <a
                className="text-xl text-lime-200 underline-offset-4 hover:underline sm:text-2xl"
                href={`mailto:${email}`}
              >
                {email}
              </a>
            )}
            {linkedinUrl && (
              <a
                className="w-fit text-sm font-medium text-white underline underline-offset-4 hover:text-lime-200"
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn ↗
              </a>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium uppercase tracking-wider text-emerald-100">
              Name
              <input
                type="text"
                name="name"
                required
                maxLength={120}
                disabled={submitting}
                placeholder="Your name"
                className="mt-1 block w-full rounded-md border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-sm text-white placeholder:text-emerald-200/50 focus:border-lime-200 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-medium uppercase tracking-wider text-emerald-100">
              Email
              <input
                type="email"
                name="email"
                required
                maxLength={180}
                disabled={submitting}
                placeholder="you@company.com"
                className="mt-1 block w-full rounded-md border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-sm text-white placeholder:text-emerald-200/50 focus:border-lime-200 focus:outline-none"
              />
            </label>
          </div>
          <label className="block text-xs font-medium uppercase tracking-wider text-emerald-100">
            Message
            <textarea
              name="message"
              required
              rows={3}
              maxLength={2000}
              disabled={submitting}
              placeholder="Role, project, or inquiry details..."
              className="mt-1 block w-full rounded-md border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-sm text-white placeholder:text-emerald-200/50 focus:border-lime-200 focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-lime-200 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-lime-100 disabled:opacity-50"
            >
              {submitting ? 'Sending…' : 'Send message'}
            </button>
            {status.text && (
              <p
                role="status"
                className={
                  status.kind === 'error'
                    ? 'text-xs text-rose-200'
                    : 'text-xs text-lime-200'
                }
              >
                {status.text}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
