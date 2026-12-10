import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  describeAmount,
  fetchGameConfig,
  fetchSession,
  confirmAge as apiConfirmAge,
  playSpin,
  resolveAmount,
  selfExclude as apiSelfExclude,
  startSequence as apiStartSequence,
  submitPendingCombo,
  transferFunds,
  type ComboTier,
  type ComboTierId,
  type GameConfig,
  type SessionState,
  type SpinOutcome,
  type SymbolInfo,
} from '../../lib/game-api'
import { formatToken, formatUsdc } from '../../lib/format'

const TRANSFER_STEP = 100
const SESSION_REMINDER_MS = 20 * 60 * 1000
const EXCLUSION_DURATIONS = [
  { label: '24 heures', ms: 24 * 60 * 60 * 1000 },
  { label: '7 jours', ms: 7 * 24 * 60 * 60 * 1000 },
  { label: '30 jours', ms: 30 * 24 * 60 * 60 * 1000 },
]

const INITIAL_GRID = [
  ['ROCK', 'CRO', 'DOGE'],
  ['ETH', 'ROCK', 'SOL'],
  ['BTC', 'CROWN', 'CRO'],
  ['DOGE', 'SOL', 'ETH'],
  ['CRO', 'ROCK', 'BTC'],
]

function SymbolTile({
  symbol,
  info,
  winning,
}: {
  symbol: string
  info: SymbolInfo | undefined
  winning: boolean
}) {
  const color = info?.color ?? '#565F76'
  const label = info?.label ?? symbol
  const isRock = symbol === 'ROCK'
  const isCrown = symbol === 'CROWN'

  return (
    <div
      className={`relative flex aspect-square items-center justify-center rounded-[10px] transition-all duration-300 ${
        winning
          ? 'bg-amber-400/18 shadow-[0_0_0_2px_rgba(245,166,35,0.75),0_0_28px_rgba(245,166,35,0.4)]'
          : 'bg-white/[0.035]'
      }`}
    >
      {isRock ? (
        <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" className="h-[42%] w-[42%]">
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" strokeLinejoin="round" />
          <path d="M8 10.5h8M8 14h5" strokeLinecap="round" />
        </svg>
      ) : isCrown ? (
        <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" className="h-[46%] w-[46%]">
          <path d="M4 8l4 4 4-7 4 7 4-4-2 10H6L4 8Z" strokeLinejoin="round" />
        </svg>
      ) : (
        <span
          className="flex h-[46%] w-[46%] items-center justify-center rounded-full text-[11px] font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {label.slice(0, 3)}
        </span>
      )}
    </div>
  )
}

