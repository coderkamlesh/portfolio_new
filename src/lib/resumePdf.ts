import { parseSkillItems, webLink } from '@/lib/parsers'
import type {
  EducationDoc,
  ExperienceDoc,
  ProfileDoc,
  ProjectDoc,
  SkillCategoryDoc,
} from '@/types/portfolio'

export interface ResumeContactDetail {
  key: string
  label: string
  href?: string
}

export interface ResumeLinkItem {
  key: string
  label: string
  href: string
}

export interface ResumePdfInput {
  profile: ProfileDoc
  experience: readonly ExperienceDoc[]
  skills: readonly SkillCategoryDoc[]
  projects: readonly ProjectDoc[]
  education: readonly EducationDoc[]
}

export function formatDisplayLink(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
}

export function formatTelHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '')
  return digits ? `tel:${digits}` : ''
}

/** Strips accidental leading bullet markers (`•`, `-`, `*`, etc.) for uniform list rendering. */
export function stripLeadingBullet(value: string): string {
  return value
    .trim()
    .replace(/^(?:(?:[•●▪◦‣*]+|[-–—](?=\s))\s*)+/, '')
    .trim()
}

/** Normalizes date ranges to consistent spacing around an en-dash: `StartDate – EndDate`. */
export function normalizeDateRange(value: string): string {
  const cleaned = value.trim().replace(/\s+/g, ' ')
  if (!cleaned) return ''
  return cleaned.replace(/\s*[-–—]\s*/g, ' – ')
}

export function formatDateRange(startDate: string, endDate: string): string {
  const start = startDate.trim().replace(/\s+/g, ' ')
  const end = endDate.trim().replace(/\s+/g, ' ')
  if (start && end) return `${start} – ${end}`
  return normalizeDateRange(start || end)
}

export function buildContactDetails(profile: ProfileDoc): ResumeContactDetail[] {
  const email = profile.email.trim()
  return [
    ...(email ? [{ key: 'email', label: email, href: `mailto:${email}` }] : []),
    ...(profile.phone
      ? [
          {
            key: 'phone',
            label: profile.phone,
            href: formatTelHref(profile.phone) || undefined,
          },
        ]
      : []),
    ...(profile.location ? [{ key: 'location', label: profile.location }] : []),
  ]
}

export function buildContactLinks(profile: ProfileDoc): ResumeLinkItem[] {
  const portfolioHref = webLink(profile.links.portfolio)
  const portfolioDisplay = portfolioHref ? formatDisplayLink(portfolioHref) : ''

  return [
    { key: 'linkedin', label: 'LinkedIn', href: webLink(profile.links.linkedin) },
    { key: 'github', label: 'GitHub', href: webLink(profile.links.github) },
    {
      key: 'portfolio',
      label: portfolioDisplay && portfolioDisplay.length <= 32 ? portfolioDisplay : 'Portfolio',
      href: portfolioHref,
    },
    { key: 'leetcode', label: 'LeetCode', href: webLink(profile.links.leetcode ?? '') },
  ].filter((entry) => Boolean(entry.href))
}

/** Normalizes characters outside WinAnsi so built-in PDF Helvetica renders cleanly. */
function sanitizePdfText(value: string): string {
  return value
    .replace(/\u00A0/g, ' ')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/↗/g, '')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/×/g, 'x')
    .replace(/\s+/g, ' ')
    .trim()
}

