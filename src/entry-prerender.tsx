import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { AppRoutes } from './App'
import { parseSkillItems, webLink } from './lib/parsers'
import { fetchPortfolioSnapshot } from './services/portfolioService'
import type { PortfolioData, ProfileDoc } from './types/portfolio'

type PublishedPortfolio = PortfolioData & { profile: ProfileDoc }

export async function loadPublishedPortfolio(): Promise<PublishedPortfolio> {
  const data = await fetchPortfolioSnapshot('portfolio', { requireAll: true })
  if (!data.profile?.fullName) {
    throw new Error('Publish a profile with a full name before pre-rendering the portfolio.')
  }

  return {
    ...data,
    profile: { ...data.profile, phone: '', resumeFileName: '' },
    experience: data.experience.filter((item) => item.role),
    projects: data.projects.filter((item) => item.showOnPortfolio && item.title).slice(0, 5),
    education: data.education.filter((item) => item.degree),
  }
}

export function renderPortfolio(data: PublishedPortfolio) {
  return renderToString(
    <StrictMode>
      <StaticRouter location="/">
        <AppRoutes initialPortfolio={data} />
      </StaticRouter>
    </StrictMode>,
  )
}

export function formatPortfolioText(data: PublishedPortfolio, siteUrl: URL): string {
  const { profile, experience, projects, skills, education } = data
  const lines = [
    profile.fullName,
    profile.headline,
    profile.location,
    profile.summary,
    `Portfolio: ${siteUrl.href}`,
    `Resume: ${new URL('/resume', siteUrl).href}`,
  ].filter(Boolean)

  for (const [label, value] of Object.entries({
    GitHub: profile.links.github,
    LinkedIn: profile.links.linkedin,
  })) {
    const url = webLink(value)
    if (url) lines.push(`${label}: ${url}`)
  }

  if (experience.length) {
    lines.push('', 'Experience')
    for (const item of experience) {
      lines.push([item.role, item.company, item.location, item.startDate, item.endDate].filter(Boolean).join(' | '))
      for (const bullet of item.bullets) lines.push(`- ${bullet.text}`)
    }
  }

  if (projects.length) {
    lines.push('', 'Selected Projects')
    for (const project of projects) {
      lines.push('', project.title)
      if (project.oneLiner) lines.push(project.oneLiner)
      if (project.myContribution) lines.push(`Ownership: ${project.myContribution}`)
      for (const highlight of project.highlights) lines.push(`- ${highlight}`)
      if (project.techStack.length) lines.push(`Tech stack: ${project.techStack.join(', ')}`)
      const source = webLink(project.repoUrl ?? '')
      const demo = webLink(project.liveUrl ?? '')
      if (source) lines.push(`Source: ${source}`)
      if (demo) lines.push(`Live demo: ${demo}`)
    }
  }

  const skillLines = skills.flatMap(({ category, items }) => {
    const parsed = parseSkillItems(items)
    return category && parsed.length ? [`${category}: ${parsed.join(' · ')}`] : []
  })
  if (skillLines.length) lines.push('', 'Skills', ...skillLines)

  const about = profile.aboutParagraphs.filter(Boolean).slice(0, 3)
  if (about.length) lines.push('', 'About', ...about)
  if (education.length) {
    lines.push('', 'Education')
    for (const item of education) {
      lines.push([item.degree, item.institution, item.period].filter(Boolean).join(' | '))
    }
  }

  return `${lines.join('\n')}\n`
}
