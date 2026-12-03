import { useEffect, useRef, useState, type FormEvent } from 'react'
import { submitContactMessage } from '@/services/portfolioService'

interface ContactSectionProps {
  email: string
  linkedinUrl: string
  githubUrl?: string
}

/** Direct contact links and Firestore-backed message form using pure HTML + Tailwind. */
export function ContactSection({ email, linkedinUrl, githubUrl }: ContactSectionProps) {
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const [status, setStatus] = useState<{ kind: 'idle' | 'success' | 'error'; text: string }>({
    kind: 'idle',
    text: '',
  })

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  async function handleCopyEmail() {
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = null
      }, 2000)
    } catch {
      // Clipboard API may be unavailable; mailto link remains directly usable.
    }
  }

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
      className="mb-10 rounded-2xl bg-[#163b30] p-6 text-white sm:p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
        <div className="min-w-0">
          <h2 id="contact-title" className="text-2xl font-semibold">
            Contact
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-emerald-100/90">
            Interested in discussing an engineering role or project? Reach out directly or send a quick note.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {email && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <a
                  className="min-w-0 max-w-full text-[clamp(1rem,2vw,1.25rem)] font-medium wrap-anywhere text-lime-200 underline-offset-4 hover:underline"
                  href={`mailto:${email}`}
                >
                  {email}
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  aria-label="Copy email address"
                  className="shrink-0 rounded-md border border-emerald-600/80 bg-emerald-950/60 px-2.5 py-1 font-mono text-xs text-emerald-100 transition hover:border-lime-200/70 hover:text-lime-200"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
            {(linkedinUrl || githubUrl) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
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
                {githubUrl && (
                  <a
                    className="w-fit text-sm font-medium text-white underline underline-offset-4 hover:text-lime-200"
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid min-w-0 gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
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
