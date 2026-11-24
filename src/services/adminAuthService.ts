import { FirebaseError } from 'firebase/app'
import {
  getMultiFactorResolver,
  multiFactor,
  onIdTokenChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  TotpMultiFactorGenerator,
  type MultiFactorError,
  type MultiFactorResolver,
  type TotpSecret,
  type Unsubscribe,
  type User,
} from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebaseAuth'

export type AuthStep =
  | { kind: 'password' }
  | { kind: 'enroll'; secret: TotpSecret; user: User }
  | { kind: 'challenge'; resolver: MultiFactorResolver; factor: string }

export type AdminSessionState = 'checking' | 'locked' | 'admin'

export function getAdminUid(): string {
  return import.meta.env.VITE_ADMIN_UID?.trim() ?? ''
}

export function subscribeAdminSession(
  onState: (state: AdminSessionState, errorMessage?: string) => void,
): Unsubscribe {
  let active = true
  const adminUid = getAdminUid()
  if (!adminUid) {
    queueMicrotask(() => {
      if (active) onState('locked', 'Set VITE_ADMIN_UID and restart the app.')
    })
    return () => {
      active = false
    }
  }

  let auth: ReturnType<typeof getFirebaseAuth>
  try {
    auth = getFirebaseAuth()
  } catch (error) {
    queueMicrotask(() => {
      if (active) onState('locked', formatAuthError(error))
    })
    return () => {
      active = false
    }
  }

  let revision = 0

  const unsubscribe = onIdTokenChanged(auth, async (user) => {
    const current = ++revision
    if (!user || user.uid !== adminUid || !user.emailVerified) {
      if (active) onState('locked')
      return
    }

    try {
      const token = await user.getIdTokenResult()
      if (!active || current !== revision || auth.currentUser !== user) return
      const hasTotp = token.signInSecondFactor === TotpMultiFactorGenerator.FACTOR_ID
      onState(hasTotp ? 'admin' : 'locked')
    } catch {
      if (active && current === revision) {
        onState('locked', 'Session verification failed. Sign in again.')
      }
    }
  })

  return () => {
    active = false
    ++revision
    unsubscribe()
  }
}

export async function signInAdminPassword(
  email: string,
  password: string,
): Promise<{ nextStep: AuthStep; statusMessage?: string }> {
  const adminUid = getAdminUid()
  if (!adminUid) {
    throw new Error('Set VITE_ADMIN_UID and restart the app.')
  }

  const auth = getFirebaseAuth()

  try {
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password)
    try {
      if (user.uid !== adminUid) {
        throw new Error('This account does not have admin access.')
      }
      if (!user.emailVerified) {
        await sendEmailVerification(user)
        throw new Error('Check your inbox, verify your email, then sign in again.')
      }
      const mfaSession = await multiFactor(user).getSession()
      const secret = await TotpMultiFactorGenerator.generateSecret(mfaSession)
      return { nextStep: { kind: 'enroll', user, secret } }
    } catch (innerError) {
      await signOut(auth)
      throw innerError
    }
  } catch (error) {
    if (error instanceof FirebaseError && error.code === 'auth/multi-factor-auth-required') {
      const resolver = getMultiFactorResolver(auth, error as MultiFactorError)
      const hint = resolver.hints.find(
        (item) => item.factorId === TotpMultiFactorGenerator.FACTOR_ID,
      )
      if (!hint) {
        throw new Error('This account has no supported authenticator.')
      }
      return { nextStep: { kind: 'challenge', resolver, factor: hint.uid } }
    }
    throw error
  }
}

export async function completeTotpEnrollment(
  user: User,
  secret: TotpSecret,
  code: string,
): Promise<void> {
  const auth = getFirebaseAuth()
  if (auth.currentUser !== user) {
    throw new Error('Session changed. Start again.')
  }
  const assertion = TotpMultiFactorGenerator.assertionForEnrollment(secret, code.trim())
  await multiFactor(user).enroll(assertion, 'Admin authenticator')
  await signOut(auth)
}

export async function resolveTotpChallenge(
  resolver: MultiFactorResolver,
  factorUid: string,
  code: string,
): Promise<void> {
  const adminUid = getAdminUid()
  const auth = getFirebaseAuth()
  const assertion = TotpMultiFactorGenerator.assertionForSignIn(factorUid, code.trim())
  const { user } = await resolver.resolveSignIn(assertion)

  if (user.uid !== adminUid || !user.emailVerified) {
    await signOut(auth)
    throw new Error('This account does not have admin access.')
  }
}

export async function signOutAdmin(): Promise<void> {
  await signOut(getFirebaseAuth())
}

export function formatAuthError(error: unknown): string {
  if (error instanceof FirebaseError) {
    return `Authentication failed (${error.code}).`
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Sign-in failed. Try again.'
}
