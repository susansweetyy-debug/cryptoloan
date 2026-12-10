import { useMemo, useState } from 'react'
import { COLLATERALS, LOAN_LIMITS } from '../../data/loan'
import { computeQuote } from '../../lib/loan'
import {
  formatUsdc,
  formatNumber,
  formatPercent,
  formatUnits,
} from '../../lib/format'
import { Button } from '../ui/Button'

/**
 * Graphique LTV en fonction de la variation de prix du collatéral.
 * La ligne horizontale marque le seuil de liquidation : c'est le repère que
 * l'emprunteur doit avoir en tête avant de signer.
 */
function LtvChart({
  liquidationLtv,
  amount,
  collateralUnits,
  price,
  currentLtv,
  liquidationDrop,
}: {
  liquidationLtv: number
  amount: number
  collateralUnits: number
  price: number
  currentLtv: number
  liquidationDrop: number
}) {
  const width = 420
  const height = 150
  const padX = 12
  const padY = 14

  const minChange = -60
  const maxChange = 20

  const points = useMemo(() => {
    const out: { x: number; y: number; change: number; ltv: number }[] = []
    for (let change = minChange; change <= maxChange; change += 2) {
      const newValue = collateralUnits * price * (1 + change / 100)
      const ltv = newValue > 0 ? (amount / newValue) * 100 : 400
      out.push({
        x: padX + ((change - minChange) / (maxChange - minChange)) * (width - padX * 2),
        y: height - padY - (Math.min(ltv, 400) / 400) * (height - padY * 2),
        change,
        ltv,
      })
    }
    return out
  }, [amount, collateralUnits, price])

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${line} L${points[points.length - 1].x},${height - padY} L${points[0].x},${height - padY} Z`

  const yThreshold =
    height - padY - (Math.min(liquidationLtv, 400) / 400) * (height - padY * 2)
  const xLiquidation =
    padX + ((-liquidationDrop - minChange) / (maxChange - minChange)) * (width - padX * 2)

  const currentPoint = points.reduce((best, p) =>
    Math.abs(p.change) < Math.abs(best.change) ? p : best,
  )

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Évolution du ratio de garantie">
      <defs>
        <linearGradient id="ltv-area" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#1199FA" stopOpacity="0.28" />
          <stop offset="1" stopColor="#1199FA" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ltv-danger" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#E0485C" stopOpacity="0.28" />
          <stop offset="1" stopColor="#E0485C" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* zone de liquidation */}
      <rect
        x={padX}
        y={padY}
        width={Math.max(0, xLiquidation - padX)}
        height={Math.max(0, yThreshold - padY)}
        fill="url(#ltv-danger)"
      />

      {/* seuil */}
      <line
        x1={padX}
        x2={width - padX}
        y1={yThreshold}
        y2={yThreshold}
        stroke="#E0485C"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <text
        x={width - padX - 4}
        y={yThreshold - 7}
        fill="#E0485C"
        fontSize="10"
        fontWeight="600"
        textAnchor="end"
      >
        Liquidation à {formatPercent(liquidationLtv, 0)}
      </text>

      {/* courbe */}
      <path d={area} fill="url(#ltv-area)" />
      <path d={line} stroke="#1199FA" strokeWidth="2" fill="none" strokeLinejoin="round" />

      {/* point actuel */}
      <circle cx={currentPoint.x} cy={currentPoint.y} r="4.5" fill="#1199FA" stroke="#080D1B" strokeWidth="2" />
      <text
        x={currentPoint.x - 6}
        y={currentPoint.y - 10}
        fill="#92D1FF"
        fontSize="10"
        fontWeight="600"
        textAnchor="end"
      >
        LTV {formatPercent(currentLtv, 0)}
      </text>

      {/* repère prix de liquidation */}
      <line
        x1={xLiquidation}
        x2={xLiquidation}
        y1={padY}
        y2={height - padY}
        stroke="#E0485C"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.7"
      />

      {/* axes */}
      <text x={padX} y={height - 2} fill="#7B849B" fontSize="9">
        −60 %
      </text>
      <text x={width - padX - 26} y={height - 2} fill="#7B849B" fontSize="9">
        +20 %
      </text>
    </svg>
  )
}

function Stat({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'danger' | 'positive'
}) {
  return (
    <div>
      <p className="text-[12px] leading-4 text-secondary">{label}</p>
      <p
        className={`mt-1 text-[17px] leading-6 font-semibold ${
          tone === 'danger'
            ? 'text-negative'
            : tone === 'positive'
              ? 'text-positive'
              : 'text-primary'
        }`}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 text-[11px] leading-4 text-muted">{hint}</p>}
    </div>
  )
}

export function LoanSimulator() {
  const [amount, setAmount] = useState(20_000)
  const [months, setMonths] = useState(24)
  const [symbol, setSymbol] = useState('BTC')

  const quote = useMemo(
    () => computeQuote({ amount, months, collateralSymbol: symbol }),
    [amount, months, symbol],
  )

  const asset = quote.asset

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      {/* ── Contrôles ─────────────────────────────────────────────── */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-6">
        {/* Montant */}
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="amount" className="text-[13px] font-medium text-secondary">
              Montant emprunté
            </label>
            <span className="text-[20px] font-semibold tracking-[-0.02em] text-primary">
              {formatUsdc(amount)}
            </span>
          </div>
          <input
            id="amount"
            type="range"
            min={LOAN_LIMITS.minAmountUsdc}
            max={LOAN_LIMITS.maxAmountUsdc}
            step={1000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand"
          />
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>{formatUsdc(LOAN_LIMITS.minAmountUsdc)}</span>
            <span>{formatUsdc(LOAN_LIMITS.maxAmountUsdc)}</span>
          </div>
        </div>

        {/* Durée */}
        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] font-medium text-secondary">Durée</span>
            <span className="text-[20px] font-semibold tracking-[-0.02em] text-primary">
              {months} mois
            </span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {LOAN_LIMITS.durationPresets.map((preset) => (
              <button
                key={preset}
                onClick={() => setMonths(preset)}
                className={`h-9 rounded-[8px] text-[14px] font-semibold transition-colors ${
                  months === preset
                    ? 'bg-brand text-primary'
                    : 'bg-white/6 text-secondary hover:text-primary'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            type="range"
            aria-label="Durée en mois"
            min={LOAN_LIMITS.minMonths}
            max={LOAN_LIMITS.maxMonths}
            step={1}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand"
          />
        </div>

        {/* Collatéral */}
        <div className="mt-8">
          <span className="text-[13px] font-medium text-secondary">Collatéral</span>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {COLLATERALS.map((c) => (
              <button
                key={c.symbol}
                onClick={() => setSymbol(c.symbol)}
                className={`flex h-[46px] items-center justify-center gap-2 rounded-[8px] border text-[14px] font-semibold transition-colors ${
                  symbol === c.symbol
                    ? 'border-brand bg-brand/15 text-primary'
                    : 'border-white/8 bg-white/[0.02] text-secondary hover:text-primary'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
                {c.symbol}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-4 text-muted">
            Le LTV maximal s&apos;ajuste à la volatilité de l&apos;actif : {asset.symbol} à{' '}
            {formatPercent(quote.ltvMax, 0)} (base {formatPercent(asset.baseLtv, 0)}).
          </p>
        </div>
      </div>

      {/* ── Résultats ─────────────────────────────────────────────── */}
      <div className="rounded-[16px] border border-white/8 bg-ink-850 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-secondary">Mensualité</p>
            <p className="mt-1 text-[38px] leading-[42px] font-semibold tracking-[-0.03em] text-primary sm:text-[44px]">
              {formatUsdc(quote.monthly)}
            </p>
            <p className="mt-1 text-[13px] text-secondary">
              pendant {quote.months} mois · APR {formatPercent(quote.apr)}
            </p>
          </div>
          <div className="rounded-[12px] border border-white/8 bg-ink-800 px-4 py-3 text-right">
            <p className="text-[11px] text-secondary">Vous remboursez</p>
            <p className="mt-0.5 text-[19px] font-semibold text-primary">
              {formatUsdc(quote.totalDue)}
            </p>
            <p className="text-[11px] text-muted">
              dont {formatUsdc(quote.totalInterest)} d&apos;intérêts
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/8 pt-6 sm:grid-cols-3">
          <Stat
            label="Collatéral à déposer"
            value={`${formatUnits(quote.collateralUnits)} ${asset.symbol}`}
            hint={`≈ ${formatUsdc(quote.collateralValue)}`}
          />
          <Stat
            label="Ratio de garantie (LTV)"
            value={formatPercent(quote.ltvUsed, 0)}
            hint={`max ${formatPercent(quote.ltvMax, 0)}`}
            tone="positive"
          />
          <Stat
            label="Seuil de liquidation"
            value={formatPercent(quote.liquidationLtv, 0)}
            hint="le prêt est liquidé au-delà"
            tone="danger"
          />
          <Stat
            label="Prix de liquidation"
            value={formatUsdc(quote.liquidationPrice)}
            hint={`soit −${formatPercent(quote.liquidationDrop, 1)} depuis ${formatUsdc(asset.priceUsdc)}`}
            tone="danger"
          />
          <Stat
            label="Frais de dossier"
            value="0 USDC"
            hint="aucun frais caché"
            tone="positive"
          />
          <Stat
            label="Frais réseau (retrait)"
            value={formatUsdc(quote.fees.network)}
            hint="supportés par Cryptoloan"
          />
        </div>

        {/* Graphe de risque */}
        <div className="mt-7 rounded-[12px] border border-white/8 bg-ink-800 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[14px] font-semibold text-primary">
              Que se passe-t-il si le cours chute ?
            </p>
            <p className="text-[12px] text-secondary">
              Liquidation à{' '}
              <span className="font-semibold text-negative">
                −{formatPercent(quote.liquidationDrop, 1)}
              </span>
            </p>
          </div>
          <div className="mt-3">
            <LtvChart
              liquidationLtv={quote.liquidationLtv}
              amount={quote.amount}
              collateralUnits={quote.collateralUnits}
              price={asset.priceUsdc}
              currentLtv={quote.ltvUsed}
              liquidationDrop={quote.liquidationDrop}
            />
          </div>
          <p className="mt-2 text-[12px] leading-5 text-secondary">
            Votre collatéral est valorisé{' '}
            {formatNumber(Math.round(quote.ltvUsed))} % du prêt aujourd&apos;hui. Le seuil de
            liquidation est atteint si {asset.symbol} tombe sous{' '}
            <span className="font-semibold text-primary">
              {formatUsdc(quote.liquidationPrice)}
            </span>
            . L&apos;option « auto-garantie » revendique automatiquement la part de collatéral
            nécessaire pour rester sous {formatPercent(quote.ltvMax, 0)}.
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button href="/pret/demande" size="lg" className="w-full sm:w-auto">
            Demander ce prêt
          </Button>
          <p className="text-[12px] leading-5 text-secondary">
            Sans justificatif de revenus · Sans engagement · Décision sous 48 h
          </p>
        </div>
      </div>
    </div>
  )
}