function buildResumeFileName(profile: ProfileDoc): string {
  const raw =
    profile.resumeFileName.replace(/\.pdf$/i, '').trim() ||
    `${profile.fullName.replace(/\s+/g, '-')}-Resume`
  const safe = raw.replace(/[<>:"/\\|?*]+/g, '-').replace(/-+/g, '-').trim()
  return `${safe || 'Resume'}.pdf`
}

const PAGE_WIDTH = 612 // US Letter (8.5in * 72pt)
const PAGE_HEIGHT = 792 // US Letter (11in * 72pt)
const MARGIN = 45 // 0.625in (balanced 0.6–0.65in ATS margins)
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2

const BODY_SIZE = 10.5
const BODY_LINE = 14.7 // 1.4x line-height
const META_SIZE = 10.25
const META_LINE = 14.2
const ENTRY_TITLE_SIZE = 10.5
const ENTRY_TITLE_LINE = 14.7
const SECTION_HEADING_SIZE = 11

const COLOR_DARK: [number, number, number] = [17, 24, 39]
const COLOR_TEXT: [number, number, number] = [31, 41, 55]
const COLOR_MUTED: [number, number, number] = [75, 85, 99]
const COLOR_SEP: [number, number, number] = [107, 114, 128]

/**
 * Generates and downloads a selectable, ATS-compliant single-column vector PDF
 * directly in the browser without invoking the browser print dialog.
 */
export async function downloadResumePdf(input: ResumePdfInput): Promise<void> {
  const { doc } = await createResumePdf(input)
  doc.save(buildResumeFileName(input.profile))
}

export async function createResumePdf({
  profile,
  experience,
  skills,
  projects,
  education,
}: ResumePdfInput) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
    compress: true,
  })

  doc.setProperties({
    title: profile.resumeFileName.replace(/\.pdf$/i, '').trim() || `${profile.fullName} Resume`,
    author: profile.fullName,
    subject: profile.headline || 'Software Engineering Resume',
  })

  let y = MARGIN

  function ensureSpace(heightNeeded: number) {
    if (y + heightNeeded > PAGE_HEIGHT - MARGIN) {
      doc.addPage('letter', 'portrait')
      y = MARGIN + 10
    }
  }

  function drawWrappedText(
    text: string,
    options: {
      fontSize: number
      fontStyle?: 'normal' | 'bold' | 'italic'
      color?: [number, number, number]
      lineHeight: number
      indent?: number
      gapAfter?: number
    },
  ) {
    const cleaned = sanitizePdfText(text)
    if (!cleaned) return
    const indent = options.indent ?? 0
    doc.setFont('helvetica', options.fontStyle ?? 'normal')
    doc.setFontSize(options.fontSize)
    doc.setTextColor(...(options.color ?? COLOR_DARK))

    const lines = doc.splitTextToSize(cleaned, CONTENT_WIDTH - indent) as string[]
    for (const line of lines) {
      ensureSpace(options.lineHeight)
      doc.text(line, MARGIN + indent, y)
      y += options.lineHeight
    }
    if (options.gapAfter) {
      y += options.gapAfter
    }
  }

  function drawTwoPartRow(
    leftText: string,
    rightText: string,
    options: {
      leftSize: number
      leftStyle: 'normal' | 'bold'
      leftColor: [number, number, number]
      rightSize?: number
      rightColor?: [number, number, number]
      lineHeight: number
      gapAfter?: number
    },
  ) {
    const cleanLeft = sanitizePdfText(leftText)
    const cleanRight = sanitizePdfText(rightText)
    if (!cleanLeft && !cleanRight) return

    const rightSize = options.rightSize ?? META_SIZE
    const rightColor = options.rightColor ?? COLOR_MUTED
    const columnGap = 14

    let rightWidth = 0
    if (cleanRight) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(rightSize)
      rightWidth = doc.getTextWidth(cleanRight)
    }

    const leftMaxWidth = cleanRight
      ? Math.max(CONTENT_WIDTH - rightWidth - columnGap, CONTENT_WIDTH * 0.55)
      : CONTENT_WIDTH

    doc.setFont('helvetica', options.leftStyle)
    doc.setFontSize(options.leftSize)
    const leftLines = cleanLeft
      ? (doc.splitTextToSize(cleanLeft, leftMaxWidth) as string[])
      : ['']

    ensureSpace(leftLines.length * options.lineHeight + (options.gapAfter ?? 0))

    leftLines.forEach((line, idx) => {
      if (line) {
        doc.setFont('helvetica', options.leftStyle)
        doc.setFontSize(options.leftSize)
        doc.setTextColor(...options.leftColor)
        doc.text(line, MARGIN, y)
      }
      if (idx === 0 && cleanRight) {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(rightSize)
        doc.setTextColor(...rightColor)
        doc.text(cleanRight, MARGIN + CONTENT_WIDTH, y, { align: 'right' })
      }
      y += options.lineHeight
    })

    if (options.gapAfter) {
      y += options.gapAfter
    }
  }

  function drawInlineSegments(
    segments: readonly { label: string; href?: string }[],
    options: {
      fontSize?: number
      lineHeight?: number
      color?: [number, number, number]
      underlineLinks?: boolean
      gapAfter?: number
    } = {},
  ) {
    const valid = segments
      .map((seg) => ({ label: sanitizePdfText(seg.label), href: seg.href }))
      .filter((seg) => seg.label.length > 0)
    if (valid.length === 0) return

    const fontSize = options.fontSize ?? META_SIZE
    const lineHeight = options.lineHeight ?? META_LINE
    const color = options.color ?? COLOR_TEXT
    const sepText = ' | '
    const sepPad = 1.5

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(fontSize)

    const sepGlyphWidth = doc.getTextWidth(sepText)
    const sepTotalWidth = sepGlyphWidth + sepPad * 2
    let cursorX = MARGIN
    let lineStarted = false

    ensureSpace(lineHeight)

    for (const seg of valid) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(fontSize)
      const segWidth = doc.getTextWidth(seg.label)
      const needsSep = lineStarted
      const projectedWidth = (needsSep ? sepTotalWidth : 0) + segWidth

      if (lineStarted && cursorX + projectedWidth > MARGIN + CONTENT_WIDTH) {
        y += lineHeight
        ensureSpace(lineHeight)
        cursorX = MARGIN
        lineStarted = false
      } else if (needsSep) {
        doc.setTextColor(...COLOR_SEP)
        doc.text(sepText, cursorX + sepPad, y)
        cursorX += sepTotalWidth
      }

      doc.setTextColor(...color)
      if (seg.href) {
        doc.textWithLink(seg.label, cursorX, y, { url: seg.href })
        if (options.underlineLinks) {
          doc.setDrawColor(...color)
          doc.setLineWidth(0.5)
          doc.line(cursorX, y + 1.5, cursorX + segWidth, y + 1.5)
        }
      } else {
        doc.text(seg.label, cursorX, y)
      }

      cursorX += segWidth
      lineStarted = true
    }

    y += lineHeight + (options.gapAfter ?? 0)
  }

  function drawSectionHeading(title: string) {
    ensureSpace(34)
    y += 9
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(SECTION_HEADING_SIZE)
    doc.setTextColor(...COLOR_DARK)
    doc.text(title.toUpperCase(), MARGIN, y)
    doc.setDrawColor(...COLOR_DARK)
    doc.setLineWidth(0.8)
    doc.line(MARGIN, y + 3.5, MARGIN + CONTENT_WIDTH, y + 3.5)
    y += 17
  }

  function drawBullet(text: string) {
    const cleaned = sanitizePdfText(stripLeadingBullet(text))
    if (!cleaned) return
    const bulletIndent = 14
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(BODY_SIZE)
    doc.setTextColor(...COLOR_DARK)

    const lines = doc.splitTextToSize(cleaned, CONTENT_WIDTH - bulletIndent) as string[]
    lines.forEach((line, idx) => {
      ensureSpace(BODY_LINE)
      if (idx === 0) {
        doc.text('•', MARGIN + 4, y)
      }
      doc.text(line, MARGIN + bulletIndent, y)
      y += BODY_LINE
    })
    y += 2.2
  }

  function drawLabeledRow(label: string, body: string) {
    const cleanLabel = sanitizePdfText(label)
    const cleanBody = sanitizePdfText(body)
    if (!cleanLabel || !cleanBody) return

    const prefix = `${cleanLabel}: `
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(BODY_SIZE)
    doc.setTextColor(...COLOR_DARK)
    const prefixWidth = doc.getTextWidth(prefix)

    ensureSpace(BODY_LINE)
    doc.text(prefix, MARGIN, y)

    doc.setFont('helvetica', 'normal')
    const words = cleanBody.split(' ')
    let cursorX = MARGIN + prefixWidth

    for (let i = 0; i < words.length; i += 1) {
      const word = words[i]
      const leadingSpace = cursorX === MARGIN || i === 0 ? '' : ' '
      const token = `${leadingSpace}${word}`
      const tokenWidth = doc.getTextWidth(token)

      if (cursorX > MARGIN && cursorX + tokenWidth > MARGIN + CONTENT_WIDTH) {
        y += BODY_LINE
        ensureSpace(BODY_LINE)
        cursorX = MARGIN
        doc.text(word, cursorX, y)
        cursorX += doc.getTextWidth(word)
      } else {
        doc.text(token, cursorX, y)
        cursorX += tokenWidth
      }
    }
    y += BODY_LINE + 2.5
  }

  // 1. Contact Header (Name, Headline, Contact Info, Clickable Links)
  y += 14
  drawWrappedText(profile.fullName, {
    fontSize: 18.5,
    fontStyle: 'bold',
    color: COLOR_DARK,
    lineHeight: 21,
    gapAfter: 2,
  })

  if (profile.headline) {
    drawWrappedText(profile.headline, {
      fontSize: 10.75,
      fontStyle: 'normal',
      color: COLOR_MUTED,
      lineHeight: 14.5,
      gapAfter: 2.5,
    })
  }

  const contactDetails = buildContactDetails(profile)
  if (contactDetails.length > 0) {
    drawInlineSegments(contactDetails, {
      color: COLOR_TEXT,
      underlineLinks: false,
      gapAfter: 1.5,
    })
  }

  const contactLinks = buildContactLinks(profile)
  if (contactLinks.length > 0) {
    drawInlineSegments(contactLinks, {
      color: COLOR_TEXT,
      underlineLinks: true,
      gapAfter: 3,
    })
  }

  // 2. Role Summary
  if (profile.summary) {
    y += 3
    drawWrappedText(profile.summary, {
      fontSize: BODY_SIZE,
      color: COLOR_TEXT,
      lineHeight: BODY_LINE,
      gapAfter: 3,
    })
  }

  // 3. Skills
  if (skills.length > 0) {
    drawSectionHeading('Skills')
    for (const skill of skills) {
      const items = parseSkillItems(skill.items)
      if (items.length > 0) {
        drawLabeledRow(skill.category, items.join(', '))
      }
    }
  }

  // 4. Experience (strict 2-row header: Role | Dates, Company | Location)
  if (experience.length > 0) {
    drawSectionHeading('Experience')
    experience.forEach((exp, idx) => {
      ensureSpace(44)
      const period = formatDateRange(exp.startDate, exp.endDate)

      drawTwoPartRow(exp.role, period, {
        leftSize: ENTRY_TITLE_SIZE,
        leftStyle: 'bold',
        leftColor: COLOR_DARK,
        lineHeight: ENTRY_TITLE_LINE,
      })

      if (exp.company || exp.location) {
        drawTwoPartRow(exp.company, exp.location, {
          leftSize: META_SIZE,
          leftStyle: 'normal',
          leftColor: COLOR_MUTED,
          lineHeight: META_LINE,
          gapAfter: 3,
        })
      }

      for (const bullet of exp.bullets) {
        drawBullet(bullet.text)
      }

      if (idx < experience.length - 1) {
        y += 6
      }
    })
  }

  // Optional Projects (rendered only when projects are marked showOnResume)
  if (projects.length > 0) {
    drawSectionHeading('Projects')
    projects.forEach((project, idx) => {
      ensureSpace(40)
      const title =
        project.techStack.length > 0
          ? `${project.title} (${project.techStack.join(', ')})`
          : project.title

      drawWrappedText(title, {
        fontSize: ENTRY_TITLE_SIZE,
        fontStyle: 'bold',
        color: COLOR_DARK,
        lineHeight: ENTRY_TITLE_LINE,
      })

      const repoHref = project.repoUrl ? webLink(project.repoUrl) : ''
      const liveHref = project.liveUrl ? webLink(project.liveUrl) : ''
      const projectLinks = [
        ...(repoHref ? [{ label: 'GitHub', href: repoHref }] : []),
        ...(liveHref ? [{ label: 'Live Demo', href: liveHref }] : []),
      ]
      if (projectLinks.length > 0) {
        drawInlineSegments(projectLinks, {
          color: COLOR_MUTED,
          underlineLinks: true,
          gapAfter: 3,
        })
      }

      if (project.oneLiner) drawBullet(project.oneLiner)
      if (project.myContribution) drawBullet(project.myContribution)
      for (const highlight of project.highlights) {
        drawBullet(highlight)
      }

      if (idx < projects.length - 1) {
        y += 6
      }
    })
  }

  // 5. Education (compact 2-line block + optional 1-line note at bottom)
  if (education.length > 0) {
    drawSectionHeading('Education')
    education.forEach((edu, idx) => {
      ensureSpace(edu.note ? 44 : 30)
      drawTwoPartRow(edu.degree, normalizeDateRange(edu.period), {
        leftSize: ENTRY_TITLE_SIZE,
        leftStyle: 'bold',
        leftColor: COLOR_DARK,
        lineHeight: ENTRY_TITLE_LINE,
      })
      if (edu.institution) {
        drawWrappedText(edu.institution, {
          fontSize: META_SIZE,
          color: COLOR_MUTED,
          lineHeight: META_LINE,
        })
      }
      if (edu.note) {
        drawWrappedText(edu.note, {
          fontSize: 10,
          fontStyle: 'italic',
          color: COLOR_MUTED,
          lineHeight: 13.8,
        })
      }
      if (idx < education.length - 1) {
        y += 4
      }
    })
  }

  return { doc, pageCount: doc.getNumberOfPages(), finalY: y }
}