export function HeatGame({
  onSessionChange,
}: {
  onSessionChange?: (session: SessionState) => void
}) {
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [symbols, setSymbols] = useState<SymbolInfo[]>([])
  const [session, setSession] = useState<SessionState | null>(null)
  const [grid, setGrid] = useState<string[][]>(INITIAL_GRID)
  const [outcome, setOutcome] = useState<SpinOutcome | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sessionNotice, setSessionNotice] = useState(false)

  const applySession = (next: SessionState) => {
    setSession(next)
    onSessionChange?.(next)
  }

  const symbolMap = useMemo(
    () => Object.fromEntries(symbols.map((s) => [s.id, s])) as Record<string, SymbolInfo>,
    [symbols],
  )

  const winningPositions = useMemo(() => {
    const set = new Set<string>()
    outcome?.result.wins.forEach((win) =>
      win.positions.forEach((p) => set.add(`${p.reel}-${p.row}`)),
    )
    return set
  }, [outcome])

  /* ── Chargement initial ─────────────────────────────────────── */

  const load = useCallback(async () => {
    setError(null)
    try {
      const [{ config, symbols }, state] = await Promise.all([fetchGameConfig(), fetchSession()])
      setConfig(config)
      setSymbols(symbols)
      applySession(state)
    } catch (e) {
      setError(
        e instanceof Error
          ? `Service de jeu indisponible : ${e.message}`
          : 'Service de jeu indisponible.',
      )
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const started = Date.now()
    const tick = window.setInterval(() => {
      if (Date.now() - started > SESSION_REMINDER_MS) setSessionNotice(true)
    }, 30_000)
    return () => window.clearInterval(tick)
  }, [])

  /* ── Actions ─────────────────────────────────────────────────── */

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action impossible.')
    } finally {
      setBusy(false)
    }
  }

  const acceptAge = () =>
    run(async () => {
      applySession(await apiConfirmAge())
    })

  const startSequence = () =>
    run(async () => {
      applySession(await apiStartSequence())
      setMessage('Séquence ouverte. Les tours sont obligatoires jusqu’à la fin.')
    })

  const transfer = () =>
    run(async () => {
      applySession(await transferFunds(TRANSFER_STEP))
      setMessage(`${formatUsdc(TRANSFER_STEP)} transférés vers le solde de jeu.`)
    })

  const spin = (tierId?: ComboTierId) =>
    run(async () => {
      const result = await playSpin(tierId)
      setOutcome(result)
      applySession(result.session)
      setGrid(result.result.grid as string[][])
      setMessage(describeSpin(result, tierId, config))
    })

  const exclude = (durationMs: number) =>
    run(async () => {
      applySession(await apiSelfExclude(durationMs))
    })

  const submitCombo = () =>
    run(async () => {
      const result = await submitPendingCombo()
      applySession(result.session)
      setMessage(
        `Super combo validé : +${formatUsdc(result.profit)} de profit et ${formatUsdc(
          result.payout,
        )} de gains ajoutés au solde.`,
      )
    })

  /* ── Rendu ───────────────────────────────────────────────────── */

  if (error && !session) {
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <h3 className="text-[20px] leading-[26px] font-semibold text-primary">
          Service de jeu indisponible
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">{error}</p>
        <button
          onClick={() => void load()}
          className="mt-6 h-11 w-full rounded-[10px] bg-brand text-[15px] font-semibold text-primary transition-opacity hover:opacity-90"
        >
          Réessayer
        </button>
      </div>
    )
  }

  if (!config || !session) {
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <p className="text-[14px] text-secondary">Chargement du jeu…</p>
      </div>
    )
  }

  /* ── Écran de vérification d'âge ─────────────────────────────── */

  if (!session.ageConfirmed) {
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
          Jeu de hasard
        </p>
        <h3 className="mt-3 text-[24px] leading-[30px] font-semibold text-primary">
          18 ans et plus
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">
          Cryptoloan Heat est un jeu de hasard à mise réelle, libellé en USDC. Il est réservé aux
          personnes majeures. Le RTP mesuré du jeu de base est de 91,92 % : l&apos;espérance
          mathématique est négative. Vous pouvez transférer et retirer librement, et vous pouvez
          vous auto-exclure à tout moment.
        </p>
        <button
          onClick={acceptAge}
          disabled={busy}
          className="mt-6 h-11 w-full rounded-[10px] bg-brand text-[15px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          J’ai 18 ans ou plus, j’accepte
        </button>
        <a
          href="#regles"
          className="mt-4 inline-block text-[13px] text-secondary underline underline-offset-4 hover:text-primary"
        >
          Consulter les règles du jeu
        </a>
      </div>
    )
  }

  /* ── Écran d'auto-exclusion ──────────────────────────────────── */

  if (session.excludedUntil > Date.now()) {
    const until = new Date(session.excludedUntil).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    })
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <h3 className="text-[22px] leading-[28px] font-semibold text-primary">
          Jeu suspendu jusqu&apos;au {until}
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">
          Votre auto-exclusion est active. Vos cryptos ne sont pas affectées.
        </p>
      </div>
    )
  }

  /* ── Écran de blocage : super combo en attente du service client ── */

  if (session.pendingCombo) {
    const pending = session.pendingCombo
    const tier = config.combo.tiers.find((t) => t.id === pending.tierId)
    const canSubmit = session.balance >= 0
    return (
      <div className="mx-auto max-w-[640px] rounded-[16px] border border-amber-400/30 bg-ink-850 p-8 text-center">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-amber-300 uppercase">
          Super combo {tier?.label ?? pending.tierId} en attente
        </p>
        <h3 className="mt-3 text-[24px] leading-[30px] font-semibold text-primary">
          Votre solde doit être remis à positif
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">
          Le super combo a engagé {formatUsdc(pending.stake)} USDC : votre solde de jeu est de{' '}
          {formatUsdc(session.balance)} USDC. Tant qu&apos;il est négatif, la partie est suspendue —
          vous ne pouvez ni jouer les tours restants de la séquence, ni réapprovisionner votre
          solde.
        </p>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">
          Contactez le service client pour que le solde soit remis à positif. Dès que c&apos;est fait,
          vous pourrez valider le super combo : son profit ({formatUsdc(pending.profit)} USDC) et
          ses gains ({formatUsdc(pending.payout)} USDC) s&apos;ajouteront à votre solde, et vous
          reprendrez les tours restants de la séquence.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {config.support.channels.map((channel) => (
            <a
              key={channel.id}
              href={channel.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-[10px] border border-white/10 px-3 py-2 text-[12px] font-semibold text-secondary transition-colors hover:border-brand/50 hover:text-primary"
            >
              {channel.label}
            </a>
          ))}
        </div>

        <button
          onClick={submitCombo}
          disabled={busy || !canSubmit}
          className="mt-5 h-11 w-full rounded-[10px] bg-brand text-[15px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {canSubmit ? 'Valider le super combo' : 'En attente de la remise à positif'}
        </button>
        <p className="mt-3 text-[11px] text-muted">
          La messagerie du service client est accessible via le bouton flottant en bas à droite.
        </p>
      </div>
    )
  }

  const walletTotal = session.wallet.reduce((sum, h) => sum + h.valueUsdc, 0)
  const stablecoins = session.wallet
    .filter((h) => h.stable)
    .reduce((sum, h) => sum + h.valueUsdc, 0)
  const heatMax = config.combo.heatRequired
  const sequence = session.sequence
  const canPlay = sequence.active && !busy && session.balance >= config.limits.minBalanceToPlay
  const comboReady = session.heat >= heatMax && sequence.active && session.balance >= config.combo.minBalance
  const maxWin = resolveAmount(config.limits.maxWin, session.balance)

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
      {/* Panneau de contrôle */}
      <div className="order-2 flex flex-col gap-4 lg:order-1">
        {/* Solde de jeu */}
        <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
          <p className="text-[11px] text-secondary">Solde de jeu</p>
          <p
            className={`mt-0.5 text-[21px] font-semibold tracking-[-0.02em] ${
              session.balance < 0 ? 'text-negative' : 'text-primary'
            }`}
          >
            {formatUsdc(session.balance)}
          </p>

          <button
            onClick={transfer}
            disabled={busy}
            className="mt-4 h-9 w-full rounded-[8px] border border-white/10 text-[13px] font-semibold text-secondary transition-colors hover:bg-white/10 hover:text-primary disabled:opacity-50"
          >
            Transférer (+{formatUsdc(TRANSFER_STEP)})
          </button>
          <p className="mt-2 text-[11px] leading-4 text-muted">
            Transféré aujourd&apos;hui : {formatUsdc(session.transferToday)} /{' '}
            {formatUsdc(config.limits.dailyTransfer)}
          </p>
        </div>

        {/* Portefeuille */}
        <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] text-secondary">Portefeuille</p>
            <p className="text-[15px] font-semibold text-primary">{formatUsdc(walletTotal)}</p>
          </div>

          <ul className="mt-3 space-y-1.5">
            {session.wallet.map((h) => (
              <li key={h.symbol} className="flex items-baseline justify-between gap-2 text-[12px]">
                <span className="font-semibold text-primary">{h.symbol}</span>
                <span className="text-secondary">
                  {formatToken(h.amount)}{' '}
                  <span className="text-muted">· {formatUsdc(h.valueUsdc)}</span>
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-3 border-t border-white/8 pt-3 text-[11px] leading-4 text-muted">
            Stablecoins mobilisables :{' '}
            <span className="font-semibold text-secondary">{formatUsdc(stablecoins)}</span>
          </p>
        </div>

        {/* Séquence */}
        <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] text-secondary">Séquence</p>
            <p className="text-[12px] font-semibold text-brand-light">
              {sequence.active
                ? `${sequence.spinsDone} / ${sequence.spinsTotal}`
                : `${sequence.completed} terminée${sequence.completed > 1 ? 's' : ''}`}
            </p>
          </div>

          {sequence.active ? (
            <>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand to-brand-light transition-all duration-500"
                  style={{
                    width: `${Math.round((sequence.spinsDone / sequence.spinsTotal) * 100)}%`,
                  }}
                />
              </div>
              <p className="mt-2.5 text-[11px] leading-4 text-muted">
                Séquence obligatoire : {sequence.spinsTotal - sequence.spinsDone} tour
                {sequence.spinsTotal - sequence.spinsDone > 1 ? 's' : ''} restant
                {sequence.spinsTotal - sequence.spinsDone > 1 ? 's' : ''}. Profit de fin :{' '}
                {describeAmount(config.sequence.bonus, 'mises')}.
              </p>
            </>
          ) : (
            <>
              <p className="mt-2.5 text-[11px] leading-4 text-muted">
                Une séquence fait {config.sequence.spins} tours obligatoires. Profit de fin :{' '}
                {describeAmount(config.sequence.bonus, 'mises')}. Un super combo offert tous les{' '}
                {config.sequence.comboCreditEvery} séquences.
              </p>
              <button
                onClick={startSequence}
                disabled={busy}
                className="mt-3 h-9 w-full rounded-[8px] bg-brand text-[13px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                Démarrer une séquence
              </button>
            </>
          )}
        </div>

        {/* Mise automatique */}
        <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] text-secondary">Mise automatique</p>
            <p className="text-[15px] font-semibold text-primary">{formatUsdc(session.stake)}</p>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted">
            La mise n&apos;est pas choisie : elle vaut {describeAmount(config.stake)}. Elle est
            recalculée à chaque tour sur le solde courant.
          </p>
          {maxWin > 0 && (
            <p className="mt-2 text-[11px] leading-4 text-muted">
              Gain maximum par tour : {formatUsdc(maxWin)}.
            </p>
          )}
        </div>

        {/* Chaleur */}
        <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] text-secondary">Chaleur</p>
            <p className="text-[12px] font-semibold text-amber-300">
              {session.heat} / {heatMax}
            </p>
          </div>
          <div className="mt-2.5 flex gap-1.5">
            {Array.from({ length: heatMax }).map((_, i) => (
              <span
                key={i}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  i < session.heat
                    ? 'bg-amber-400 shadow-[0_0_12px_rgba(245,166,35,0.7)]'
                    : 'bg-white/10'
                }`}
              />
            ))}
          </div>
          <p className="mt-2.5 text-[11px] leading-4 text-muted">
            Un tour gagnant ajoute +1 de chaleur, un scatter en ajoute +1 de plus. La jauge se
            remet à zéro quand un super combo est utilisé.
          </p>
        </div>

        {/* Super combo */}
        <div className="rounded-[16px] border border-white/8 bg-ink-850 p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] font-semibold tracking-[0.6px] text-amber-300 uppercase">
              Super combo
            </p>
            {session.comboCredits > 0 && (
              <span className="rounded-[16px] bg-positive/15 px-2 py-0.5 text-[11px] font-semibold text-positive">
                {session.comboCredits} offert{session.comboCredits > 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {config.combo.tiers.map((tier) => (
              <TierButton
                key={tier.id}
                tier={tier}
                balance={session.balance}
                ready={comboReady}
                credit={session.comboCredits > 0}
                disabled={busy}
                onPlay={() => spin(tier.id)}
              />
            ))}
          </div>

          <p className="mt-3 text-[11px] leading-4 text-muted">
            Un super combo engage votre solde de jeu : le solde passe dans le négatif du montant
            supplémentaire, qui s&apos;affiche. Le profit du palier est versé en plus. Un combo
            offert dispense de la mise.
          </p>
        </div>
      </div>

      {/* Grille */}
      <div className="order-1 lg:order-2">
        <div className="relative overflow-hidden rounded-[20px] border border-white/8 bg-gradient-to-b from-ink-800 to-ink-950 p-5 sm:p-7">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-amber-500/12 blur-[90px]" />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[20px] leading-[26px] font-semibold tracking-[-0.02em] text-primary">
                Cryptoloan Heat
              </h3>
              <p className="mt-0.5 text-[12px] text-secondary">
                RTP mesuré 91,92 % · 5 cylindres × 3 lignes · 18+
              </p>
            </div>
            {outcome?.creditUsed && (
              <span className="rounded-[20px] bg-positive/20 px-3 py-1 text-[12px] font-semibold text-positive">
                Super combo offert
              </span>
            )}
          </div>

          {/* Grille 5 × 3 */}
          <div
            className={`relative mt-5 grid grid-cols-5 gap-2 sm:gap-3 ${
              busy ? 'opacity-60 blur-[2px]' : ''
            }`}
          >
            {grid.map((column, reel) => (
              <div key={reel} className="flex flex-col gap-2 sm:gap-3">
                {column.map((symbol, row) => (
                  <SymbolTile
                    key={`${reel}-${row}`}
                    symbol={symbol}
                    info={symbolMap[symbol]}
                    winning={winningPositions.has(`${reel}-${row}`)}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Bouton de jeu */}
          <div className="relative mt-6">
            <button
              onClick={() => spin()}
              disabled={!canPlay}
              className="h-14 w-full rounded-[12px] bg-gradient-to-r from-brand to-[#3AA9FF] text-[17px] font-semibold text-primary shadow-[0_12px_40px_-12px_rgba(17,153,250,0.8)] transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {busy
                ? 'Tirage…'
                : sequence.active
                  ? `Tourner · ${formatUsdc(session.stake)}`
                  : 'Démarrez une séquence'}
            </button>
          </div>

          {/* Résultat */}
          <div className="relative mt-4 min-h-[52px]">
            {error && (
              <p className="text-center text-[14px] font-medium text-negative">{error}</p>
            )}
            {!error && message && (
              <p className="text-center text-[14px] font-medium text-secondary">{message}</p>
            )}
            {outcome && outcome.result.wins.length > 0 && (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {outcome.result.wins.map((win, i) => (
                  <span
                    key={`${win.symbol}-${i}`}
                    className="rounded-[16px] border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-secondary"
                  >
                    <span
                      style={{ color: symbolMap[win.symbol]?.color }}
                      className="font-bold"
                    >
                      {symbolMap[win.symbol]?.label ?? win.symbol}
                    </span>{' '}
                    ×{win.count} · {win.ways} façon{win.ways > 1 ? 's' : ''} ·{' '}
                    {formatUsdc(win.payout * outcome.stake)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Pied : protections */}
          <div className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/8 pt-4 text-[11px] text-muted">
            <button
              onClick={() => setSessionNotice(true)}
              className="underline underline-offset-4 transition-colors hover:text-primary"
            >
              Rappel de session
            </button>
            {EXCLUSION_DURATIONS.map((d) => (
              <button
                key={d.label}
                onClick={() => exclude(d.ms)}
                disabled={busy}
                className="underline underline-offset-4 transition-colors hover:text-primary disabled:opacity-50"
              >
                Auto-exclusion {d.label}
              </button>
            ))}
          </div>
        </div>

        {sessionNotice && (
          <div className="mt-4 flex items-start gap-3 rounded-[12px] border border-amber-400/30 bg-amber-400/10 p-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="#F5A623" strokeWidth="2" className="mt-0.5 h-5 w-5 shrink-0">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5m0 3h.01" strokeLinecap="round" />
            </svg>
            <div className="text-[13px] leading-[19px] text-secondary">
              <p className="font-semibold text-primary">Rappel de session</p>
              <p className="mt-1">
                Vous joué depuis plus de 20 minutes. Prenez une pause, ou fixez-vous une limite de
                transfert et de temps. L&apos;auto-exclusion est accessible ci-dessous.
              </p>
              <button
                onClick={() => setSessionNotice(false)}
                className="mt-2 text-[12px] font-semibold text-brand-light underline underline-offset-4"
              >
                J&apos;ai compris
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Bouton de palier ──────────────────────────────────────────── */

function TierButton({
  tier,
  balance,
  ready,
  credit,
  disabled,
  onPlay,
}: {
  tier: ComboTier
  balance: number
  ready: boolean
  credit: boolean
  disabled: boolean
  onPlay: () => void
}) {
  const engaged = resolveAmount(tier.stake, balance) + tier.extraStake
  const profit = resolveAmount(tier.profit, balance)

  return (
    <button
      onClick={onPlay}
      disabled={!ready || disabled}
      className={`rounded-[12px] border p-3 text-left transition-all ${
        ready
          ? 'border-amber-400/50 bg-gradient-to-br from-amber-500/15 to-rose-600/10 hover:border-amber-400'
          : 'border-white/8 bg-white/[0.02] opacity-60'
      } disabled:cursor-not-allowed`}
    >
      <span className="block text-[13px] font-semibold text-primary">{tier.label}</span>
      <span className="mt-1 block text-[11px] font-semibold text-amber-300">
        Profit {describeAmount(tier.profit)}
      </span>
      <span className="mt-1 block text-[11px] leading-[15px] text-secondary">
        {credit ? 'Mise offerte' : `Mise ${formatUsdc(engaged)}`}
      </span>
      <span className="mt-0.5 block text-[11px] leading-[15px] text-muted">
        Solde au plus bas : {formatUsdc(-tier.extraStake)} · gain {formatUsdc(profit)}
      </span>
    </button>
  )
}

/* ── Description d'un tour ─────────────────────────────────────── */

function describeSpin(
  outcome: SpinOutcome,
  tierId: ComboTierId | undefined,
  config: GameConfig | null,
): string {
  const parts: string[] = []

  if (tierId && config) {
    const tier = config.combo.tiers.find((t) => t.id === tierId)
    if (tier) {
      parts.push(
        `Super combo ${tier.label} : ${outcome.creditUsed ? 'mise offerte' : `−${formatUsdc(outcome.stake)}`}`,
      )
      if (outcome.profit > 0) parts.push(`profit ${formatUsdc(outcome.profit)}`)
    }
  }

  if (outcome.result.payout > 0) {
    parts.push(`gains ${formatUsdc(outcome.result.payout)}`)
  } else {
    parts.push('aucun gain')
  }

  if (outcome.capped) parts.push('gain plafonné')
  if (outcome.sequenceBonus > 0) {
    parts.push(`séquence terminée : +${formatUsdc(outcome.sequenceBonus)}`)
  }
  if (outcome.creditGranted) {
    parts.push('un super combo vous a été offert')
  }

  return parts.join(' · ')
}
