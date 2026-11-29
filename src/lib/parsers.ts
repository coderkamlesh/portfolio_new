import type {
  EducationDoc,
  ExperienceBullet,
  ExperienceDoc,
  MessageDoc,
  ProfileDoc,
  ProjectDoc,
  SkillCategoryDoc,
} from '@/types/portfolio'

type UnknownRecord = Record<string, unknown>

export const EMPTY_PROFILE: ProfileDoc = {
  fullName: '',
  headline: '',
  summary: '',
  aboutParagraphs: [],
  location: '',
  email: '',
  phone: '',
  links: {
    github: '',
    linkedin: '',
    portfolio: '',
    leetcode: '',
  },
  resumeFileName: '',
}

export function asRecord(value: unknown): UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : {}
}

export function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(asText).filter(Boolean) : []
}

export function asOrder(value: unknown, fallback = Number.MAX_SAFE_INTEGER): number {
  const num = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(num) ? num : fallback
}

export function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

const CSV_OUTSIDE_PARENS = /,(?![^(]*\))/

export function splitCsv(value: string, lowercase = false): string[] {
  return value
    .split(CSV_OUTSIDE_PARENS)
    .map((item) => (lowercase ? item.trim().toLowerCase() : item.trim()))
    .filter(Boolean)
}

/**
 * Parses skill items without splitting commas inside parentheses (e.g. "AWS (EC2, ECR, Lambda)").
 * Accepts either a raw comma-separated string or an array (including previously split entries).
 */
export function parseSkillItems(value: string | readonly string[]): string[] {
  const joined = Array.isArray(value)
    ? value.map(asText).filter(Boolean).join(', ')
    : asText(value)
  if (!joined) return []
  return splitCsv(joined)
}

export function splitLines(value: string): string[] {
  return value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
}

/** Validates HTTP/HTTPS URLs and rejects unsafe schemes such as javascript:. */
export function webLink(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  try {
    const url = new URL(trimmed)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

export function parseProfile(raw: unknown): ProfileDoc {
  const data = asRecord(raw)
  const links = asRecord(data.links)
  const leetcode = asText(links.leetcode)

  return {
    fullName: asText(data.fullName),
    headline: asText(data.headline),
    summary: asText(data.summary),
    aboutParagraphs: asStringArray(data.aboutParagraphs).slice(0, 3),
    location: asText(data.location),
    email: asText(data.email),
    phone: asText(data.phone),
    resumeFileName: asText(data.resumeFileName),
    links: {
      github: asText(links.github),
      linkedin: asText(links.linkedin),
      portfolio: asText(links.portfolio),
      ...(leetcode ? { leetcode } : {}),
    },
  }
}

function parseBullet(raw: unknown): ExperienceBullet | null {
  const record = asRecord(raw)
  const text = asText(record.text)
  if (!text) return null
  return {
    text,
    roleTags: asStringArray(record.roleTags).map((tag) => tag.toLowerCase()),
    showOnResume: asBoolean(record.showOnResume, true),
  }
}

export function parseExperience(id: string, raw: unknown): ExperienceDoc {
  const data = asRecord(raw)
  const rawBullets = Array.isArray(data.bullets) ? data.bullets : []
  return {
    id,
    role: asText(data.role),
    company: asText(data.company),
    location: asText(data.location),
    startDate: asText(data.startDate),
    endDate: asText(data.endDate),
    order: asOrder(data.order),
    bullets: rawBullets.map(parseBullet).filter((b): b is ExperienceBullet => b !== null),
  }
}

export function parseProject(id: string, raw: unknown): ProjectDoc {
  const data = asRecord(raw)
  const repoUrl = asText(data.repoUrl)
  const liveUrl = asText(data.liveUrl)
  const demoCredentials = asText(data.demoCredentials)

  return {
    id,
    title: asText(data.title),
    oneLiner: asText(data.oneLiner),
    myContribution: asText(data.myContribution),
    highlights: asStringArray(data.highlights),
    techStack: asStringArray(data.techStack),
    ...(repoUrl ? { repoUrl } : {}),
    ...(liveUrl ? { liveUrl } : {}),
    ...(demoCredentials ? { demoCredentials } : {}),
    roleTags: asStringArray(data.roleTags).map((tag) => tag.toLowerCase()),
    showOnPortfolio: asBoolean(data.showOnPortfolio, false),
    showOnResume: asBoolean(data.showOnResume, false),
    order: asOrder(data.order),
  }
}

export function parseSkillCategory(id: string, raw: unknown): SkillCategoryDoc {
  const data = asRecord(raw)
  const rolePriority = asStringArray(data.rolePriority).map((tag) => tag.toLowerCase())
  const rawItems = Array.isArray(data.items)
    ? asStringArray(data.items)
    : asText(data.items)
  return {
    id,
    category: asText(data.category),
    items: parseSkillItems(rawItems),
    ...(rolePriority.length > 0 ? { rolePriority } : {}),
    order: asOrder(data.order),
  }
}

export function parseEducation(id: string, raw: unknown): EducationDoc {
  const data = asRecord(raw)
  const note = asText(data.note) || asText(data.notes) || asText(data.details)
  return {
    id,
    degree: asText(data.degree),
    institution: asText(data.institution),
    period: asText(data.period),
    ...(note ? { note } : {}),
    order: asOrder(data.order),
  }
}

export function parseMessage(id: string, raw: unknown): MessageDoc {
  const data = asRecord(raw)
  return {
    id,
    name: asText(data.name),
    email: asText(data.email),
    message: asText(data.message),
    createdAt: data.createdAt ?? null,
    read: asBoolean(data.read, false),
  }
}
