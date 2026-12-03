import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import type { PortfolioData } from './types/portfolio'

const root = document.getElementById('root')!
const snapshot = window.location.pathname === '/'
  ? document.getElementById('portfolio-snapshot')?.textContent
  : undefined
const initialPortfolio: PortfolioData | undefined = snapshot ? JSON.parse(snapshot) : undefined
const app = (
  <StrictMode>
    <App initialPortfolio={initialPortfolio} />
  </StrictMode>
)

if (initialPortfolio) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
