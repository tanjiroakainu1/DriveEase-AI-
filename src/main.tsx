import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { AshParticles } from './components/AshParticles'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      {/* Stacking: shell bg (z-0) → ash particles (z-[1]) → routes (z-10). Dashboard layouts stay transparent so motes show through. */}
      <div className="relative isolate min-h-[100dvh]">
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-zinc-100 via-stone-50 to-zinc-100"
          aria-hidden
        />
        <AshParticles />
        <AuthProvider>
          <div className="relative z-10 min-h-[100dvh]">
            <App />
          </div>
        </AuthProvider>
      </div>
    </BrowserRouter>
  </StrictMode>,
)
