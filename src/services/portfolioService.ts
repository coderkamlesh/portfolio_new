import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { getDb } from '@/lib/firebase'
import {
  asRecord,
  parseEducation,
  parseExperience,
  parseMessage,
  parseProfile,
  parseProject,
  parseSkillCategory,
} from '@/lib/parsers'
import type {
  EducationDoc,
  ExperienceDoc,
  MessageDoc,
  PortfolioData,
  ProfileDoc,
  ProjectDoc,
  SkillCategoryDoc,
} from '@/types/portfolio'

const COLLECTIONS = {
  siteConfig: 'site_config',
  experience: 'experience',
  projects: 'projects',
  skills: 'skills',
  education: 'education',
  messages: 'messages',
} as const

const profileDocRef = () => doc(getDb(), COLLECTIONS.siteConfig, 'profile')

function sortByOrder<T extends { order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.order - b.order)
}

function cleanProfilePayload(profile: ProfileDoc): Record<string, unknown> {
  const leetcode = profile.links.leetcode?.trim()
  return {
    fullName: profile.fullName.trim(),
    headline: profile.headline.trim(),
    summary: profile.summary.trim(),
    aboutParagraphs: profile.aboutParagraphs.map((p) => p.trim()).filter(Boolean).slice(0, 3),
    location: profile.location.trim(),
    email: profile.email.trim(),
    phone: profile.phone.trim(),
    resumeFileName: profile.resumeFileName.trim(),
    links: {
      github: profile.links.github.trim(),
      linkedin: profile.links.linkedin.trim(),
      portfolio: profile.links.portfolio.trim(),
      ...(leetcode ? { leetcode } : {}),
    },
  }
}

function cleanExperiencePayload(item: Omit<ExperienceDoc, 'id'>): Record<string, unknown> {
  return {
    role: item.role.trim(),
    company: item.company.trim(),
    location: item.location.trim(),
    startDate: item.startDate.trim(),
    endDate: item.endDate.trim(),
    order: item.order,
    bullets: item.bullets
      .map((bullet) => ({
        text: bullet.text.trim(),
        roleTags: bullet.roleTags.map((t) => t.trim().toLowerCase()).filter(Boolean),
        showOnResume: bullet.showOnResume,
      }))
      .filter((bullet) => bullet.text.length > 0),
  }
}

function cleanProjectPayload(item: Omit<ProjectDoc, 'id'>): Record<string, unknown> {
  const repoUrl = item.repoUrl?.trim()
  const liveUrl = item.liveUrl?.trim()
  const demoCredentials = item.demoCredentials?.trim()

  return {
    title: item.title.trim(),
    oneLiner: item.oneLiner.trim(),
    myContribution: item.myContribution.trim(),
    highlights: item.highlights.map((h) => h.trim()).filter(Boolean),
    techStack: item.techStack.map((t) => t.trim()).filter(Boolean),
    roleTags: item.roleTags.map((t) => t.trim().toLowerCase()).filter(Boolean),
    showOnPortfolio: item.showOnPortfolio,
    showOnResume: item.showOnResume,
    order: item.order,
    ...(repoUrl ? { repoUrl } : {}),
    ...(liveUrl ? { liveUrl } : {}),
    ...(demoCredentials ? { demoCredentials } : {}),
  }
}

function cleanSkillPayload(item: Omit<SkillCategoryDoc, 'id'>): Record<string, unknown> {
  const rolePriority = (item.rolePriority ?? [])
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)

  return {
    category: item.category.trim(),
    items: item.items.map((s) => s.trim()).filter(Boolean),
    order: item.order,
    ...(rolePriority.length > 0 ? { rolePriority } : {}),
  }
}

function cleanEducationPayload(item: Omit<EducationDoc, 'id'>): Record<string, unknown> {
  return {
    degree: item.degree.trim(),
    institution: item.institution.trim(),
    period: item.period.trim(),
    order: item.order,
  }
}

async function upsertCollectionDoc(
  collectionName: string,
  id: string | undefined,
  payload: Record<string, unknown>,
): Promise<string> {
  const db = getDb()
  const trimmedId = id?.trim()
  if (trimmedId) {
    await setDoc(doc(db, collectionName, trimmedId), payload)
    return trimmedId
  }
  const created = await addDoc(collection(db, collectionName), payload)
  return created.id
}

export function subscribeProfile(
  onData: (profile: ProfileDoc | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  return onSnapshot(
    profileDocRef(),
    (snapshot) => {
      const data = snapshot.data()
      onData(data ? parseProfile(data) : null)
    },
    (err) => {
      onError(`Could not read site_config/profile (${err.code}).`)
    },
  )
}

export async function fetchProfile(): Promise<ProfileDoc | null> {
  const snapshot = await getDoc(profileDocRef())
  const data = snapshot.data()
  return data ? parseProfile(data) : null
}

export async function saveProfile(profile: ProfileDoc): Promise<void> {
  await setDoc(profileDocRef(), cleanProfilePayload(profile))
}

export async function deleteProfile(): Promise<void> {
  await deleteDoc(profileDocRef())
}

export async function fetchExperience(): Promise<ExperienceDoc[]> {
  const snapshot = await getDocs(collection(getDb(), COLLECTIONS.experience))
  return sortByOrder(snapshot.docs.map((d) => parseExperience(d.id, d.data())))
}

export async function saveExperience(
  item: Omit<ExperienceDoc, 'id'> & { id?: string },
): Promise<string> {
  return upsertCollectionDoc(COLLECTIONS.experience, item.id, cleanExperiencePayload(item))
}

export async function deleteExperience(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTIONS.experience, id))
}

