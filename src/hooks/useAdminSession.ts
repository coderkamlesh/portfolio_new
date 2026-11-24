import { useCallback, useEffect, useState } from 'react'
import {
  completeTotpEnrollment,
  formatAuthError,
  getAdminUid,
  resolveTotpChallenge,
  signInAdminPassword,
  signOutAdmin,
  subscribeAdminSession,
  type AdminSessionState,
  type AuthStep,
} from '@/services/adminAuthService'

export function useAdminSession() {
  const [session, setSession] = useState<AdminSessionState>('checking')
  const [step, setStep] = useState<AuthStep>({ kind: 'password' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const hasAdminUid = Boolean(getAdminUid())

  useEffect(() => {
    return subscribeAdminSession((nextState, errMessage) => {
      setSession(nextState)
      if (errMessage) setMessage(errMessage)
    })
  }, [])

  const submitPassword = useCallback(async (email: string, password: string) => {
    setBusy(true)
    setMessage('')
    try {
      const { nextStep } = await signInAdminPassword(email, password)
      setStep(nextStep)
      return true
    } catch (error) {
      setMessage(formatAuthError(error))
      return false
    } finally {
      setBusy(false)
    }
  }, [])

  const submitTotpCode = useCallback(
    async (code: string) => {
      if (step.kind === 'password') return false
      setBusy(true)
      setMessage('')
      try {
        if (step.kind === 'enroll') {
          await completeTotpEnrollment(step.user, step.secret, code)
          setStep({ kind: 'password' })
          setMessage('Authenticator linked. Sign in again to open the dashboard.')
        } else {
          await resolveTotpChallenge(step.resolver, step.factor, code)
          setStep({ kind: 'password' })
        }
        return true
      } catch (error) {
        setMessage(formatAuthError(error))
        return false
      } finally {
        setBusy(false)
      }
    },
    [step],
  )

  const resetAuth = useCallback(async () => {
    setBusy(true)
    try {
      await signOutAdmin()
      setStep({ kind: 'password' })
      setMessage('')
    } catch {
      setMessage('Sign-out failed. Try again.')
    } finally {
      setBusy(false)
    }
  }, [])

  return {
    session,
    step,
    busy,
    message,
    hasAdminUid,
    submitPassword,
    submitTotpCode,
    resetAuth,
  }
}
