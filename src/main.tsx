import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './motion.css'
import './colors.css'
import './typography.css'
import { consumeSsoHandoff } from './services/ssoHandoff.ts'

consumeSsoHandoff()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
