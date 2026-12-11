import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import btcLogo from '../../assets/coin-logos/BTC.png?url'
import usdcLogo from '../../assets/coin-logos/USDC.png?url'
import dogeLogo from '../../assets/coin-logos/DOGE.png?url'
import ethLogo from '../../assets/coin-logos/ETH.png?url'
import solLogo from '../../assets/coin-logos/SOL.png?url'
import xrpLogo from '../../assets/coin-logos/XRP.png?url'
import {
  fetchGameConfig,
  fetchSession,
  confirmAge as apiConfirmAge,
  playSpin,
  startSequence as apiStartSequence,
  submitPendingCombo,
  type ComboTier,
  type GameConfig,
  type SessionState,
  type SpinOutcome,
  type SymbolInfo,
} from '../../lib/game-api'
import { formatUsdc } from '../../lib/format'
import { useT, type TranslationParams } from '../../i18n'
import {
  isSoundEnabled,
  playBigWin,
  playClick,
  playComboReveal,
  playPrizeReveal,
  playNoWin,
  playReelStop,
  playWin,
  setSoundEnabled,
  startComboSuspense,
  startPrizeSuspense,
  startSpinSound,
  stopSpinSound,
  unlockAudio,
} from '../../lib/game-audio'

const REELS = 5
const REEL_ROWS = 4
/** Cellules rendues par bande défilante (3 visibles + tampon). */
const STRIP_CELLS = 10
/** Vitesse de défilement, en pixels par seconde. */
const SPIN_SPEED = 2400
/** Décalage d'arrêt entre deux cylindres, en millisecondes. */
const REEL_STAGGER = 240
/** Durée minimale de rotation avant le premier arrêt. */
const MIN_SPIN = 340
/** Durée du freinage d'un cylindre. */
const BRAKE_MS = 620
/** Temps de tenue des cylindres pendant le suspense du super combo. */
const COMBO_HOLD = 1650
const AGE_ACCEPTED_STORAGE_KEY = 'cryptojackpot-age-confirmed-v1'

function hasAcceptedGameAge(): boolean {
  try {
    return window.localStorage.getItem(AGE_ACCEPTED_STORAGE_KEY) === 'yes'
  } catch {
    return false
  }
}

function rememberGameAgeAcceptance() {
  try {
    window.localStorage.setItem(AGE_ACCEPTED_STORAGE_KEY, 'yes')
  } catch {
    // La session serveur garde l'accord pour cet onglet si le stockage est indisponible.
  }
}

const INITIAL_GRID = [
  ['XRP', 'USDC', 'DOGE', 'ETH'],
  ['ETH', 'XRP', 'SOL', 'BTC'],
  ['BTC', 'CROWN', 'USDC', 'DOGE'],
  ['DOGE', 'SOL', 'ETH', 'XRP'],
  ['USDC', 'XRP', 'BTC', 'SOL'],
]

const COIN_LOGOS: Record<string, string> = {
  BTC: btcLogo,
  USDC: usdcLogo,
  DOGE: dogeLogo,
  ETH: ethLogo,
  SOL: solLogo,
  XRP: xrpLogo,
}

type ReelPhase = 'idle' | 'running' | 'stopped'

type ComboState = {
  tier: ComboTier
  phase: 'build' | 'reveal'
  profit: number
}

type ReelAnim = {
  phase: ReelPhase
  /** Décalage vertical cumulé, en pixels. */
  offset: number
  /** Index virtuel du premier symbole affiché. */
  head: number
  /** Vitesse courante, en pixels par seconde. */
  speed: number
  /** Horodatage d'arrêt du cylindre. */
  stopAt: number
  brakeStart: number
  brakeFrom: number
  brakeTo: number
  brakeDur: number
  /** Symboles du tour, alignés sur la bande à l'arrêt. */
  result: string[]
}

/* ── Symboles ──────────────────────────────────────────────────── */

/** Les crypto-monnaies utilisent leurs logos ; la couronne reste le symbole jackpot. */
function glyphMarkup(symbol: string, info: SymbolInfo | undefined): string {
  const logo = COIN_LOGOS[symbol]
  if (logo) {
    return `<img src="${logo}" alt="" aria-hidden="true" draggable="false" class="h-full w-full object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]" />`
  }

  if (symbol === 'CROWN') {
    return `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="clCrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD98A"/><stop offset="1" stop-color="#E8890B"/></linearGradient></defs>
      <path d="M7.2 13.6 14.6 21 20 8.6 25.4 21 32.8 13.6 30.1 29H9.9L7.2 13.6Z" fill="url(#clCrown)" stroke="#FFE9B8" stroke-width="1.1" stroke-linejoin="round"/>
      <circle cx="7.2" cy="12.6" r="2.3" fill="#FFE9B8"/><circle cx="20" cy="7.6" r="2.5" fill="#FFE9B8"/><circle cx="32.8" cy="12.6" r="2.3" fill="#FFE9B8"/>
    </svg>`
  }

  const color = info?.color ?? '#8A94AC'
  const label = (info?.label ?? symbol).slice(0, 4)
  return `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="20" cy="20" r="17" fill="${color}"/>
    <circle cx="20" cy="20" r="17" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="1.4"/>
    <text x="20" y="21" text-anchor="middle" dominant-baseline="middle" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700" fill="#ffffff">${label}</text>
  </svg>`
}

