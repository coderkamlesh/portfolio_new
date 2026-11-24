export type AdminTabId =
  | 'profile'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'messages'

export const ADMIN_TABS: ReadonlyArray<{
  id: AdminTabId
  label: string
  description: string
}> = [
  {
    id: 'profile',
    label: 'Public profile',
    description: 'Manage identity, positioning summary, about paragraphs, and links.',
  },
  {
    id: 'experience',
    label: 'Experience',
    description: 'Maintain work history and role-tagged resume bullets.',
  },
  {
    id: 'projects',
    label: 'Projects',
    description: 'Control portfolio cards, ownership notes, and resume project visibility.',
  },
  {
    id: 'skills',
    label: 'Skills',
    description: 'Organize plain-text skill categories and role-based prioritization.',
  },
  {
    id: 'education',
    label: 'Education',
    description: 'Keep concise one-line education entries ordered for portfolio and resume.',
  },
  {
    id: 'messages',
    label: 'Messages',
    description: 'Inspect and triage contact form submissions from visitors.',
  },
]
