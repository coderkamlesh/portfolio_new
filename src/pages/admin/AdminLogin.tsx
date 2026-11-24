import { useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/admin/ui/controls'
import type { AuthStep } from '@/services/adminAuthService'

interface AdminLoginProps {
  step: AuthStep
  busy: boolean
  message: string
  hasAdminUid: boolean
  onSubmitPassword: (email: string, password: string) => Promise<boolean>
  onSubmitTotpCode: (code: string) => Promise<boolean>
  onReset: () => Promise<void>
}

export function AdminLogin({
  step,
  busy,
  message,
  hasAdminUid,
  onSubmitPassword,
  onSubmitTotpCode,
  onReset,
}: AdminLoginProps) {
  const [copied, setCopied] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !hasAdminUid) return

    const form = event.currentTarget
    const data = new FormData(form)

    const ok =
      step.kind === 'password'
        ? await onSubmitPassword(
            String(data.get('email') ?? ''),
            String(data.get('password') ?? ''),
          )
        : await onSubmitTotpCode(String(data.get('code') ?? ''))

    if (ok) {
      form.reset()
      setCopied(false)
    }
  }

  async function copySecretKey(secretKey: string) {
    try {
      await navigator.clipboard.writeText(secretKey)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const title =
    step.kind === 'password'
      ? 'Admin sign-in'
      : step.kind === 'enroll'
        ? 'Link authenticator'
        : 'Verify sign-in'

  return (
    <main className="studio-login">
      <div className="studio-login-card">
        <p className="studio-kicker">Portfolio studio / Private access</p>
        <h1 className="mt-1">{title}</h1>

        <form key={step.kind} className="my-5 grid gap-4" onSubmit={handleSubmit}>
          {step.kind === 'password' ? (
            <>
              <label>
                Email
                <Input type="email" name="email" autoComplete="username" required />
              </label>
              <label>
                Password
                <Input type="password" name="password" autoComplete="current-password" required />
              </label>
            </>
          ) : (
            <>
              {step.kind === 'enroll' && (
                <div className="space-y-2 rounded-md border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-700">
                  <p>
                    Add a time-based account in your authenticator app using this setup key:
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <code className="font-mono text-sm font-semibold text-neutral-900">
                      {step.secret.secretKey}
                    </code>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => copySecretKey(step.secret.secretKey)}
                    >
                      {copied ? 'Copied' : 'Copy key'}
                    </Button>
                  </div>
                </div>
              )}
              <label>
                Authenticator code
                <Input
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="6-digit code"
                  required
                />
              </label>
            </>
          )}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy || !hasAdminUid}>
              {step.kind === 'password' ? 'Continue' : 'Verify code'}
            </Button>
            {step.kind !== 'password' && (
              <Button type="button" variant="secondary" disabled={busy} onClick={onReset}>
                Start again
              </Button>
            )}
          </div>
        </form>

        {message && (
          <p role="status" className="text-sm text-neutral-700">
            {message}
          </p>
        )}
      </div>
    </main>
  )
}