export async function fetchPortfolioProjects(): Promise<ProjectDoc[]> {
  const q = query(
    collection(getDb(), COLLECTIONS.projects),
    where('showOnPortfolio', '==', true),
  )
  const snapshot = await getDocs(q)
  return sortByOrder(snapshot.docs.map((d) => parseProject(d.id, d.data())))
}

export async function fetchResumeProjects(): Promise<ProjectDoc[]> {
  const q = query(
    collection(getDb(), COLLECTIONS.projects),
    where('showOnResume', '==', true),
  )
  const snapshot = await getDocs(q)
  return sortByOrder(snapshot.docs.map((d) => parseProject(d.id, d.data())))
}

export async function fetchAllProjects(): Promise<ProjectDoc[]> {
  const snapshot = await getDocs(collection(getDb(), COLLECTIONS.projects))
  return sortByOrder(snapshot.docs.map((d) => parseProject(d.id, d.data())))
}

export async function saveProject(
  item: Omit<ProjectDoc, 'id'> & { id?: string },
): Promise<string> {
  return upsertCollectionDoc(COLLECTIONS.projects, item.id, cleanProjectPayload(item))
}

export async function deleteProject(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTIONS.projects, id))
}

export async function fetchSkills(): Promise<SkillCategoryDoc[]> {
  const db = getDb()
  const snapshot = await getDocs(collection(db, COLLECTIONS.skills))
  if (!snapshot.empty) {
    return sortByOrder(snapshot.docs.map((d) => parseSkillCategory(d.id, d.data())))
  }

  // Read-only fallback for legacy `site_config/skills` document.
  const legacySnap = await getDoc(doc(db, COLLECTIONS.siteConfig, 'skills'))
  const legacyCategories = asRecord(legacySnap.data()).categories
  if (!Array.isArray(legacyCategories)) return []

  return sortByOrder(
    legacyCategories.map((entry, idx) => parseSkillCategory(`legacy-${idx}`, entry)),
  )
}

export async function saveSkillCategory(
  item: Omit<SkillCategoryDoc, 'id'> & { id?: string },
): Promise<string> {
  return upsertCollectionDoc(COLLECTIONS.skills, item.id, cleanSkillPayload(item))
}

export async function deleteSkillCategory(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTIONS.skills, id))
}

export async function fetchEducation(): Promise<EducationDoc[]> {
  const snapshot = await getDocs(collection(getDb(), COLLECTIONS.education))
  return sortByOrder(snapshot.docs.map((d) => parseEducation(d.id, d.data())))
}

export async function saveEducation(
  item: Omit<EducationDoc, 'id'> & { id?: string },
): Promise<string> {
  return upsertCollectionDoc(COLLECTIONS.education, item.id, cleanEducationPayload(item))
}

export async function deleteEducation(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTIONS.education, id))
}

export async function submitContactMessage(input: {
  name: string
  email: string
  message: string
}): Promise<string> {
  const name = input.name.trim()
  const email = input.email.trim()
  const message = input.message.trim()

  if (!name || !email || !message) {
    throw new Error('Name, email, and message are required.')
  }

  const created = await addDoc(collection(getDb(), COLLECTIONS.messages), {
    name,
    email,
    message,
    createdAt: serverTimestamp(),
    read: false,
  })
  return created.id
}

export async function fetchMessages(): Promise<MessageDoc[]> {
  const q = query(
    collection(getDb(), COLLECTIONS.messages),
    orderBy('createdAt', 'desc'),
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => parseMessage(d.id, d.data()))
}

export async function markMessageRead(id: string, read: boolean): Promise<void> {
  await updateDoc(doc(getDb(), COLLECTIONS.messages, id), { read })
}

export async function deleteMessage(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTIONS.messages, id))
}

export async function fetchPortfolioSnapshot(
  mode: 'portfolio' | 'resume',
): Promise<PortfolioData> {
  const [profileRes, expRes, projRes, skillsRes, eduRes] = await Promise.allSettled([
    fetchProfile(),
    fetchExperience(),
    mode === 'portfolio' ? fetchPortfolioProjects() : fetchResumeProjects(),
    fetchSkills(),
    fetchEducation(),
  ])

  if (profileRes.status === 'rejected') {
    throw profileRes.reason
  }

  return {
    profile: profileRes.value,
    experience: expRes.status === 'fulfilled' ? expRes.value : [],
    projects: projRes.status === 'fulfilled' ? projRes.value : [],
    skills: skillsRes.status === 'fulfilled' ? skillsRes.value : [],
    education: eduRes.status === 'fulfilled' ? eduRes.value : [],
  }
}
