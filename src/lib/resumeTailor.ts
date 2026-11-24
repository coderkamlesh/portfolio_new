import type {
  EducationDoc,
  ExperienceDoc,
  ProjectDoc,
  SkillCategoryDoc,
} from '@/types/portfolio'

function normalizeRole(role: string): string {
  return role.trim().toLowerCase()
}

function hasRoleMatch(tags: readonly string[] | undefined, role: string): boolean {
  if (!role || !tags?.length) return false
  return tags.some((tag) => tag.trim().toLowerCase() === role)
}

function prioritizeByRole<T extends { order: number }>(
  items: readonly T[],
  role: string,
  getTags: (item: T) => readonly string[] | undefined,
): T[] {
  const normalized = normalizeRole(role)
  return [...items].sort((a, b) => {
    if (normalized) {
      const aMatch = hasRoleMatch(getTags(a), normalized) ? 0 : 1
      const bMatch = hasRoleMatch(getTags(b), normalized) ? 0 : 1
      if (aMatch !== bMatch) return aMatch - bMatch
    }
    return a.order - b.order
  })
}

/**
 * Filters experience bullets for resume visibility and bubbles role-matched bullets
 * to the top of each role without mutating the source documents.
 */
export function tailorExperience(items: readonly ExperienceDoc[], role: string): ExperienceDoc[] {
  const normalized = normalizeRole(role)
  return [...items]
    .sort((a, b) => a.order - b.order)
    .map((exp) => {
      const resumeBullets = exp.bullets.filter((bullet) => bullet.showOnResume)
      if (!normalized) {
        return { ...exp, bullets: resumeBullets }
      }
      const prioritized = [...resumeBullets].sort((a, b) => {
        const aMatch = hasRoleMatch(a.roleTags, normalized) ? 0 : 1
        const bMatch = hasRoleMatch(b.roleTags, normalized) ? 0 : 1
        return aMatch - bMatch
      })
      return { ...exp, bullets: prioritized }
    })
    .filter((exp) => exp.role && exp.bullets.length > 0)
}

/** Filters resume-eligible projects and bubbles role-matched projects to the top. */
export function tailorProjects(items: readonly ProjectDoc[], role: string): ProjectDoc[] {
  const visible = items.filter((project) => project.showOnResume && project.title)
  return prioritizeByRole(visible, role, (project) => project.roleTags)
}

/** Bubbles skill categories whose `rolePriority` matches the requested role. */
export function tailorSkills(items: readonly SkillCategoryDoc[], role: string): SkillCategoryDoc[] {
  const visible = items.filter((skill) => skill.category && skill.items.length > 0)
  return prioritizeByRole(visible, role, (skill) => skill.rolePriority)
}

/** Sorts education entries by configured display order. */
export function tailorEducation(items: readonly EducationDoc[]): EducationDoc[] {
  return [...items].filter((edu) => edu.degree).sort((a, b) => a.order - b.order)
}
