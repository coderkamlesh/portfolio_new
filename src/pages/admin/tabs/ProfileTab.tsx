import { useEffect, useState, type FormEvent } from 'react'
import { Button, Input, Textarea } from '@/components/admin/ui/controls'
import { EMPTY_PROFILE, webLink } from '@/lib/parsers'
import { deleteProfile, fetchProfile, saveProfile } from '@/services/portfolioService'
import type { ProfileDoc } from '@/types/portfolio'

const LINK_KEYS = ['github', 'linkedin', 'portfolio', 'leetcode'] as const

const LINK_LABELS: Record<(typeof LINK_KEYS)[number], string> = {
  github: 'GitHub URL',
  linkedin: 'LinkedIn URL',
  portfolio: 'Portfolio URL',
  leetcode: 'LeetCode URL',
}

export function ProfileTab() {
  const [profile, setProfile] = useState<ProfileDoc | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    fetchProfile()
      .then((doc) => {
        if (active) setProfile(doc)
      })
      .catch((err) => {
        if (active) setMessage(err instanceof Error ? err.message : 'Could not load profile.')
      })
    return () => {
      active = false
    }
  }, [])

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const val = (key: string) => String(form.get(key) ?? '').trim()

    const aboutParagraphs = val('about')
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)

    if (!val('fullName') || !val('headline')) {
      setMessage('Enter a full name and headline.')
      return
    }
    if (aboutParagraphs.length > 3) {
      setMessage('Use at most three about paragraphs.')
      return
    }

    const links = {
      github: val('github'),
      linkedin: val('linkedin'),
      portfolio: val('portfolio'),
      leetcode: val('leetcode'),
    }

    for (const key of LINK_KEYS) {
      if (links[key] && !webLink(links[key])) {
        setMessage(`Enter a valid HTTP/HTTPS URL for ${key}.`)
        return
      }
    }

    const nextProfile: ProfileDoc = {
      fullName: val('fullName'),
      headline: val('headline'),
      location: val('location'),
      email: val('email'),
      phone: val('phone'),
      resumeFileName: val('resumeFileName'),
      summary: val('summary'),
      aboutParagraphs,
      links,
    }

    setBusy(true)
    setMessage('')
    try {
      await saveProfile(nextProfile)
      setProfile(nextProfile)
      setMessage('Profile published.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete the published profile from the portfolio and resume?')) return
    setBusy(true)
    setMessage('')
    try {
      await deleteProfile()
      setProfile(null)
      setMessage('Profile deleted.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Delete failed.')
    } finally {
      setBusy(false)
    }
  }

  if (profile === undefined) {
    return <p role="status">{message || 'Loading profile…'}</p>
  }

  const current = profile ?? EMPTY_PROFILE

  return (
    <section aria-label="Profile editor">
      <form key={profile ? 'published' : 'empty'} onSubmit={handleSave}>
        <fieldset disabled={busy} className="studio-fields">
          <section className="studio-card">
            <h2>Identity</h2>
            <p>The first details a recruiter or ATS parser reads.</p>
            <div className="studio-grid">
              <label>
                Full name
                <Input name="fullName" defaultValue={current.fullName} required />
              </label>
              <label>
                Headline
                <Input name="headline" defaultValue={current.headline} required />
              </label>
              <label>
                Location
                <Input name="location" defaultValue={current.location} />
              </label>
              <label>
                Resume PDF filename
                <Input
                  name="resumeFileName"
                  placeholder="Kamlesh-Kumar-Software-Engineer.pdf"
                  defaultValue={current.resumeFileName}
                />
              </label>
            </div>
          </section>

          <section className="studio-card">
            <h2>Summary &amp; About</h2>
            <p>Keep the summary to 2 crisp lines and about to 3 short paragraphs.</p>
            <div className="grid gap-4">
              <label>
                Role summary
                <Textarea name="summary" rows={2} defaultValue={current.summary} />
              </label>
              <label>
                About paragraphs (one paragraph per line, max 3)
                <Textarea
                  name="about"
                  rows={4}
                  defaultValue={current.aboutParagraphs.join('\n')}
                />
              </label>
            </div>
          </section>

          <section className="studio-card">
            <h2>Contact &amp; Links</h2>
            <p>Public contact details and profile URLs.</p>
            <div className="studio-grid">
              <label>
                Contact email
                <Input name="email" type="email" defaultValue={current.email} />
              </label>
              <label>
                Phone
                <Input name="phone" type="tel" defaultValue={current.phone} />
              </label>
              {LINK_KEYS.map((key) => (
                <label key={key}>
                  {LINK_LABELS[key]}
                  <Input
                    type="url"
                    name={key}
                    defaultValue={current.links[key] ?? ''}
                  />
                </label>
              ))}
            </div>
          </section>

          <div className="studio-save">
            <span role="status">{message || 'Changes are live immediately after saving.'}</span>
            <Button type="submit">
              {busy ? 'Working…' : profile ? 'Save changes' : 'Publish profile'}
            </Button>
          </div>
        </fieldset>
      </form>

      {profile && (
        <details className="studio-danger">
          <summary>Remove published profile</summary>
          <p>This removes profile details from both the public portfolio and resume.</p>
          <Button type="button" variant="danger" disabled={busy} onClick={handleDelete}>
            Delete profile
          </Button>
        </details>
      )}
    </section>
  )
}
