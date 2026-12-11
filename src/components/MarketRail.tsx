import { useRef, useState } from 'react'
import { Sparkline } from './Mockups'
import { trending, topMovers, type Coin } from '../data/market'
import { useT } from '../i18n'

const coinColors: Record<string, string> = {
  BTC: '#F7931A',
  ETH: '#627EEA',
  CRO: '#0052FF',
  SOL: '#14F195',
  XRP: '#23292F',
  DOGE: '#C2A633',
  LTC: '#345D9D',
  XLM: '#E1E6EB',
  SHIB: '#FFA409',
  PEPE: '#3D8130',
  PENGU: '#5FC2FF',
  TRUMP: '#C89B50',
}

function CoinCard({ coin }: { coin: Coin }) {
  const positive = coin.change >= 0

  return (
    <article className="group relative flex h-[300px] w-[268px] shrink-0 flex-col overflow-hidden rounded-[16px] bg-ink-850 p-5 transition-colors duration-300 hover:bg-ink-800 sm:w-[300px]">
      <div className="flex items-center gap-2.5">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold text-white"
          style={{ backgroundColor: coinColors[coin.symbol] ?? '#232C3C' }}
        >
          {coin.symbol.slice(0, 1)}
        </span>
        <div>
          <p className="text-[16px] leading-[20px] font-semibold text-primary">{coin.name}</p>
          <p className="text-[13px] leading-[16px] text-secondary">{coin.symbol}</p>
        </div>
      </div>

      <div className="mt-auto">
        <div className="mb-4 flex items-end justify-end">
          <Sparkline series={coin.series} positive={positive} width={252} height={92} strokeWidth={2.25} />
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[19px] leading-[24px] font-semibold tracking-[-0.02em] text-primary">
              {coin.price}
            </p>
            <p className="mt-0.5 text-[14px] leading-[18px] font-medium">
              <span className={positive ? 'text-positive' : 'text-negative'}>
                {positive ? '+' : ''}
                {coin.change.toFixed(2)}%
              </span>
              <span className="text-secondary"> 24H</span>
            </p>
          </div>

          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-secondary transition-colors group-hover:border-brand/50 group-hover:text-brand-light">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  )
}

export function MarketRail() {
  const [tab, setTab] = useState<'trending' | 'movers'>('trending')
  const railRef = useRef<HTMLDivElement>(null)
  const t = useT()

  const list = tab === 'trending' ? trending : topMovers

  const scrollBy = (dir: 1 | -1) => {
    const el = railRef.current
    if (!el) return
    el.scrollBy({ left: dir * 320, behavior: 'smooth' })
  }

  return (
    <section id="marches" className="relative bg-ink-900 py-16 sm:py-20 lg:py-24">
      <div className="container-content">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="text-balance max-w-[640px] text-[28px] leading-[1.2] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
              {t('home.market.title')}
            </h2>
            <p className="mt-3 max-w-[560px] text-[15px] leading-[22px] text-secondary sm:text-[17px]">
              {t('home.market.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollBy(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-secondary transition-colors hover:border-white/30 hover:text-primary"
              aria-label={t('home.market.scrollLeft')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={() => scrollBy(1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-secondary transition-colors hover:border-white/30 hover:text-primary"
              aria-label={t('home.market.scrollRight')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        {/* tabs */}
        <div className="mt-8 flex gap-1.5">
          {(
            [
              { id: 'trending', labelKey: 'home.market.tab.trending' },
              { id: 'movers', labelKey: 'home.market.tab.movers' },
            ] as const
          ).map((tabItem) => (
            <button
              key={tabItem.id}
              onClick={() => setTab(tabItem.id)}
              className={`rounded-[24px] px-4 py-2 text-[14px] font-semibold transition-colors ${
                tab === tabItem.id
                  ? 'bg-brand text-primary'
                  : 'border border-white/10 text-secondary hover:text-primary'
              }`}
            >
              {t(tabItem.labelKey)}
            </button>
          ))}
        </div>

        {/* rail */}
        <div
          ref={railRef}
          className="no-scrollbar mt-6 flex gap-4 overflow-x-auto scroll-smooth pb-2"
        >
          {list.map((coin) => (
            <CoinCard key={coin.symbol} coin={coin} />
          ))}
        </div>

        <a
          href="#marches"
          className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-light transition-colors hover:text-primary"
        >
          {t('home.market.link')}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </section>
  )
}