/** Contenu d'une case de la bande défilante. */
function cellMarkup(symbol: string, info: SymbolInfo | undefined): string {
  return `<div class="h-[54%] w-[54%]">${glyphMarkup(symbol, info)}</div>`
}

function SymbolTile({
  symbol,
  info,
  winning,
}: {
  symbol: string
  info: SymbolInfo | undefined
  winning: boolean
}) {
  return (
    <div
      data-tile
      className={`relative flex aspect-square w-full items-center justify-center rounded-[10px] transition-all duration-300 ${
        winning
          ? 'bg-amber-400/18 shadow-[0_0_0_2px_rgba(245,166,35,0.75),0_0_28px_rgba(245,166,35,0.4)]'
          : 'bg-white/[0.035]'
      }`}
    >
      <div className="h-[54%] w-[54%]" dangerouslySetInnerHTML={{ __html: glyphMarkup(symbol, info) }} />
    </div>
  )
}

/* ── Confettis ─────────────────────────────────────────────────── */

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 1.8 + Math.random() * 1.6,
        dx: `${(Math.random() - 0.5) * 260}px`,
        rot: `${360 + Math.random() * 720}deg`,
        color: ['#F5A623', '#1199FA', '#00A68C', '#92D1FF', '#FFD98A'][i % 5],
        size: 5 + Math.random() * 6,
      })),
    [],
  )

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((piece, i) => (
        <span
          key={i}
          className="absolute top-0 block rounded-[1px]"
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.size * 1.6,
            backgroundColor: piece.color,
            animation: `cl-confetti ${piece.duration}s linear ${piece.delay}s forwards`,
            '--dx': piece.dx,
            '--rot': piece.rot,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}

/* ── Composant ─────────────────────────────────────────────────── */

export function HeatGame({
  onSessionChange,
  onRulesClick,
}: {
  onSessionChange?: (session: SessionState) => void
  onRulesClick?: () => void
}) {
  const t = useT()
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [symbols, setSymbols] = useState<SymbolInfo[]>([])
  const [session, setSession] = useState<SessionState | null>(null)
  const [grid, setGrid] = useState<string[][]>(INITIAL_GRID)
  const [outcome, setOutcome] = useState<SpinOutcome | null>(null)
  const [busy, setBusy] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [phases, setPhases] = useState<ReelPhase[]>(() =>
    Array.from({ length: REELS }, () => 'idle' as ReelPhase),
  )
  const [revealed, setRevealed] = useState(false)
  const [combo, setCombo] = useState<ComboState | null>(null)
  const [soundOn, setSoundOn] = useState(isSoundEnabled)
  const [sequenceProfit, setSequenceProfit] = useState(0)
  const [jackpotCounter, setJackpotCounter] = useState(0)
  const sequenceProfitRef = useRef(0)

  /* Références d'animation : mutées hors du cycle React. */
  const reelsRef = useRef<ReelAnim[]>(
    Array.from({ length: REELS }, () => ({
      phase: 'idle' as ReelPhase,
      offset: 0,
      head: -1,
      speed: 0,
      stopAt: Number.POSITIVE_INFINITY,
      brakeStart: 0,
      brakeFrom: 0,
      brakeTo: 0,
      brakeDur: BRAKE_MS,
      result: Array.from({ length: REEL_ROWS }, () => ''),
    })),
  )
  const bagsRef = useRef<string[][]>(Array.from({ length: REELS }, () => []))
  const stripRefs = useRef<(HTMLDivElement | null)[]>([])
  const windowRefs = useRef<(HTMLDivElement | null)[]>([])
  const cellsRef = useRef<(HTMLDivElement | null)[][]>(Array.from({ length: REELS }, () => []))
  const columnsRef = useRef<(HTMLDivElement | null)[]>([])
  const rafRef = useRef<number | null>(null)
  const lastFrameRef = useRef(0)
  const pitchRef = useRef(90)
  const outcomeRef = useRef<SpinOutcome | null>(null)
  const comboRef = useRef<ComboState | null>(null)
  const comboStopRef = useRef<(() => void) | null>(null)
  const spinningRef = useRef(false)
  const revealTimerRef = useRef<number | null>(null)
  const jackpotCountTimerRef = useRef<number | null>(null)

  const symbolMap = useMemo(
    () => Object.fromEntries(symbols.map((s) => [s.id, s])) as Record<string, SymbolInfo>,
    [symbols],
  )
  const symbolMapRef = useRef(symbolMap)
  symbolMapRef.current = symbolMap

  const applySession = (next: SessionState) => {
    setSession(next)
    onSessionChange?.(next)
  }

  const saveSequenceProfit = (next: number) => {
    const rounded = Math.round(next * 100) / 100
    sequenceProfitRef.current = rounded
    setSequenceProfit(rounded)
    if (session?.sessionId) {
      window.sessionStorage.setItem(`cryptojackpot-profit:${session.sessionId}`, String(rounded))
    }
  }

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
      const [{ config, symbols }, loadedState] = await Promise.all([fetchGameConfig(), fetchSession()])
      let state = loadedState
      if (state.ageConfirmed) {
        rememberGameAgeAcceptance()
      } else if (hasAcceptedGameAge()) {
        // Le serveur garde la confirmation pour la session courante ; on la
        // restaure depuis le consentement local sans réafficher l'écran 18+.
        state = await apiConfirmAge()
      }
      setConfig(config)
      setSymbols(symbols)
      const savedProfit = Number(window.sessionStorage.getItem(`cryptojackpot-profit:${state.sessionId}`))
      sequenceProfitRef.current = Number.isFinite(savedProfit) ? savedProfit : 0
      setSequenceProfit(sequenceProfitRef.current)
      applySession(state)
    } catch (e) {
      setError(e instanceof Error ? e.message : t('game.error.service'))
    }
  }, [t])

  useEffect(() => {
    void load()
  }, [load])

  /* ── Bande défilante ────────────────────────────────────────── */

  /** Symbole visuel tiré au sort pour la bande (sans effet sur le résultat). */
  const pickVisual = useCallback(() => {
    const pool = symbols
    if (pool.length === 0) return 'XRP'
    const total = pool.reduce((sum, s) => sum + s.p, 0)
    let r = Math.random() * total
    for (const symbol of pool) {
      r -= symbol.p
      if (r <= 0) return symbol.id
    }
    return pool[pool.length - 1].id
  }, [symbols])

  /** Symbole virtuel `index` de la bande du cylindre `reel`. */
  const bagSymbol = useCallback(
    (reel: number, index: number) => {
      const bag = bagsRef.current[reel]
      while (bag.length <= index + 4) bag.push(pickVisual())
      return bag[index]
    },
    [pickVisual],
  )

  /* ── Mesure de la grille ────────────────────────────────────── */

  useEffect(() => {
    const measure = () => {
      const column = columnsRef.current[0]
      if (!column) return
      const tiles = column.querySelectorAll<HTMLElement>('[data-tile]')
      if (tiles.length < 2) return
      const first = tiles[0].getBoundingClientRect()
      const second = tiles[1].getBoundingClientRect()
      const tile = first.height
      const gap = second.top - first.top - tile
      if (tile > 0) pitchRef.current = tile + gap
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (columnsRef.current[0]) observer.observe(columnsRef.current[0])
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  /* ── Animation ──────────────────────────────────────────────── */

  /** Écrit la position d'un cylindre (transform + flou de mouvement). */
  const applyReel = useCallback(
    (index: number, reel: ReelAnim) => {
      const strip = stripRefs.current[index]
      if (!strip) return
      const pitch = pitchRef.current
      const head = Math.floor(reel.offset / pitch)
      const remainder = reel.offset - head * pitch

      strip.style.transform = `translate3d(0, ${-remainder}px, 0)`

      if (head !== reel.head) {
        reel.head = head
        const cells = cellsRef.current[index]
        for (let k = 0; k < cells.length; k += 1) {
          const cell = cells[k]
          if (!cell) continue
          const symbol = bagSymbol(index, head + k)
          cell.innerHTML = cellMarkup(symbol, symbolMapRef.current[symbol])
        }
      }

      const windowEl = windowRefs.current[index]
      if (windowEl) {
        const blur = Math.min(2.1, reel.speed / 1200)
        windowEl.style.filter = blur > 0.06 ? `blur(${blur.toFixed(2)}px)` : ''
      }
    },
    [bagSymbol],
  )

  /** Prépare le freinage : les symboles du résultat rejoignent la bande. */
  const armBrake = useCallback(
    (index: number, reel: ReelAnim, now: number) => {
      const pitch = pitchRef.current
      const current = Math.ceil(reel.offset / pitch)
      const extra = 2 + Math.floor(Math.random() * 4)
      const target = current + 3 + extra

      bagSymbol(index, target + REEL_ROWS)
      const bag = bagsRef.current[index]
      for (let row = 0; row < REEL_ROWS; row += 1) {
        bag[target + row] = reel.result[row]
      }

      reel.brakeStart = now
      reel.brakeFrom = reel.offset
      reel.brakeTo = target * pitch
      reel.brakeDur = BRAKE_MS
    },
    [bagSymbol],
  )

  const finishSpin = useCallback(() => {
    stopSpinSound()
    setSpinning(false)
    setRevealed(true)

    const outcome = outcomeRef.current
    const activeCombo = comboRef.current

    if (activeCombo) {
      playComboReveal()
      const revealedCombo: ComboState = {
        ...activeCombo,
        phase: 'reveal',
        profit: outcome?.profit ?? 0,
      }
      comboRef.current = revealedCombo
      setCombo(revealedCombo)
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current)
      revealTimerRef.current = window.setTimeout(() => {
        setCombo(null)
        comboRef.current = null
      }, 3800)
      return
    }

    const payout = outcome?.result.payout ?? 0
    if (outcome?.freeSpin) {
      playPrizeReveal('jackpot')
    } else if (outcome && outcome.categoryId !== 'loss') {
      playPrizeReveal(outcome.categoryId)
    } else if (payout > 0) {
      if (payout >= 25) playBigWin()
      else playWin(payout)
    } else {
      playNoWin()
    }
    comboStopRef.current?.()
    comboStopRef.current = null
  }, [])

  const frame = useCallback(
    (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000)
      lastFrameRef.current = now
      const reels = reelsRef.current
      let active = false

      for (let i = 0; i < REELS; i += 1) {
        const reel = reels[i]
        if (reel.phase !== 'running') continue
        active = true

        if (now < reel.stopAt) {
          reel.speed = SPIN_SPEED
          reel.offset += reel.speed * dt
        } else {
          if (reel.brakeStart === 0) armBrake(i, reel, now)
          const p = Math.min(1, (now - reel.brakeStart) / reel.brakeDur)
          const eased = 1 - Math.pow(1 - p, 3)
          reel.offset = reel.brakeFrom + (reel.brakeTo - reel.brakeFrom) * eased
          reel.speed = SPIN_SPEED * (1 - eased) * 0.45
          if (p >= 1) {
            reel.offset = reel.brakeTo
            reel.speed = 0
            reel.phase = 'stopped'
            setPhases((previous) => {
              const next = [...previous]
              next[i] = 'stopped'
              return next
            })
            playReelStop(i)
          }
        }

        applyReel(i, reel)
      }

      if (active) {
        rafRef.current = window.requestAnimationFrame(frame)
      } else {
        rafRef.current = null
        spinningRef.current = false
        finishSpin()
      }
    },
    [applyReel, armBrake, finishSpin],
  )

  const cancelSpin = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    stopSpinSound()
    comboStopRef.current?.()
    comboStopRef.current = null
    spinningRef.current = false
    setSpinning(false)
    setPhases(Array.from({ length: REELS }, () => 'idle' as ReelPhase))
    reelsRef.current.forEach((reel) => {
      reel.phase = 'idle'
      reel.stopAt = Number.POSITIVE_INFINITY
      reel.brakeStart = 0
    })
  }, [])

  useEffect(
    () => () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
      stopSpinSound()
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current)
    },
    [],
  )

  /* ── Actions ─────────────────────────────────────────────────── */

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : t('game.error.action'))
    } finally {
      setBusy(false)
    }
  }

  const acceptAge = () =>
    run(async () => {
      const confirmed = await apiConfirmAge()
      rememberGameAgeAcceptance()
      applySession(confirmed)
    })

  const startSequence = () =>
    run(async () => {
      const next = await apiStartSequence()
      saveSequenceProfit(0)
      applySession(next)
      setMessage(t('game.sequence.opened'))
    })

  const spin = async () => {
    if (spinningRef.current) return
    unlockAudio()
    spinningRef.current = true
    setSpinning(true)
    setError(null)
    setRevealed(false)
    outcomeRef.current = null

    comboRef.current = null
    setCombo(null)

    startSpinSound()

    // Les cylindres partent immédiatement : ils tournent pendant que le
    // serveur calcule le tour.
    reelsRef.current.forEach((reel, index) => {
      reel.phase = 'running'
      reel.offset = 0
      reel.head = -1
      reel.speed = SPIN_SPEED
      reel.stopAt = Number.POSITIVE_INFINITY
      reel.brakeStart = 0
      reel.result = grid[index] ?? ['', '', '']
    })
    setPhases(Array.from({ length: REELS }, () => 'running' as ReelPhase))
    lastFrameRef.current = window.performance.now()
    rafRef.current = window.requestAnimationFrame(frame)

    try {
      const result = await playSpin()
      outcomeRef.current = result
      setOutcome(result)
      if (result.freeSpin) {
        if (jackpotCountTimerRef.current !== null) window.clearInterval(jackpotCountTimerRef.current)
        let shown = jackpotCounter
        const target = result.freeSpinTotal
        const increment = Math.max(0.01, (target - shown) / 18)
        jackpotCountTimerRef.current = window.setInterval(() => {
          shown = Math.min(target, shown + increment)
          setJackpotCounter(shown)
          if (shown >= target && jackpotCountTimerRef.current !== null) {
            window.clearInterval(jackpotCountTimerRef.current)
            jackpotCountTimerRef.current = null
          }
        }, 45)
        if (result.freeSpinsRemaining === 0) window.setTimeout(() => setJackpotCounter(0), 4200)
      } else if (result.categoryId === 'jackpot') {
        setJackpotCounter(0)
      }
      saveSequenceProfit(
        sequenceProfitRef.current +
          result.result.payout +
          (result.pending ? 0 : result.profit) +
          result.sequenceBonus -
          result.stake,
      )
      applySession(result.session)
      const categoryLabel = config?.sequence.categories.find((item) => item.id === result.categoryId)?.label
      setMessage(describeSpin(result, config, t, categoryLabel))

      const serverGrid = result.result.grid as string[][]
      setGrid(serverGrid)
      reelsRef.current.forEach((reel, index) => {
        reel.result = serverGrid[index] ?? ['', '', '']
      })

      const now = window.performance.now()
      const isSuperCombo = result.categoryId === 'super_combo'
      const suspenseDuration = result.categoryId === 'jackpot' ? 2800 : result.freeSpin ? 900 : 1500
      const tier = isSuperCombo
        ? config?.combo.tiers.find((item) => item.id === config?.combo.triggerTier)
        : undefined
      if (tier) {
        const comboState: ComboState = { tier, phase: 'build', profit: 0 }
        comboRef.current = comboState
        setCombo(comboState)
        comboStopRef.current = startComboSuspense(3400)
      } else if (result.categoryId !== 'loss') {
        comboStopRef.current = startPrizeSuspense(result.categoryId, suspenseDuration)
      }
      const hold = isSuperCombo ? COMBO_HOLD : result.categoryId === 'jackpot' ? 1450 : result.freeSpin ? 300 : result.categoryId !== 'loss' ? 650 : 0
      reelsRef.current.forEach((reel, index) => {
        reel.stopAt = now + hold + MIN_SPIN + index * REEL_STAGGER
      })
    } catch (e) {
      cancelSpin()
      setError(e instanceof Error ? e.message : t('game.error.action'))
    }
  }

  const submitCombo = () =>
    run(async () => {
      const result = await submitPendingCombo()
      saveSequenceProfit(sequenceProfitRef.current + result.profit + result.payout)
      applySession(result.session)
      playComboReveal()
      setMessage(
        t('game.combo.validated', {
          profit: formatUsdc(result.profit),
          payout: formatUsdc(result.payout),
        }),
      )
    })

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    setSoundEnabled(next)
    if (next) {
      unlockAudio()
      playClick()
    }
  }

  /* ── Rendu ───────────────────────────────────────────────────── */

  if (error && !session) {
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <h3 className="text-[20px] leading-[26px] font-semibold text-primary">
          {t('game.unavailable.title')}
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">{error}</p>
        <button
          onClick={() => void load()}
          className="mt-6 h-11 w-full rounded-[10px] bg-brand text-[15px] font-semibold text-primary transition-opacity hover:opacity-90"
        >
          {t('common.retry')}
        </button>
      </div>
    )
  }

  if (!config || !session) {
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <p className="text-[14px] text-secondary">{t('game.loading')}</p>
      </div>
    )
  }

  /* ── Écran de vérification d'âge ─────────────────────────────── */

  if (!session.ageConfirmed) {
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-brand-light uppercase">
          {t('game.age.eyebrow')}
        </p>
        <h3 className="mt-3 text-[24px] leading-[30px] font-semibold text-primary">
          {t('game.age.title')}
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">{t('game.age.body')}</p>
        <button
          onClick={acceptAge}
          disabled={busy}
          className="mt-6 h-11 w-full rounded-[10px] bg-brand text-[15px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {t('game.age.accept')}
        </button>
      </div>
    )
  }

  /* ── Écran d'auto-exclusion ──────────────────────────────────── */

  if (session.excludedUntil > Date.now()) {
    const until = new Date(session.excludedUntil).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    })
    return (
      <div className="mx-auto max-w-[520px] rounded-[16px] border border-white/8 bg-ink-850 p-8 text-center">
        <h3 className="text-[22px] leading-[28px] font-semibold text-primary">
          {t('game.excluded.title', { date: until })}
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">{t('game.excluded.body')}</p>
      </div>
    )
  }

  /* ── Écran de blocage : super combo en attente du service client ── */

  // Tant que l'animation du super combo tourne, l'écran de jeu reste
  // affiché : le panneau d'attente ne doit pas couper le suspense ni la
  // révélation. Il apparaît une fois l'overlay terminé.
  if (session.pendingCombo && !combo) {
    const pending = session.pendingCombo
    const tier = config.combo.tiers.find((item) => item.id === pending.tierId)
    const canSubmit = session.balance >= 0
    return (
      <div className="mx-auto max-w-[640px] rounded-[16px] border border-amber-400/30 bg-ink-850 p-8 text-center">
        <p className="text-[13px] font-semibold tracking-[0.6px] text-amber-300 uppercase">
          {t('game.combo.pending.title', { tier: tier?.label ?? pending.tierId })}
        </p>
        <h3 className="mt-3 text-[24px] leading-[30px] font-semibold text-primary">
          {t('game.combo.pending.heading')}
        </h3>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">
          {t('game.combo.pending.body', {
            stake: formatUsdc(pending.stake),
            balance: formatUsdc(session.balance),
          })}
        </p>
        <p className="mt-3 text-[14px] leading-[21px] text-secondary">
          {t('game.combo.pending.body2', {
            profit: formatUsdc(pending.profit),
            payout: formatUsdc(pending.payout),
          })}
        </p>

        <button
          onClick={submitCombo}
          disabled={busy || !canSubmit}
          className="mt-5 h-11 w-full rounded-[10px] bg-brand text-[15px] font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {canSubmit ? t('game.combo.validate') : t('game.combo.waiting')}
        </button>
        <p className="mt-3 text-[11px] text-muted">{t('game.combo.pending.note')}</p>
      </div>
    )
  }

  const sequence = session.sequence
  const canStartOrPlay =
    !busy && !spinning && (session.jackpot.freeSpinsRemaining > 0 || session.balance >= config.limits.minBalanceToPlay)

  const symbolLabel = (symbol: string) => {
    if (symbol === 'CROWN') return t('game.symbol.crown')
    return symbolMap[symbol]?.label ?? symbol
  }

  return (
    <div className="mx-auto max-w-[790px] space-y-4">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-[14px] border border-white/8 bg-ink-850 px-3 py-3 text-center sm:px-5 sm:py-4">
          <p className="text-[10px] font-semibold tracking-[0.08em] text-muted uppercase sm:text-[11px]">{t('game.balance.label')}</p>
          <p className={`mt-1 truncate text-[16px] font-bold text-primary sm:text-[22px] ${session.balance < 0 ? 'text-negative' : ''}`}>
            {formatUsdc(session.balance)}
          </p>
        </div>
        <div className="rounded-[14px] border border-white/8 bg-ink-850 px-3 py-3 text-center sm:px-5 sm:py-4">
          <p className="text-[10px] font-semibold tracking-[0.08em] text-muted uppercase sm:text-[11px]">{t('game.sequence.label')}</p>
          <p className="mt-1 text-[16px] font-bold text-primary sm:text-[22px]">
            {sequence.spinsDone}<span className="text-secondary"> / {sequence.spinsTotal || config.sequence.spins}</span>
          </p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-light transition-all duration-500" style={{ width: `${sequence.spinsTotal ? Math.min(100, Math.round((sequence.spinsDone / sequence.spinsTotal) * 100)) : 0}%` }} />
          </div>
        </div>
        <div className="rounded-[14px] border border-white/8 bg-ink-850 px-3 py-3 text-center sm:px-5 sm:py-4">
          <p className="text-[10px] font-semibold tracking-[0.08em] text-muted uppercase sm:text-[11px]">{t('game.profit.label')}</p>
          <p className={`mt-1 truncate text-[16px] font-bold sm:text-[22px] ${sequenceProfit >= 0 ? 'text-positive' : 'text-negative'}`}>
            {sequenceProfit > 0 ? '+' : ''}{formatUsdc(sequenceProfit)}
          </p>
        </div>
      </div>
      {(session.jackpot.freeSpinsRemaining > 0 || jackpotCounter > 0) && (
        <div className="flex items-center justify-between rounded-[12px] border border-amber-300/35 bg-amber-300/[0.08] px-4 py-2.5 text-[12px] text-amber-100 shadow-[0_0_28px_rgba(245,166,35,0.12)]">
          <span className="font-semibold tracking-wide">JACKPOT · FREE SPINS {session.jackpot.freeSpinsRemaining > 0 ? `· ${session.jackpot.freeSpinsRemaining} LEFT` : ''}</span>
          <span className="font-bold tabular-nums">{formatUsdc(jackpotCounter)} USDC</span>
        </div>
      )}

      <div>
        <div
          className={`relative overflow-hidden rounded-[20px] border border-amber-500/25 bg-[linear-gradient(180deg,#1b090b_0%,#10070a_45%,#070910_100%)] p-4 shadow-[0_24px_70px_-30px_rgba(244,94,37,0.35)] sm:p-7 ${
            combo?.phase === 'reveal' ? 'animate-cl-shake' : ''
          }`}
        >
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-amber-500/15 blur-[90px]" />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[20px] leading-[26px] font-semibold tracking-[-0.02em] text-primary">
                {t('game.title')}
              </h2>
              <p className="mt-0.5 text-[12px] text-secondary">{t('game.tagline')}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-[16px] border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-secondary">
                18+
              </span>
              <button
                onClick={() => onRulesClick?.()}
                aria-label={t('game.rules.button')}
                title={t('game.rules.button')}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-secondary transition-colors hover:border-brand/50 hover:text-primary"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9.6 9.2a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.4M12 17.2h.01" strokeLinecap="round" />
                </svg>
              </button>
              <button
                onClick={toggleSound}
                aria-label={soundOn ? t('game.sound.off') : t('game.sound.on')}
                title={soundOn ? t('game.sound.off') : t('game.sound.on')}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-secondary transition-colors hover:border-brand/50 hover:text-primary"
              >
                {soundOn ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-[16px] w-[16px]"
                  >
                    <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" strokeLinejoin="round" />
                    <path d="M16 9.2a4 4 0 0 1 0 5.6M18.8 6.6a7.6 7.6 0 0 1 0 10.8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-[16px] w-[16px]"
                  >
                    <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" strokeLinejoin="round" />
                    <path d="m16.5 9.5 5 5M21.5 9.5l-5 5" strokeLinecap="round" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Grille 5 × 4 */}
          <div className="relative mt-5 grid grid-cols-5 gap-1.5 rounded-[14px] border border-amber-500/20 bg-black/50 p-1.5 sm:gap-2.5 sm:p-2.5">
            {grid.map((column, reel) => (
              <div
                key={reel}
                ref={(element) => {
                  columnsRef.current[reel] = element
                }}
                className="relative"
              >
                {/* Cases finales */}
                <div
                  className={`grid grid-rows-4 gap-1.5 transition-opacity duration-200 sm:gap-3 ${
                    phases[reel] === 'running' ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  {column.map((symbol, row) => (
                    <SymbolTile
                      key={`${reel}-${row}`}
                      symbol={symbol}
                      info={symbolMap[symbol]}
                      winning={revealed && winningPositions.has(`${reel}-${row}`)}
                    />
                  ))}
                </div>

                {/* Bande défilante */}
                {phases[reel] === 'running' && (
                  <div
                    ref={(element) => {
                      windowRefs.current[reel] = element
                    }}
                    className="absolute inset-0 overflow-hidden"
                  >
                    <div
                      ref={(element) => {
                        stripRefs.current[reel] = element
                      }}
                      className="absolute inset-x-0 top-0 flex flex-col gap-2 will-change-transform sm:gap-3"
                    >
                      {Array.from({ length: STRIP_CELLS }).map((_, index) => (
                        <div
                          key={index}
                          ref={(element) => {
                            cellsRef.current[reel][index] = element
                          }}
                          className="flex aspect-square w-full items-center justify-center rounded-[10px] bg-white/[0.035]"
                        />
                      ))}
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,13,27,0.9)_0%,rgba(8,13,27,0.15)_18%,rgba(8,13,27,0)_34%,rgba(8,13,27,0)_66%,rgba(8,13,27,0.2)_84%,rgba(8,13,27,0.9)_100%)]" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Super combo : superposition de suspense et de révélation */}
          {combo && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              {combo.phase === 'build' ? (
                <div className="flex flex-col items-center">
                  <div className="absolute h-[280px] w-[280px] animate-cl-combo-pulse rounded-full bg-[radial-gradient(circle,rgba(245,166,35,0.32)_0%,transparent_70%)]" />
                  <p className="relative text-[13px] font-semibold tracking-[0.6px] text-amber-300 uppercase">
                    {t('game.combo.building')}
                  </p>
                  <p className="relative mt-1 text-[34px] leading-[40px] font-semibold tracking-[-0.03em] text-primary">
                    {combo.tier.label}
                  </p>
                </div>
              ) : (
                <>
                  <div className="absolute inset-0 animate-cl-flash bg-[radial-gradient(circle_at_50%_50%,rgba(255,233,184,0.75)_0%,rgba(245,166,35,0.25)_45%,transparent_75%)]" />
                  <Confetti />
                  <div className="relative flex flex-col items-center">
                    <p className="text-[13px] font-semibold tracking-[0.6px] text-amber-300 uppercase">
                      {t('game.combo.reveal')}
                    </p>
                    <p className="mt-1 text-[40px] leading-[46px] font-semibold tracking-[-0.03em] text-primary">
                      {combo.tier.label}
                    </p>
                    {combo.profit > 0 && (
                      <p className="mt-1 text-[20px] font-semibold text-amber-300">
                        {t('game.combo.profitWon', { amount: formatUsdc(combo.profit) })}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Bouton de jeu */}
          <div className="relative mt-6">
            <button
              onClick={() => {
                unlockAudio()
                playClick()
                if (sequence.active || session.jackpot.freeSpinsRemaining > 0) void spin()
                else void startSequence()
              }}
              disabled={!canStartOrPlay}
              className="h-14 w-full rounded-[12px] bg-gradient-to-b from-[#b8ff48] to-[#54b316] text-[17px] font-black tracking-[0.04em] text-[#111909] shadow-[0_10px_36px_-12px_rgba(128,228,41,0.72)] transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {spinning
                ? t('game.spinning')
                : sequence.active || session.jackpot.freeSpinsRemaining > 0
                  ? t('game.spin')
                  : t('game.startSequence')}
            </button>
          </div>

          {/* Résultat */}
          <div className="relative mt-4 min-h-[52px]">
            {error && <p className="text-center text-[14px] font-medium text-negative">{error}</p>}
            {!error && message && (
              <p className={`text-center text-[14px] font-semibold ${outcome?.categoryId === 'jackpot' ? 'text-amber-200 drop-shadow-[0_0_12px_rgba(245,166,35,0.5)]' : outcome?.categoryId?.startsWith('crypto_win') ? 'text-cyan-200' : ['mini','minor','major','grand'].includes(outcome?.categoryId ?? '') ? 'text-fuchsia-200' : 'text-secondary'}`}>{message}</p>
            )}
            {revealed && outcome && outcome.result.wins.length > 0 && (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {outcome.result.wins.map((win, index) => (
                  <span
                    key={`${win.symbol}-${index}`}
                    className="rounded-[16px] border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-secondary"
                  >
                    <span style={{ color: symbolMap[win.symbol]?.color }} className="font-bold">
                      {symbolLabel(win.symbol)}
                    </span>{' '}
                    {t('game.result.win', {
                      count: win.count,
                      ways: win.ways,
                      amount: formatUsdc(win.payout * outcome.stake),
                    })}
                  </span>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

/* ── Description d'un tour ─────────────────────────────────────── */

function describeSpin(
  outcome: SpinOutcome,
  config: GameConfig | null,
  t: (key: string, params?: TranslationParams) => string,
  categoryLabel?: string,
): string {
  const parts: string[] = categoryLabel ? [t('game.category.result', { category: categoryLabel })] : []

  if (outcome.categoryId === 'super_combo' && config) {
    const tier = config.combo.tiers.find((item) => item.id === config.combo.triggerTier)
    if (tier) parts.push(t('game.combo.stakeLine', { tier: tier.label, stake: `−${formatUsdc(outcome.stake)}` }))
    if (outcome.profit > 0) parts.push(t('game.profit', { amount: formatUsdc(outcome.profit) }))
  }

  if (outcome.result.payout > 0) {
    parts.push(t('game.win', { amount: formatUsdc(outcome.result.payout) }))
  } else {
    parts.push(t('game.noWin'))
  }

  if (outcome.capped) parts.push(t('game.capped'))
  if (outcome.sequenceBonus > 0) {
    parts.push(t('game.sequenceBonus', { amount: formatUsdc(outcome.sequenceBonus) }))
  }
  if (outcome.creditGranted) parts.push(t('game.creditGranted'))

  return parts.join(' · ')
}
