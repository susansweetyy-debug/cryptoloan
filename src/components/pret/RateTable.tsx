import { COLLATERALS, LOAN_LIMITS } from '../../data/loan'
import { aprFor, dynamicLtv } from '../../lib/loan'
import { formatUsdc, formatPercent } from '../../lib/format'

export function RateTable() {
  return (
    <section id="taux" className="bg-ink-900 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-content">
        <h2 className="text-balance max-w-[640px] text-[28px] leading-[1.18] font-semibold tracking-[-0.03em] text-primary sm:text-[38px]">
          Grille de taux et de garantie
        </h2>
        <p className="mt-4 max-w-[620px] text-[16px] leading-[24px] text-secondary">
          Le taux dépend de la durée et du collatéral. Le ratio de garantie maximal baisse quand
          l&apos;actif est plus volatil.
        </p>

        <div className="mt-8 overflow-x-auto rounded-[16px] border border-white/8">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-ink-800">
                {['Collatéral', 'Prix indicatif', 'LTV max', 'Seuil', 'APR 12 mois', 'APR 36 mois'].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-5 py-4 text-[12px] font-semibold tracking-[0.4px] text-secondary uppercase"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {COLLATERALS.map((c, i) => (
                <tr
                  key={c.symbol}
                  className={`bg-ink-850 ${i < COLLATERALS.length - 1 ? 'border-b border-white/8' : ''}`}
                >
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="text-[15px] font-semibold text-primary">{c.name}</span>
                      <span className="text-[12px] text-muted">{c.symbol}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[14px] text-secondary">
                    {formatUsdc(c.priceUsdc)}
                  </td>
                  <td className="px-5 py-4 text-[14px] font-semibold text-positive">
                    {formatPercent(dynamicLtv(c), 0)}
                  </td>
                  <td className="px-5 py-4 text-[14px] font-semibold text-negative">
                    {formatPercent(c.liquidationLtv, 0)}
                  </td>
                  <td className="px-5 py-4 text-[14px] text-primary">
                    {formatPercent(aprFor(c, 12))}
                  </td>
                  <td className="px-5 py-4 text-[14px] text-primary">
                    {formatPercent(aprFor(c, 36))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[12px] leading-5 text-muted">
          Montants de {formatUsdc(LOAN_LIMITS.minAmountUsdc)} à{' '}
          {formatUsdc(LOAN_LIMITS.maxAmountUsdc)}, durées de {LOAN_LIMITS.minMonths} à{' '}
          {LOAN_LIMITS.maxMonths} mois. Intérêts simples, aucun frais de dossier, aucune pénalité
          de remboursement anticipé. Le taux affiché est nominal, hors intégration éventuelle de
          frais de réseau.
        </p>
      </div>
    </section>
  )
}
