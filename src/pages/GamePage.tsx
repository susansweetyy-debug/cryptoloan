import { useEffect, useState } from 'react'
import { HeatGame } from '../components/game/HeatGame'
import { GameRulesModal } from '../components/game/GameRulesModal'
import { useT } from '../i18n'
import { fetchGameConfig, type GameConfig, type SessionState } from '../lib/game-api'

/**
 * Page du jeu : le jeu, et rien d'autre.
 *
 * Les règles s'affichent sur demande, les fonds se pilotent depuis le compte,
 * les réglages et le contact sont accessibles depuis les menus.
 */
export function GamePage() {
  const t = useT()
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
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_0%,rgba(245,166,35,0.18)_0%,transparent_70%)]" />

        <div className="container-content relative pt-14 pb-10 sm:pt-20">
          <div className="text-center">
            <p className="text-[13px] font-semibold tracking-[0.6px] text-amber-300 uppercase">
              {t('game.hero.eyebrow')}
            </p>
            <h1 className="text-balance mx-auto mt-4 max-w-[760px] text-[34px] leading-[1.1] font-semibold tracking-[-0.035em] text-primary sm:text-[52px]">
              {t('game.hero.title')}
            </h1>
            <p className="text-balance mx-auto mt-5 max-w-[640px] text-[17px] leading-[26px] text-secondary sm:text-[20px] sm:leading-[29px]">
              {t('game.hero.subtitle')}
            </p>
          </div>

          <div className="mt-10">
            <HeatGame onSessionChange={setSession} />
          </div>

          <div className="mt-9 flex justify-center">
            <button
              onClick={() => setRules(true)}
              className="flex h-10 items-center gap-2 rounded-[24px] border border-white/12 px-5 text-[13px] font-semibold text-secondary transition-colors hover:border-brand/50 hover:text-primary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <circle cx="12" cy="12" r="9" />
                <path d="M9.6 9.2a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.4" strokeLinecap="round" />
                <path d="M12 17.2h.01" strokeLinecap="round" />
              </svg>
              {t('game.rules.button')}
            </button>
          </div>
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
