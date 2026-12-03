import { useEffect } from 'react'
import { Link } from 'react-router'
import { ContactSection } from '@/components/portfolio/ContactSection'
import { PORTFOLIO_STYLES } from '@/components/portfolio/portfolioStyles'
import {
  AboutEducationSection,
  ExperienceSection,
  ProjectsSection,
  SkillsSection,
} from '@/components/portfolio/WorkSections'
import { usePortfolioData } from '@/hooks/usePortfolioData'
import { webLink } from '@/lib/parsers'
import type { PortfolioData } from '@/types/portfolio'

function getInitials(fullName?: string): string {
  const parts = (fullName ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'KK'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export default function HomePage({ initialData }: { initialData?: PortfolioData }) {
  const { data, loading, error } = usePortfolioData('portfolio', initialData)
  const { profile, experience, projects, skills, education } = data

  const initials = getInitials(profile?.fullName)
  const github = profile ? webLink(profile.links.github) : ''
  const linkedin = profile ? webLink(profile.links.linkedin) : ''

  useEffect(() => {
    if (!profile?.fullName) return
    const prevTitle = document.title
    document.title = profile.headline
      ? `${profile.fullName} — ${profile.headline}`
      : profile.fullName

    const metaDesc = document.querySelector('meta[name="description"]')
    const prevDesc = metaDesc?.getAttribute('content') ?? null
    if (metaDesc && profile.summary) {
      metaDesc.setAttribute('content', profile.summary)
    }

    return () => {
      document.title = prevTitle
      if (metaDesc && prevDesc !== null) {
        metaDesc.setAttribute('content', prevDesc)
      }
    }
  }, [profile])

  return (
    <main id="top" className="min-h-svh bg-[#f8f8f2] text-[#172d25] [overflow-wrap:anywhere]">
      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        <header className="flex flex-col items-start gap-x-4 gap-y-2 border-b border-stone-300 py-5 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <span className="flex min-w-0 items-center gap-3 font-semibold">
            <span
              aria-hidden="true"
              className="shrink-0 rounded-md bg-emerald-950 px-2 py-1 font-mono text-lime-200"
            >
              {initials}
            </span>
            kamleshkumar.me
          </span>
          {profile?.location && <span className={PORTFOLIO_STYLES.eyebrow}>{profile.location}</span>}
        </header>

        <section className="py-12 sm:py-20">
          <h1 className="max-w-5xl text-5xl leading-[1.04] font-semibold tracking-[-.055em] sm:text-7xl">
            {profile?.fullName || 'Portfolio'}
          </h1>

          {profile ? (
            <>
              <p className="mt-5 text-[clamp(1.375rem,2.75vw,2rem)] leading-tight font-medium tracking-tight text-emerald-800">
                {profile.headline}
              </p>
              {profile.summary && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700 sm:text-lg">
                  {profile.summary}
                </p>
              )}
              <nav
                aria-label="Explore portfolio"
                className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm *:whitespace-nowrap md:gap-x-5"
              >
                <Link
                  to="/resume"
                  className="rounded-md bg-emerald-950 px-4 py-3 font-semibold text-white hover:bg-emerald-800"
                >
                  Resume PDF ↗
                </Link>
                {experience.length > 0 && (
                  <a className={PORTFOLIO_STYLES.link} href="#experience">
                    Experience
                  </a>
                )}
                {projects.length > 0 && (
                  <a className={PORTFOLIO_STYLES.link} href="#projects">
                    Projects
                  </a>
                )}
                {github && (
                  <a
                    className={PORTFOLIO_STYLES.link}
                    href={github}
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub ↗
                  </a>
                )}
                {linkedin && (
                  <a
                    className={PORTFOLIO_STYLES.link}
                    href={linkedin}
                    target="_blank"
                    rel="noreferrer"
                  >
                    LinkedIn ↗
                  </a>
                )}
                <a className={PORTFOLIO_STYLES.link} href="#contact">
                  Contact
                </a>
              </nav>
            </>
          ) : (
            <p role="status" className="mt-4 text-stone-700">
              {error || (loading ? 'Loading portfolio…' : 'Profile not published yet.')}
            </p>
          )}
        </section>

        <ExperienceSection items={experience} />
        <ProjectsSection items={projects} />
        <SkillsSection items={skills} />
        <AboutEducationSection
          aboutParagraphs={profile?.aboutParagraphs ?? []}
          education={education}
        />
        <ContactSection email={profile?.email ?? ''} linkedinUrl={linkedin} githubUrl={github} />

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-300 py-6 text-sm text-stone-600">
          <span>{profile?.fullName || 'Engineering portfolio'}</span>
          <a href="#top" className="hover:underline">
            Back to top ↑
          </a>
        </footer>
      </div>
    </main>
  )
}
