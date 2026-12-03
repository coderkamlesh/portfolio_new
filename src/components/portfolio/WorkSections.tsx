import { parseSkillItems, webLink } from '@/lib/parsers'
import type {
  EducationDoc,
  ExperienceDoc,
  ProjectDoc,
  SkillCategoryDoc,
} from '@/types/portfolio'
import { PORTFOLIO_STYLES } from './portfolioStyles'
import { SectionFrame } from './SectionFrame'

export function ExperienceSection({ items }: { items: readonly ExperienceDoc[] }) {
  const visible = items.filter((item) => item.role)
  if (visible.length === 0) return null

  return (
    <SectionFrame id="experience" title="Experience">
      {visible.map((item) => {
        const period = [item.startDate, item.endDate].filter(Boolean).join(' – ')
        const meta = [item.company, item.location, period].filter(Boolean).join(' · ')
        return (
          <article key={item.id}>
            <h3 className="text-xl font-semibold">{item.role}</h3>
            {meta && <p className="mt-1 text-stone-700">{meta}</p>}
            {item.bullets.length > 0 && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-stone-700">
                {item.bullets.map((bullet, index) => (
                  <li key={`${item.id}-${index}`}>{bullet.text}</li>
                ))}
              </ul>
            )}
          </article>
        )
      })}
    </SectionFrame>
  )
}

export function ProjectsSection({ items }: { items: readonly ProjectDoc[] }) {
  const visible = items
    .filter((item) => item.showOnPortfolio && item.title)
    .slice(0, 5)
  if (visible.length === 0) return null

  return (
    <SectionFrame id="projects" title="Selected Projects">
      {visible.map((project) => {
        const repoHref = project.repoUrl ? webLink(project.repoUrl) : ''
        const liveHref = project.liveUrl ? webLink(project.liveUrl) : ''

        return (
          <article
            key={project.id}
            className="rounded-xl border border-stone-300 bg-white p-5 sm:p-7"
          >
            <h3 className="text-2xl font-semibold tracking-tight">{project.title}</h3>
            {project.oneLiner && <p className="mt-2 text-stone-800">{project.oneLiner}</p>}
            {project.myContribution && (
              <p className="mt-3 text-stone-700">
                <span className="font-medium text-stone-900">Ownership: </span>
                {project.myContribution}
              </p>
            )}
            {project.highlights.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-stone-700">
                {project.highlights.map((highlight, index) => (
                  <li key={`${project.id}-hl-${index}`}>{highlight}</li>
                ))}
              </ul>
            )}
            {project.techStack.length > 0 && (
              <p className="my-3 font-mono text-xs text-emerald-800">
                {project.techStack.join(' / ')}
              </p>
            )}
            {repoHref || liveHref ? (
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                {repoHref && (
                  <a
                    className={PORTFOLIO_STYLES.link}
                    href={repoHref}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Source code ↗
                  </a>
                )}
                {liveHref && (
                  <a
                    className={PORTFOLIO_STYLES.link}
                    href={liveHref}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Live demo ↗
                  </a>
                )}
                {project.demoCredentials && (
                  <span className="font-mono text-xs text-stone-600">
                    Demo: {project.demoCredentials}
                  </span>
                )}
              </div>
            ) : (
              <p className="mt-3 font-mono text-xs text-stone-500">
                Production system · Private codebase
              </p>
            )}
          </article>
        )
      })}
    </SectionFrame>
  )
}

export function SkillsSection({ items }: { items: readonly SkillCategoryDoc[] }) {
  const visible = items
    .map((item) => ({ ...item, parsedItems: parseSkillItems(item.items) }))
    .filter((item) => item.category && item.parsedItems.length > 0)
  if (visible.length === 0) return null

  return (
    <SectionFrame id="skills" title="Skills">
      <div className="space-y-4">
        {visible.map((skill) => (
          <div key={skill.id}>
            <h3 className={PORTFOLIO_STYLES.eyebrow}>{skill.category}</h3>
            <p className="mt-1 text-stone-800">{skill.parsedItems.join(' · ')}</p>
          </div>
        ))}
      </div>
    </SectionFrame>
  )
}

export function AboutEducationSection({
  aboutParagraphs,
  education,
}: {
  aboutParagraphs: readonly string[]
  education: readonly EducationDoc[]
}) {
  const validParagraphs = aboutParagraphs.filter(Boolean).slice(0, 3)
  const validEducation = education.filter((item) => item.degree)
  if (validParagraphs.length === 0 && validEducation.length === 0) return null

  return (
    <SectionFrame
      id="about"
      title={validEducation.length > 0 ? 'About & Education' : 'About'}
    >
      {validParagraphs.map((paragraph, index) => (
        <p key={`about-${index}`} className="max-w-prose text-lg leading-relaxed text-stone-800">
          {paragraph}
        </p>
      ))}
      {validEducation.length > 0 && (
        <div className="space-y-2 border-t border-stone-200 pt-4">
          {validEducation.map((edu) => (
            <p key={edu.id} className="text-sm font-medium text-stone-800">
              {[edu.degree, edu.institution, edu.period].filter(Boolean).join(' · ')}
            </p>
          ))}
        </div>
      )}
    </SectionFrame>
  )
}
