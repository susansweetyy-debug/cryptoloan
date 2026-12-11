import { useEffect } from 'react'
import {
  describeAmount,
  resolveTierProfit,
  resolveTierStake,
  type GameConfig,
} from '../../lib/game-api'
import { formatUsdc } from '../../lib/format'
import { useT } from '../../i18n'

/**
 * Règles du jeu.
 *
 * Elles ne s'affichent que sur demande : la page du jeu reste minimale. Tous
 * les chiffres viennent de la configuration du serveur, jamais du texte figé.
 */
export function GameRulesModal({
  open,
  onClose,
  config,
  balance,
}: {
  open: boolean
  onClose: () => void
  config: GameConfig | null
  balance: number
}) {
  const t = useT()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open || !config) return null

  const card = 'rounded-[16px] border border-white/8 bg-ink-850 p-5'
  const title = 'text-[15px] font-semibold text-primary'
  const body = 'mt-1.5 text-[13px] leading-5 text-secondary'

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('game.rules.title')}
    >
      <div
        className="max-h-[90vh] w-full max-w-[720px] overflow-y-auto rounded-t-[20px] border border-white/10 bg-ink-900 p-6 sm:rounded-[20px] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[13px] font-semibold tracking-[0.6px] text-amber-300 uppercase">
              {t('game.rules.button')}
            </p>
            <h2 className="mt-2 text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-primary">
              {t('game.rules.title')}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label={t('game.rules.close')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-secondary transition-colors hover:bg-white/10 hover:text-primary"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-6 space-y-3">
          <section className={card}>
            <h3 className={title}>{t('game.rules.spin.title')}</h3>
            <p className={body}>
              {t('game.rules.spin.body', {
                stake: describeAmount(config.stake),
                heat: config.combo.heatRequired,
              })}
            </p>
          </section>

          <section className={card}>
            <h3 className={title}>{t('game.rules.sequence.title')}</h3>
            <p className={body}>
              {t('game.rules.sequence.body', {
                spins: config.sequence.spins,
                bonus: describeAmount(config.sequence.bonus, 'mises'),
              })}
            </p>
          </section>

          <section className={card}>
            <h3 className={title}>{t('game.rules.combo.title')}</h3>
            <p className={body}>{t('game.rules.combo.body')}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {config.combo.tiers.map((tier) => (
                <li key={tier.id} className="rounded-[12px] border border-white/8 bg-white/[0.03] p-3">
                  <p className="text-[13px] font-semibold text-primary">{tier.label}</p>
                  <p className="mt-1 text-[12px] text-secondary">
                    {t('game.combo.profit', { amount: describeAmount(tier.profit) })}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {t('game.combo.lowest', {
                      amount: formatUsdc(-tier.extraStake),
                      gain: formatUsdc(resolveTierProfit(tier, balance)),
                    })}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {t('game.combo.stake', { amount: formatUsdc(resolveTierStake(tier, balance)) })}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className={card}>
            <h3 className={title}>{t('game.rules.limits.title')}</h3>
            <p className={body}>
              {t('game.rules.limits.body', {
                transfer: formatUsdc(config.limits.dailyTransfer),
                withdrawal: formatUsdc(config.limits.dailyWithdrawal),
                maxNegative: formatUsdc(config.limits.maxNegative),
              })}
            </p>
          </section>

          <section className={card}>
            <h3 className={title}>{t('game.rules.responsible.title')}</h3>
            <p className={body}>{t('game.rules.responsible.body')}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
