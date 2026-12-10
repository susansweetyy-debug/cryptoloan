import type { ReactNode } from 'react'

/* ------------------------------------------------------------------ */
/*  Sparkline                                                          */
/* ------------------------------------------------------------------ */

export function Sparkline({
  series,
  positive,
  width = 132,
  height = 44,
  strokeWidth = 2,
}: {
  series: number[]
  positive: boolean
  width?: number
  height?: number
  strokeWidth?: number
}) {
  const min = Math.min(...series)
  const max = Math.max(...series)
  const span = max - min || 1
  const step = width / (series.length - 1)

  const points = series.map((v, i) => {
    const x = i * step
    const y = height - ((v - min) / span) * (height - 6) - 3
    return [x, y] as const
  })

  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} L${width},${height} L0,${height} Z`
  const color = positive ? '#00A68C' : '#E0485C'
  const id = `spark-${positive ? 'up' : 'down'}-${width}`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      fill="none"
      className="overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity="0.28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Phone mockup — application mobile                                  */
/* ------------------------------------------------------------------ */

function ActionChip({ label, icon }: { label: string; icon: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-brand">
        {icon}
      </div>
      <span className="text-[11px] leading-[14px] font-medium text-primary">{label}</span>
    </div>
  )
}

const chipIcon = 'h-[22px] w-[22px] text-white'

export function PhoneMockup({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative w-[268px] shrink-0 rounded-[38px] border border-white/15 bg-ink-950 p-[9px] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] ${className}`}
    >
      {/* dynamic island */}
      <div className="absolute top-[16px] left-1/2 z-10 h-[20px] w-[76px] -translate-x-1/2 rounded-full bg-black" />

      <div className="relative h-[540px] overflow-hidden rounded-[30px] bg-ink-900">
        {/* status bar */}
        <div className="flex items-center justify-between px-5 pt-[13px] text-[10px] font-medium text-secondary">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="h-[8px] w-[12px] rounded-[2px] border border-secondary/70" />
            <span className="h-[8px] w-[14px] rounded-[2px] border border-secondary/70" />
          </span>
        </div>

        {/* balance */}
        <div className="px-5 pt-7">
          <p className="flex items-center gap-1 text-[12px] text-secondary">
            Solde total
            <span className="inline-block h-[13px] w-[13px] rounded-full border border-secondary/60 text-[9px] leading-[11px]">
              ?
            </span>
          </p>
          <p className="mt-1 text-[26px] leading-[30px] font-semibold tracking-[-0.4px] text-primary">
            106 924,77 <span className="text-[15px] font-medium text-secondary">USDC</span>
          </p>
          <p className="mt-1 text-[12px] font-medium text-positive">
            +100,00 (+0,10%) <span className="text-secondary">24H</span>
          </p>

          <div className="mt-4 flex gap-2">
            <div className="rounded-[8px] bg-brand px-3 py-[5px] text-[12px] font-semibold text-white">
              Acheter
            </div>
            <div className="rounded-[8px] bg-white/10 px-3 py-[5px] text-[12px] font-semibold text-primary">
              Déposer
            </div>
          </div>
        </div>

        {/* actions */}
        <div className="mt-6 flex justify-between px-5">
          <ActionChip
            label="Acheter"
            icon={
              <svg className={chipIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v8M9 11h6M9 14h6" strokeLinecap="round" />
              </svg>
            }
          />
          <ActionChip
            label="Vendre"
            icon={
              <svg className={chipIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M7 10l5-5 5 5M7 14l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <ActionChip
            label="Déposer"
            icon={
              <svg className={chipIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 4v12M7 11l5 5 5-5M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <ActionChip
            label="Envoyer"
            icon={
              <svg className={chipIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 4L3 11l7 3 3 7 7-17Z" strokeLinejoin="round" />
              </svg>
            }
          />
        </div>

        {/* promo card */}
        <div className="mx-5 mt-6 flex items-center gap-3 rounded-[14px] border border-white/8 bg-ink-800 p-3">
          <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[8px] bg-gradient-to-br from-brand to-brand-deep">
            <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-primary">Invitez et gagnez</p>
            <p className="truncate text-[11px] text-secondary">Recommendez un proche, gagnez des récompenses.</p>
          </div>
        </div>

        {/* favourites */}
        <div className="mt-5 px-5">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-primary">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3Z" strokeLinejoin="round" />
              </svg>
              Favoris
            </p>
            <svg className="h-3.5 w-3.5 text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="mt-3 space-y-3">
            {[
              { name: 'Bitcoin', sym: 'BTC', price: '110 120,03', up: true, color: '#F7931A' },
              { name: 'Ethereum', sym: 'ETH', price: '3 420,55', up: false, color: '#627EEA' },
            ].map((row) => (
              <div key={row.sym} className="flex items-center gap-2.5">
                <span
                  className="flex h-[26px] w-[26px] items-center justify-center rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: row.color }}
                >
                  {row.sym[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium text-primary">{row.name}</p>
                  <p className="text-[10px] text-secondary">{row.sym}</p>
                </div>
                <Sparkline
                  series={row.up ? [0.3, 0.4, 0.35, 0.55, 0.7, 0.65, 0.85] : [0.8, 0.7, 0.72, 0.5, 0.55, 0.35, 0.3]}
                  positive={row.up}
                  width={56}
                  height={22}
                  strokeWidth={1.5}
                />
                <p className="text-[12px] font-medium text-primary">{row.price} USDC</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Laptop mockup — hero desktop dashboard                             */
/* ------------------------------------------------------------------ */

export function LaptopMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[860px]">
      {/* screen */}
      <div className="relative rounded-t-[14px] border border-white/12 bg-ink-950 p-[8px] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.9)]">
        <div className="overflow-hidden rounded-[8px] bg-ink-850">
          {/* app top bar */}
          <div className="flex items-center gap-4 border-b border-white/6 bg-ink-900 px-4 py-2.5">
            <span className="flex items-center gap-1.5">
              <span className="h-[18px] w-[18px] rounded-[5px] bg-gradient-to-br from-brand-light to-brand-deep" />
              <span className="text-[11px] font-semibold text-primary">Cryptoloan</span>
            </span>
            <span className="hidden gap-3 text-[11px] text-secondary sm:flex">
              <span>Comptes</span>
              <span>Crypto</span>
              <span>Prêt</span>
              <span>Level Up</span>
              <span>Découvrir</span>
            </span>
            <span className="ml-auto flex items-center gap-2">
              <span className="hidden h-[22px] w-[90px] items-center rounded-full border border-white/10 px-2 text-[10px] text-muted sm:flex">
                Rechercher
              </span>
              <span className="rounded-full bg-brand/90 px-2.5 py-1 text-[10px] font-semibold text-white">
                Acheter
              </span>
              <span className="rounded-full bg-white/8 px-2.5 py-1 text-[10px] font-medium text-secondary">
                106 924,77 USDC
              </span>
              <span className="h-[22px] w-[22px] rounded-full bg-brand" />
            </span>
          </div>

          {/* dashboard body */}
          <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
            <div>
              <p className="text-[11px] text-secondary">Solde total</p>
              <p className="mt-1 text-[24px] font-semibold tracking-[-0.4px] text-primary">
                106 924,77 <span className="text-[13px] font-medium text-secondary">USDC</span>
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-positive">
                +100,00 (+0,10%) <span className="text-secondary">24H</span>
              </p>
              <div className="mt-3 flex gap-1.5">
                <span className="rounded-[6px] bg-brand px-2.5 py-1 text-[10px] font-semibold text-white">
                  Acheter
                </span>
                <span className="rounded-[6px] bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                  Déposer
                </span>
              </div>
            </div>

            <div className="rounded-[10px] border border-white/6 bg-ink-900 p-3">
              <Sparkline
                series={[
                  0.45, 0.52, 0.48, 0.6, 0.55, 0.68, 0.62, 0.75, 0.7, 0.82, 0.78, 0.9, 0.85, 0.95,
                ]}
                positive
                width={520}
                height={120}
                strokeWidth={2.5}
              />
            </div>
          </div>
        </div>
      </div>

      {/* base */}
      <div className="relative mx-auto h-[14px] w-[112%] -translate-x-[5%] rounded-b-[14px] bg-gradient-to-b from-white/18 to-white/5" />
      <div className="mx-auto h-[6px] w-[14%] rounded-b-[6px] bg-white/12" />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Payment card visual                                                */
/* ------------------------------------------------------------------ */

export function CardVisual({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative aspect-[1.6/1] w-full overflow-hidden rounded-[16px] bg-[linear-gradient(135deg,#13203A_0%,#00254F_48%,#010118_100%)] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ${className}`}
    >
      {/* corner glow */}
      <div className="absolute -top-20 -right-12 h-56 w-56 rounded-full bg-brand/35 blur-[70px]" />
      <div className="absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-brand-deep/40 blur-[70px]" />
      {/* diagonal sheen */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_38%,rgba(255,255,255,0.09)_46%,transparent_54%)]" />

      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between">
          <span className="flex items-center gap-1.5">
            <span className="h-[20px] w-[20px] rounded-[6px] bg-gradient-to-br from-brand-light to-brand-deep" />
            <span className="text-[13px] font-semibold text-primary">Cryptoloan</span>
          </span>
          <span className="text-[15px] font-bold tracking-[0.4px] text-white/90">VISA</span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="flex items-end gap-3">
            {/* chip */}
            <div className="relative flex h-[34px] w-[46px] items-end justify-center gap-[4px] overflow-hidden rounded-[6px] bg-[linear-gradient(135deg,#e8d3a0,#b4924f)] p-[6px]">
              <span className="h-full w-[1.5px] bg-black/30" />
              <span className="h-full w-[1.5px] bg-black/30" />
              <span className="h-full w-[1.5px] bg-black/30" />
              <span className="absolute inset-x-0 top-1/2 h-[1.5px] bg-black/20" />
            </div>
            {/* contactless */}
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="h-6 w-6 opacity-70">
              <path d="M8 8a6 6 0 0 1 0 8" strokeLinecap="round" />
              <path d="M12 5.5a10 10 0 0 1 0 13" strokeLinecap="round" />
            </svg>
          </div>

          <div className="text-right">
            <p className="text-[12px] tracking-[1.4px] whitespace-nowrap text-white/80">
              •••• •••• •••• 4821
            </p>
            <p className="mt-1 text-[10px] tracking-[1.2px] whitespace-nowrap text-white/45">
              EMILIE MARTIN
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Product tile artwork                                               */
/* ------------------------------------------------------------------ */

export function TileArt({ variant }: { variant: 'baskets' | 'earn' | 'staking' | 'pay' }) {
  const base = 'h-full w-full'

  if (variant === 'baskets') {
    return (
      <svg viewBox="0 0 200 150" className={base} aria-hidden="true">
        <defs>
          <linearGradient id="art-basket" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#2A4A7A" />
            <stop offset="1" stopColor="#0C1222" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="118" rx="62" ry="10" fill="#000" opacity="0.35" />
        <path d="M46 62h108l-12 54a10 10 0 0 1-10 8H68a10 10 0 0 1-10-8L46 62Z" fill="url(#art-basket)" stroke="#4DB5FF" strokeOpacity="0.5" />
        <path d="M40 62h120" stroke="#92D1FF" strokeWidth="3" strokeLinecap="round" />
        <circle cx="78" cy="44" r="13" fill="#1199FA" />
        <circle cx="104" cy="36" r="13" fill="#00A68C" />
        <circle cx="126" cy="47" r="13" fill="#F7F9FA" opacity="0.85" />
      </svg>
    )
  }

  if (variant === 'earn') {
    return (
      <svg viewBox="0 0 200 150" className={base} aria-hidden="true">
        <defs>
          <linearGradient id="art-earn" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#EAF2FF" />
            <stop offset="1" stopColor="#8FB6E8" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="120" rx="52" ry="9" fill="#000" opacity="0.3" />
        <circle cx="100" cy="62" r="38" fill="url(#art-earn)" />
        <circle cx="100" cy="62" r="38" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" />
        <path d="M100 42v40M84 55h32" stroke="#0C1222" strokeWidth="7" strokeLinecap="round" />
        <path d="M72 100h56" stroke="#4DB5FF" strokeWidth="4" strokeLinecap="round" />
      </svg>
    )
  }

  if (variant === 'staking') {
    return (
      <svg viewBox="0 0 200 150" className={base} aria-hidden="true">
        <defs>
          <linearGradient id="art-stake" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#4DB5FF" />
            <stop offset="1" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="122" rx="48" ry="9" fill="#000" opacity="0.3" />
        <path d="M100 24 40 52v40c0 28 26 48 60 58 34-10 60-30 60-58V52l-60-28Z" fill="url(#art-stake)" />
        <rect x="82" y="72" width="36" height="28" rx="6" fill="#0C1222" opacity="0.85" />
        <path d="M90 72v-8a10 10 0 0 1 20 0v8" stroke="#0C1222" strokeWidth="6" fill="none" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 200 150" className={base} aria-hidden="true">
      <defs>
        <linearGradient id="art-pay" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#1199FA" />
          <stop offset="1" stopColor="#04274B" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="120" rx="56" ry="9" fill="#000" opacity="0.3" />
      <rect x="38" y="38" width="124" height="76" rx="14" fill="url(#art-pay)" transform="rotate(-8 100 76)" />
      <path d="M120 58a18 18 0 0 1 0 36" stroke="#F7F9FA" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M108 64a18 18 0 0 1 0 24" stroke="#F7F9FA" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Discover tile artwork                                              */
/* ------------------------------------------------------------------ */

export function DiscoverArt({ variant }: { variant: 'learn' | 'security' | 'ai' }) {
  if (variant === 'learn') {
    return (
      <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="art-learn" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#2B3E5C" />
            <stop offset="1" stopColor="#0C1222" />
          </linearGradient>
        </defs>
        <rect x="24" y="40" width="150" height="112" rx="8" fill="url(#art-learn)" stroke="#4DB5FF" strokeOpacity="0.35" />
        <rect x="52" y="28" width="150" height="112" rx="8" fill="#151D32" stroke="#4DB5FF" strokeOpacity="0.55" />
        <rect x="80" y="50" width="94" height="8" rx="4" fill="#92D1FF" opacity="0.75" />
        <rect x="80" y="70" width="120" height="6" rx="3" fill="#7B849B" />
        <rect x="80" y="86" width="104" height="6" rx="3" fill="#7B849B" />
        <rect x="80" y="102" width="72" height="6" rx="3" fill="#7B849B" />
      </svg>
    )
  }

  if (variant === 'security') {
    return (
      <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="art-sec" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#92D1FF" />
            <stop offset="1" stopColor="#0577DA" />
          </linearGradient>
        </defs>
        <circle cx="160" cy="92" r="62" fill="none" stroke="#4DB5FF" strokeOpacity="0.25" strokeWidth="14" />
        <path d="M160 44 206 62v32c0 26-19 43-46 52-27-9-46-26-46-52V62l46-18Z" fill="url(#art-sec)" />
        <path d="m143 92 12 12 22-24" stroke="#06101F" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="art-ai" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#00A68C" />
          <stop offset="1" stopColor="#04274B" />
        </linearGradient>
      </defs>
      <path
        d="M40 150 78 108l30 26 44-58 46 34 38-48"
        stroke="url(#art-ai)"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[
        [78, 108],
        [108, 134],
        [152, 76],
        [198, 110],
        [236, 62],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" fill="#F7F9FA" />
      ))}
    </svg>
  )
}
