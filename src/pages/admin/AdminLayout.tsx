import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/admin/ui/controls'
import { ADMIN_TABS, type AdminTabId } from './adminTabs'

interface AdminLayoutProps {
  activeTab: AdminTabId
  onSelectTab: (tab: AdminTabId) => void
  onSignOut: () => void
  busy: boolean
  children: ReactNode
}

export function AdminLayout({
  activeTab,
  onSelectTab,
  onSignOut,
  busy,
  children,
}: AdminLayoutProps) {
  const current = ADMIN_TABS.find((tab) => tab.id === activeTab) ?? ADMIN_TABS[0]

  return (
    <div className="studio">
      <aside className="studio-rail">
        <div className="studio-brand">
          <b aria-hidden="true">P/</b> Portfolio studio
        </div>

        <nav aria-label="Workspace navigation">
          <span className="studio-kicker">Content</span>
          {ADMIN_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className="studio-nav-btn"
              aria-current={activeTab === tab.id ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}

          <span className="studio-kicker mt-3">Live routes</span>
          <Link to="/" target="_blank" rel="noreferrer">
            View portfolio ↗
          </Link>
          <Link to="/resume" target="_blank" rel="noreferrer">
            Preview resume ↗
          </Link>
        </nav>

        <div className="studio-session">
          <small>Admin session · 2FA</small>
          <Button type="button" variant="secondary" disabled={busy} onClick={onSignOut}>
            Sign out
          </Button>
        </div>
      </aside>

      <main className="studio-body">
        <p className="studio-kicker">Workspace / {current.label}</p>
        <h1>{current.label}</h1>
        <p className="studio-intro">{current.description}</p>
        {children}
      </main>
    </div>
  )
}
