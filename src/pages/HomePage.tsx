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

export default function HomePage() {
  const { data, loading, error } = usePortfolioData('portfolio')
  const { profile, experience, projects, skills, education } = data

  const github = profile ? webLink(profile.links.github) : ''
  const linkedin = profile ? webLink(profile.links.linkedin) : ''

  return (
    <main id="top" className="min-h-svh bg-[#f8f8f2] text-[#172d25] [overflow-wrap:anywhere]">
      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 py-5">
          <span className="flex items-center gap-3 font-semibold">
            <span
              aria-hidden="true"
              className="rounded-md bg-emerald-950 px-2 py-1 font-mono text-lime-200"
            >
              P/
            </span>
            Engineering portfolio
          </span>
          {profile?.location && <span className={PORTFOLIO_STYLES.eyebrow}>{profile.location}</span>}
        </header>

        <section className="py-12 sm:py-20">
          <h1 className="max-w-5xl text-5xl leading-[1.04] font-semibold tracking-[-.055em] sm:text-7xl">
            {profile?.fullName || 'Portfolio'}
          </h1>

          {profile ? (
            <>
              <p className="mt-5 max-w-3xl text-2xl leading-tight font-medium tracking-tight text-emerald-800 sm:text-4xl">
                {profile.headline}
              </p>
              {profile.summary && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700 sm:text-lg">
                  {profile.summary}
                </p>
              )}
              <nav aria-label="Explore portfolio" className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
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
        <ContactSection email={profile?.email ?? ''} linkedinUrl={linkedin} />

        <footer className="flex justify-between gap-4 border-t border-stone-300 py-6 text-sm text-stone-600">
          <span>{profile?.fullName || 'Engineering portfolio'}</span>
          <a href="#top" className="hover:underline">
            Back to top ↑
          </a>
        </footer>
      </div>
    </main>
  )
}
