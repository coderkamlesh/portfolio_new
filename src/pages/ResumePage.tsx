import { Fragment, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePortfolioData } from '@/hooks/usePortfolioData'
import { webLink } from '@/lib/parsers'
import {
  tailorEducation,
  tailorExperience,
  tailorProjects,
  tailorSkills,
} from '@/lib/resumeTailor'
import './resume.css'

function formatDisplayLink(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

export default function ResumePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeRole = (searchParams.get('role') ?? '').trim()
  const { data, loading, error } = usePortfolioData('resume')
  const { profile } = data

  const experience = useMemo(
    () => tailorExperience(data.experience, activeRole),
    [data.experience, activeRole],
  )
  const projects = useMemo(
    () => tailorProjects(data.projects, activeRole),
    [data.projects, activeRole],
  )
  const skills = useMemo(
    () => tailorSkills(data.skills, activeRole),
    [data.skills, activeRole],
  )
  const education = useMemo(() => tailorEducation(data.education), [data.education])

  function handlePrint() {
    if (!profile) {
      window.print()
      return
    }
    const previousTitle = document.title
    const targetName =
      profile.resumeFileName.replace(/\.pdf$/i, '').trim() ||
      `${profile.fullName.replace(/\s+/g, '-')}-Resume`

    document.title = targetName
    const restore = () => {
      document.title = previousTitle
      window.removeEventListener('afterprint', restore)
    }
    window.addEventListener('afterprint', restore)
    window.print()
    // Fallback restore for browsers that block or synchronously return from print().
    setTimeout(restore, 500)
  }

  const contactLinks = profile
    ? ([
        { label: 'LinkedIn', href: webLink(profile.links.linkedin) },
        { label: 'GitHub', href: webLink(profile.links.github) },
        { label: 'Portfolio', href: webLink(profile.links.portfolio) },
        { label: 'LeetCode', href: webLink(profile.links.leetcode ?? '') },
      ].filter((entry) => entry.href) as Array<{ label: string; href: string }>)
    : []

  const contactDetails = profile
    ? [profile.email, profile.phone, profile.location].filter(Boolean)
    : []

  return (
    <div className="resume-page-bg">
      <div className="resume-toolbar print:hidden">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link to="/" className="font-medium text-neutral-800 underline underline-offset-4">
            ← Back to portfolio
          </Link>
          {activeRole && (
            <span className="rounded bg-emerald-950 px-2.5 py-1 text-xs font-medium text-lime-200">
              Tailored: {activeRole}
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="ml-2 underline hover:text-white"
              >
                Reset
              </button>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handlePrint}
          disabled={!profile}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          Print / Save PDF
        </button>
      </div>

      <main className="resume-sheet">
        {profile ? (
          <>
            <header className="resume-header">
              <h1>{profile.fullName}</h1>
              {profile.headline && <p className="resume-headline">{profile.headline}</p>}
              {(contactDetails.length > 0 || contactLinks.length > 0) && (
                <p className="resume-contact">
                  {contactDetails.join(' · ')}
                  {contactDetails.length > 0 && contactLinks.length > 0 ? ' · ' : ''}
                  {contactLinks.map((item, idx) => (
                    <Fragment key={item.label}>
                      {idx > 0 ? ' · ' : ''}
                      <a href={item.href}>{formatDisplayLink(item.href)}</a>
                    </Fragment>
                  ))}
                </p>
              )}
              {profile.summary && <p className="resume-summary">{profile.summary}</p>}
            </header>

            {experience.length > 0 && (
              <section className="resume-section">
                <h2>Experience</h2>
                {experience.map((exp) => {
                  const period = [exp.startDate, exp.endDate].filter(Boolean).join(' – ')
                  return (
                    <article key={exp.id} className="resume-entry">
                      <p className="resume-entry-title">
                        {[exp.role, exp.company].filter(Boolean).join(' — ')}
                      </p>
                      {(exp.location || period) && (
                        <p className="resume-entry-meta">
                          {[exp.location, period].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <ul className="resume-list">
                        {exp.bullets.map((bullet, idx) => (
                          <li key={`${exp.id}-b-${idx}`}>{bullet.text}</li>
                        ))}
                      </ul>
                    </article>
                  )
                })}
              </section>
            )}

            {skills.length > 0 && (
              <section className="resume-section">
                <h2>Skills</h2>
                {skills.map((skill) => (
                  <p key={skill.id} className="resume-skill-row">
                    <strong>{skill.category}: </strong>
                    {skill.items.join(', ')}
                  </p>
                ))}
              </section>
            )}

            {projects.length > 0 && (
              <section className="resume-section">
                <h2>Projects</h2>
                {projects.map((project) => {
                  const repoHref = project.repoUrl ? webLink(project.repoUrl) : ''
                  const liveHref = project.liveUrl ? webLink(project.liveUrl) : ''
                  return (
                    <article key={project.id} className="resume-entry">
                      <p className="resume-entry-title">
                        {project.title}
                        {project.techStack.length > 0
                          ? ` (${project.techStack.join(', ')})`
                          : ''}
                      </p>
                      {(repoHref || liveHref) && (
                        <p className="resume-entry-meta">
                          {repoHref && <a href={repoHref}>{formatDisplayLink(repoHref)}</a>}
                          {repoHref && liveHref ? ' · ' : ''}
                          {liveHref && <a href={liveHref}>{formatDisplayLink(liveHref)}</a>}
                        </p>
                      )}
                      <ul className="resume-list">
                        {project.oneLiner && <li>{project.oneLiner}</li>}
                        {project.myContribution && <li>{project.myContribution}</li>}
                        {project.highlights.map((highlight, idx) => (
                          <li key={`${project.id}-h-${idx}`}>{highlight}</li>
                        ))}
                      </ul>
                    </article>
                  )
                })}
              </section>
            )}

            {education.length > 0 && (
              <section className="resume-section">
                <h2>Education</h2>
                {education.map((edu) => (
                  <p key={edu.id} className="resume-edu-row">
                    {[edu.degree, edu.institution, edu.period].filter(Boolean).join(' · ')}
                  </p>
                ))}
              </section>
            )}
          </>
        ) : (
          <p role="status">
            {error || (loading ? 'Loading resume…' : 'Resume not published yet.')}
          </p>
        )}
      </main>
    </div>
  )
}
