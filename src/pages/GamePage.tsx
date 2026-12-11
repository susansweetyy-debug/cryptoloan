import { useEffect, useState } from 'react'
import { HeatGame } from '../components/game/HeatGame'
import { AccountPanel } from '../components/game/AccountPanel'
import { SupportDock } from '../components/game/SupportDock'
import { useT } from '../i18n'
import { fetchGameConfig, type GameConfig, type SessionState } from '../lib/game-api'

export function GamePage() {
  const t = useT()
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [session, setSession] = useState<SessionState | null>(null)

  useEffect(() => {
    let alive = true
    fetchGameConfig()
      .then(({ config }) => {
        if (!alive) return
        setConfig(config)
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
        </div>
      </section>

      {/* Compte de jeu : payout, retrait, dépôt */}
      <section id="compte" className="bg-ink-850 py-14 sm:py-16">
        <div className="container-content">
          <h2 className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-primary sm:text-[30px]">
            {t('game.account.title')}
          </h2>
          <p className="mt-3 max-w-[640px] text-[15px] leading-[23px] text-secondary">
            {t('game.account.intro')}
          </p>

          <div className="mt-8">
            <AccountPanel session={session} onSession={setSession} />
          </div>
        </div>
      </section>

      <section id="regles" className="bg-ink-900 py-16 sm:py-20 lg:py-24">
        <div className="container-content">
          {config && config.support.channels.length > 0 && (
            <div className="rounded-[16px] border border-white/8 bg-ink-850 p-6">
              <h3 className="text-[17px] leading-[23px] font-semibold text-primary">
                {t('game.support.title')}
              </h3>
              <p className="mt-2 text-[14px] leading-[21px] text-secondary">
                {t('game.support.intro')}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {config.support.channels.map((channel) => (
                  <a
                    key={channel.id}
                    href={channel.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[10px] border border-white/10 px-4 py-2.5 text-[13px] font-semibold text-secondary transition-colors hover:border-brand/50 hover:text-primary"
                  >
                    <span className="block text-primary">{channel.label}</span>
                    <span className="mt-0.5 block text-[11px] font-normal text-muted">
                      {channel.value}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {config && <SupportDock channels={config.support.channels} />}
    </>
  )
}
