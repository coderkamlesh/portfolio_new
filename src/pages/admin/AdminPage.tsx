import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAdminSession } from '@/hooks/useAdminSession'
import { AdminLayout } from './AdminLayout'
import type { AdminTabId } from './adminTabs'
import { AdminLogin } from './AdminLogin'
import { EducationTab } from './tabs/EducationTab'
import { ExperienceTab } from './tabs/ExperienceTab'
import { MessagesTab } from './tabs/MessagesTab'
import { ProfileTab } from './tabs/ProfileTab'
import { ProjectsTab } from './tabs/ProjectsTab'
import { SkillsTab } from './tabs/SkillsTab'
import './admin.css'

export default function AdminPage() {
  const { pathname } = useLocation()
  const [activeTab, setActiveTab] = useState<AdminTabId>('profile')
  const {
    session,
    step,
    busy,
    message,
    hasAdminUid,
    submitPassword,
    submitTotpCode,
    resetAuth,
  } = useAdminSession()

  if (session === 'checking') {
    return (
      <main className="p-6">
        <p role="status">Checking session…</p>
      </main>
    )
  }

  if (session === 'admin' && pathname !== '/admin') {
    return <Navigate replace to="/admin" />
  }
  if (session !== 'admin' && pathname === '/admin') {
    return <Navigate replace to="/admin/login" />
  }

  if (session !== 'admin') {
    return (
      <AdminLogin
        step={step}
        busy={busy}
        message={message}
        hasAdminUid={hasAdminUid}
        onSubmitPassword={submitPassword}
        onSubmitTotpCode={submitTotpCode}
        onReset={resetAuth}
      />
    )
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={() => void resetAuth()}
      busy={busy}
    >
      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'experience' && <ExperienceTab />}
      {activeTab === 'projects' && <ProjectsTab />}
      {activeTab === 'skills' && <SkillsTab />}
      {activeTab === 'education' && <EducationTab />}
      {activeTab === 'messages' && <MessagesTab />}
    </AdminLayout>
  )
}
