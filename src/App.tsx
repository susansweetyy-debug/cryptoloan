import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { LoanPage } from './pages/LoanPage'
import { LoanApplicationPage } from './pages/LoanApplicationPage'
import { AdminPage } from './pages/AdminPage'
import { GamePage } from './pages/GamePage'
import { SignupPage } from './pages/SignupPage'
import { LoginPage } from './pages/LoginPage'
import { AccountPage } from './pages/AccountPage'
import { SettingsPage } from './pages/SettingsPage'

/** Remet la page en haut, ou sur l'ancre demandée lors d'un changement d'URL. */
function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <div className="min-h-screen bg-ink-900">
      <ScrollManager />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pret" element={<LoanPage />} />
          <Route path="/pret/demande" element={<LoanApplicationPage />} />
          <Route path="/inscription" element={<SignupPage />} />
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/compte" element={<AccountPage />} />
          <Route path="/reglages" element={<SettingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/jeux" element={<GamePage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
