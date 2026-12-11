import { useEffect, useState } from 'react'
import { HeatGame } from '../components/game/HeatGame'
import { GameRulesModal } from '../components/game/GameRulesModal'
import { fetchGameConfig, type GameConfig, type SessionState } from '../lib/game-api'

/**
 * Page du jeu : le jeu, et rien d'autre.
 *
 * Les règles s'affichent sur demande, les fonds se pilotent depuis le compte,
 * les réglages et le contact sont accessibles depuis les menus.
 */
export function GamePage() {
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [session, setSession] = useState<SessionState | null>(null)
  const [rules, setRules] = useState(false)

  useEffect(() => {
    let alive = true
    fetchGameConfig()
      .then(({ config: loaded }) => {
        if (!alive) return
        setConfig(loaded)
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])

  return (
    <>
      <section className="relative overflow-hidden bg-ink-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_0%,rgba(245,166,35,0.12)_0%,transparent_70%)]" />
        <div className="container-content relative py-7 sm:py-10">
          <HeatGame onSessionChange={setSession} onRulesClick={() => setRules(true)} />
        </div>
      </section>

      <GameRulesModal
        open={rules}
        onClose={() => setRules(false)}
        config={config}
        balance={session?.balance ?? 0}
      />
    </>
  )
}
