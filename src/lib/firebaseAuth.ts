import { getAuth, type Auth } from 'firebase/auth'
import { getFirebaseApp } from './firebase'

let cachedAuth: Auth | undefined

/**
 * Returns the singleton Firebase Auth instance.
 * Imported exclusively by lazy-loaded admin modules to keep public bundles minimal.
 */
export function getFirebaseAuth(): Auth {
  if (cachedAuth) return cachedAuth
  cachedAuth = getAuth(getFirebaseApp())
  return cachedAuth
}
