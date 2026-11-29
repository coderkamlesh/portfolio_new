import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getFirestore, type Firestore } from 'firebase/firestore/lite'

interface FirebaseWebConfig {
  apiKey: string
  authDomain: string
  projectId: string
  appId: string
}

function readFirebaseConfig(): FirebaseWebConfig {
  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '',
  }

  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key)

  if (missing.length > 0) {
    throw new Error(`Missing Firebase web config: ${missing.join(', ')}. Check .env.local.`)
  }

  return config
}

let cachedApp: FirebaseApp | undefined
let cachedDb: Firestore | undefined

/** Returns the singleton Firebase App without importing Auth or Storage into public bundles. */
export function getFirebaseApp(): FirebaseApp {
  if (cachedApp) return cachedApp
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(readFirebaseConfig())
  return cachedApp
}

/** Returns the singleton Firestore instance for public and admin data access. */
export function getDb(): Firestore {
  if (cachedDb) return cachedDb
  cachedDb = getFirestore(getFirebaseApp())
  return cachedDb
}
