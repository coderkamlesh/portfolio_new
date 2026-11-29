export interface ProfileLinks {
  github: string
  linkedin: string
  portfolio: string
  leetcode?: string
}

// Collection: site_config | Document ID: "profile"
export interface ProfileDoc {
  fullName: string
  headline: string
  summary: string
  aboutParagraphs: string[]
  location: string
  email: string
  phone: string
  links: ProfileLinks
  resumeFileName: string
}

// Collection: skills | Document ID: {skillCatId}
export interface SkillCategoryDoc {
  id: string
  category: string
  items: string[]
  rolePriority?: string[]
  order: number
}

// Collection: experience | Document ID: {expId}
export interface ExperienceBullet {
  text: string
  roleTags: string[]
  showOnResume: boolean
}

export interface ExperienceDoc {
  id: string
  role: string
  company: string
  location: string
  startDate: string
  endDate: string
  order: number
  bullets: ExperienceBullet[]
}

// Collection: projects | Document ID: {projectId}
export interface ProjectDoc {
  id: string
  title: string
  oneLiner: string
  myContribution: string
  highlights: string[]
  techStack: string[]
  repoUrl?: string
  liveUrl?: string
  demoCredentials?: string
  roleTags: string[]
  showOnPortfolio: boolean
  showOnResume: boolean
  order: number
}

// Collection: education | Document ID: {eduId}
export interface EducationDoc {
  id: string
  degree: string
  institution: string
  period: string
  note?: string
  order: number
}

// Collection: messages | Document ID: auto-generated
export interface MessageDoc {
  id?: string
  name: string
  email: string
  message: string
  createdAt: unknown
  read?: boolean
}

export interface PortfolioData {
  profile: ProfileDoc | null
  experience: ExperienceDoc[]
  projects: ProjectDoc[]
  skills: SkillCategoryDoc[]
  education: EducationDoc[]
}
