import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { usePortfolioData } from '@/hooks/usePortfolioData'
import { parseSkillItems, webLink } from '@/lib/parsers'
import {
  buildContactDetails,
  buildContactLinks,
  downloadResumePdf,
  formatDateRange,
  normalizeDateRange,
  stripLeadingBullet,
} from '@/lib/resumePdf'
import {
  tailorEducation,
  tailorExperience,
  tailorProjects,
  tailorSkills,
} from '@/lib/resumeTailor'
import './resume.css'

export default function ResumePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeRole = (searchParams.get('role') ?? '').trim()
  const { data, loading, error } = usePortfolioData('resume')
  const { profile } = data
  const [downloading, setDownloading] = useState(false)
  const [pdfError, setPdfError] = useState('')

  useEffect(() => {
    if (!profile?.fullName) return
    const prevTitle = document.title
    document.title = `${profile.fullName} — Resume`
    return () => {
      document.title = prevTitle
    }
  }, [profile?.fullName])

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

  async function handleDownloadPdf() {
    if (!profile || downloading) return
    setDownloading(true)
    setPdfError('')
    try {
      await downloadResumePdf({
        profile,
        experience,
        skills,
        projects,
        education,
      })
    } catch {
      setPdfError('Could not generate PDF. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  const contactDetails = profile ? buildContactDetails(profile) : []
  const contactLinks = profile ? buildContactLinks(profile) : []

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
        <div className="flex flex-wrap items-center gap-3">
          {pdfError && (
            <span role="alert" className="text-xs font-medium text-rose-700">
              {pdfError}
            </span>
          )}
          <button
            type="button"
            onClick={() => void handleDownloadPdf()}
            disabled={!profile || downloading}
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            {downloading ? 'Generating PDF…' : 'Download PDF'}
          </button>
        </div>
      </div>

      <main className="resume-sheet">
        {profile ? (
          <>
            <header className="resume-header">
              <h1>{profile.fullName}</h1>
              {profile.headline && <p className="resume-headline">{profile.headline}</p>}
              {contactDetails.length > 0 && (
                <p className="resume-contact">
                  {contactDetails.map((item, idx) => (
                    <Fragment key={item.key}>
                      {idx > 0 && <span className="resume-sep"> | </span>}
                      {item.href ? <a href={item.href}>{item.label}</a> : item.label}
                    </Fragment>
                  ))}
                </p>
              )}
              {contactLinks.length > 0 && (
                <p className="resume-links">
                  {contactLinks.map((item, idx) => (
                    <Fragment key={item.key}>
                      {idx > 0 && <span className="resume-sep"> | </span>}
                      <a href={item.href} target="_blank" rel="noreferrer">
                        {item.label}
                      </a>
                    </Fragment>
                  ))}
                </p>
              )}
              {profile.summary && <p className="resume-summary">{profile.summary}</p>}
            </header>

            {skills.length > 0 && (
              <section className="resume-section">
                <h2>Skills</h2>
                {skills.map((skill) => {
                  const parsed = parseSkillItems(skill.items)
                  if (parsed.length === 0) return null
                  return (
                    <p key={skill.id} className="resume-skill-row">
                      <strong>{skill.category}: </strong>
                      {parsed.join(', ')}
                    </p>
                  )
                })}
              </section>
            )}

            {experience.length > 0 && (
              <section className="resume-section">
                <h2>Experience</h2>
                {experience.map((exp) => {
                  const period = formatDateRange(exp.startDate, exp.endDate)
                  const cleanBullets = exp.bullets
                    .map((bullet) => stripLeadingBullet(bullet.text))
                    .filter(Boolean)

                  return (
                    <article key={exp.id} className="resume-entry">
                      <div className="resume-entry-row">
                        <span className="resume-entry-title">{exp.role}</span>
                        {period && <span className="resume-entry-right">{period}</span>}
                      </div>
                      {(exp.company || exp.location) && (
                        <div className="resume-entry-row resume-entry-subrow">
                          <span className="resume-entry-company">{exp.company}</span>
                          {exp.location && <span className="resume-entry-right">{exp.location}</span>}
                        </div>
                      )}
                      {cleanBullets.length > 0 && (
                        <ul className="resume-list">
                          {cleanBullets.map((text, idx) => (
                            <li key={`${exp.id}-b-${idx}`}>{text}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  )
                })}
              </section>
            )}

            {projects.length > 0 && (
              <section className="resume-section">
                <h2>Projects</h2>
                {projects.map((project) => {
                  const repoHref = project.repoUrl ? webLink(project.repoUrl) : ''
                  const liveHref = project.liveUrl ? webLink(project.liveUrl) : ''
                  const projectBullets = [
                    project.oneLiner,
                    project.myContribution,
                    ...project.highlights,
                  ]
                    .map((text) => stripLeadingBullet(text))
                    .filter(Boolean)

                  return (
                    <article key={project.id} className="resume-entry">
                      <p className="resume-entry-title">
                        {project.title}
                        {project.techStack.length > 0
                          ? ` (${project.techStack.join(', ')})`
                          : ''}
                      </p>
                      {(repoHref || liveHref) && (
                        <p className="resume-entry-meta resume-entry-links">
                          {repoHref && (
                            <a href={repoHref} target="_blank" rel="noreferrer">
                              GitHub
                            </a>
                          )}
                          {repoHref && liveHref ? ' | ' : ''}
                          {liveHref && (
                            <a href={liveHref} target="_blank" rel="noreferrer">
                              Live Demo
                            </a>
                          )}
                        </p>
                      )}
                      {projectBullets.length > 0 && (
                        <ul className="resume-list">
                          {projectBullets.map((text, idx) => (
                            <li key={`${project.id}-b-${idx}`}>{text}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  )
                })}
              </section>
            )}

            {education.length > 0 && (
              <section className="resume-section">
                <h2>Education</h2>
                {education.map((edu) => {
                  const period = normalizeDateRange(edu.period)
                  return (
                    <div key={edu.id} className="resume-edu-entry">
                      <div className="resume-entry-row">
                        <span className="resume-entry-title">{edu.degree}</span>
                        {period && <span className="resume-entry-right">{period}</span>}
                      </div>
                      {edu.institution && <p className="resume-edu-institution">{edu.institution}</p>}
                      {edu.note && <p className="resume-edu-note">{edu.note}</p>}
                    </div>
                  )
                })}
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
