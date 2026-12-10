import { useEffect, useState } from 'react'
import { HeatGame } from '../components/game/HeatGame'
import { AccountPanel } from '../components/game/AccountPanel'
import { SupportDock } from '../components/game/SupportDock'
import {
  describeAmount,
  fetchGameConfig,
  type GameConfig,
  type SessionState,
  type SymbolInfo,
} from '../lib/game-api'

const rules = [
  {
    title: '5 cylindres, 3 lignes',
    body: 'Chaque tour tire 15 cases. Les gains se calculent en « façons » : un symbole doit apparaître sur les cylindres 1, 2 et 3 minimum, et chaque cylindre multiplie le nombre de combinaisons.',
  },
  {
    title: 'La couronne',
    body: 'Le scatter paie n’importe où à partir de 3 occurrences (×10, ×25, ×100) et alimente la jauge de chaleur. Une couronne au-delà de 5 ne vaut pas plus, mais reste un scatter.',
  },
  {
    title: 'La chaleur',
    body: 'Un tour gagnant donne +1 de chaleur, un scatter en donne +1 de plus. La jauge se remplit jusqu’au maximum et se remet à zéro quand un super combo est utilisé.',
  },
  {
    title: 'La mise automatique',
    body: 'Vous ne choisissez pas la mise : elle est calculée par le serveur sur votre solde courant. Elle est réajustée à chaque tour, et c’est elle qui détermine l’échelle des gains.',
  },
  {
    title: 'Les séquences',
    body: 'Le jeu se joue en séquences : un nombre de tours est obligatoire. Une séquence terminée verse un profit proportionnel au solde, et tous les quelques séquences vous offre un super combo.',
  },
  {
    title: 'Les super combos',
    body: 'Jauge pleine, vous choisissez un palier : Mini, Minor, Major ou Grand. Un super combo engage votre solde de jeu et le porte dans le négatif du montant supplémentaire, qui s’affiche. Le profit du palier est versé en plus.',
  },
  {
    title: 'RTP mesuré',
    body: 'Le taux de retour au joueur du jeu de base est de 91,92 %, mesuré par simulation sur 3 millions de tours avec le même code que le jeu livré. Chaque palier de super combo a son propre RTP, plus volatil à mesure qu’il monte.',
  },
  {
    title: 'Vos protections',
    body: '18 ans minimum, transfert limité à 500 USDC par 24 h, rappel de session après 20 minutes, auto-exclusion disponible de 24 heures à 30 jours. Vos cryptos ne sont jamais affectées par une auto-exclusion.',
  },
  {
    title: 'Un emprunt ne finance jamais une partie',
    body: 'Le module est alimenté par votre portefeuille, pas par le crédit. Un super combo peut faire basculer le solde de jeu dans le négatif, mais il ne peut jamais devenir une dette, et le crédit que vous contractez ne peut pas servir à jouer.',
  },
]

export function GamePage() {
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [symbols, setSymbols] = useState<SymbolInfo[]>([])
  const [session, setSession] = useState<SessionState | null>(null)

  useEffect(() => {
    let alive = true
    fetchGameConfig()
      .then(({ config, symbols }) => {
        if (!alive) return
        setConfig(config)
        setSymbols(symbols)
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
              Cryptoloan Heat · 18+
            </p>
            <h1 className="text-balance mx-auto mt-4 max-w-[760px] text-[34px] leading-[1.1] font-semibold tracking-[-0.035em] text-primary sm:text-[52px]">
              Le jeu de hasard, avec des règles qui ne bougent pas
            </h1>
            <p className="text-balance mx-auto mt-5 max-w-[640px] text-[17px] leading-[26px] text-secondary sm:text-[20px] sm:leading-[29px]">
              5 cylindres, 3 lignes, des séquences obligatoires et un super combo à quatre paliers.
              Le RTP est mesuré et publié — et c&apos;est le serveur qui tire les cylindres.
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
            Votre compte de jeu
          </h2>
          <p className="mt-3 max-w-[640px] text-[15px] leading-[23px] text-secondary">
            Adresse de destination, mot de passe de retrait, demandes de retrait et de dépôt : tout
            se règle ici, en USDC, et chaque demande est traitée par le service client.
          </p>

          <div className="mt-8">
            <AccountPanel session={session} onSession={setSession} />
          </div>
        </div>
      </section>

      <section id="esprit" className="bg-ink-850 py-16 sm:py-20">
        <div className="container-content">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
            <div>
              <h2 className="text-balance max-w-[620px] text-[26px] leading-[1.2] font-semibold tracking-[-0.03em] text-primary sm:text-[34px]">
                L’esprit du jeu
              </h2>
              <p className="mt-4 max-w-[600px] text-[16px] leading-[24px] text-secondary">
                Cryptoloan Heat reprend la grammaire du slot classique — 5 cylindres, 3 lignes, des
                symboles qui s&apos;alignent — mais les symboles ne sont pas des fruits ni des 7 : ce
                sont les cryptos de la plateforme. BTC, ETH, SOL, CRO, DOGE, et une pierre muette qui
                occupe le reste de la grille.
              </p>
              <p className="mt-4 max-w-[600px] text-[16px] leading-[24px] text-secondary">
                Le paiement se fait en « façons » plutôt qu&apos;en lignes fixes : ce qui compte,
                c&apos;est le nombre de combinaisons possibles, pas un tracé de ligne. Chaque tour est
                donc indépendant du tour précédent, et la probabilité d&apos;un gain est constante.
              </p>
              <p className="mt-4 max-w-[600px] text-[16px] leading-[24px] text-secondary">
                Trois mécaniques s&apos;y ajoutent, qui n&apos;existent pas dans un slot classique : la{' '}
                <span className="font-semibold text-primary">séquence</span>, qui impose un nombre
                de tours et verse un profit à la fin ; la{' '}
                <span className="font-semibold text-primary">jauge de chaleur</span>, qui se remplit
                sur les tours gagnants ; et le{' '}
                <span className="font-semibold text-primary">super combo</span>, qui se déclenche à
                jauge pleine, engage votre solde et vous verse un profit. C&apos;est ce trio qui
                donne au jeu son rythme propre.
              </p>
              <p className="mt-4 max-w-[600px] text-[16px] leading-[24px] text-secondary">
                La mise n&apos;est jamais choisie : elle est calculée par le serveur sur votre solde
                courant. Vous choisissez en revanche le palier du super combo — Mini, Minor, Major
                ou Grand — et chaque palier a son propre profit, son propre risque et son propre
                RTP.
              </p>
            </div>

            <div className="rounded-[16px] border border-white/8 bg-ink-850 p-6">
              <h3 className="text-[16px] font-semibold text-primary">Table des symboles</h3>
              <p className="mt-1.5 text-[12px] leading-[17px] text-muted">
                Occurrence sur une case · gains pour 3, 4 et 5 symboles alignés
              </p>
              <ul className="mt-4 space-y-2.5">
                {symbols.map((symbol) => (
                  <li
                    key={symbol.id}
                    className="flex items-center justify-between gap-3 border-b border-white/6 pb-2.5 last:border-0 last:pb-0"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: symbol.color }}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-semibold text-primary">
                          {symbol.label}
                        </span>
                        {symbol.scatter && (
                          <span className="block text-[11px] text-muted">
                            Scatter, paie n&apos;importe où
                          </span>
                        )}
                        {!symbol.pays && (
                          <span className="block text-[11px] text-muted">Symbole neutre</span>
                        )}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[12px] text-secondary">
                        {symbol.pays
                          ? symbol.pays
                              .slice(0, 3)
                              .map((p) => `×${String(p).replace('.', ',')}`)
                              .join(' · ')
                          : '—'}
                      </span>
                      <span className="block text-[11px] text-muted">
                        {Math.round(symbol.p * 100)} % des cases
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {config && (
            <div className="mt-8 overflow-x-auto rounded-[16px] border border-white/8">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="bg-ink-800">
                    {[
                      'Palier',
                      'Profit versé',
                      'Mise engagée',
                      'RTP du tour',
                      'Solde au plus bas',
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-5 py-4 text-[12px] font-semibold tracking-[0.4px] text-secondary uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {config.combo.tiers.map((tier) => (
                    <tr key={tier.id} className="bg-ink-850">
                      <td className="px-5 py-4 text-[15px] font-semibold text-primary">
                        {tier.label}
                      </td>
                      <td className="px-5 py-4 text-[14px] font-semibold text-amber-300">
                        {describeAmount(tier.profit)}
                      </td>
                      <td className="px-5 py-4 text-[14px] text-secondary">
                        {describeAmount(tier.stake)} + {tier.extraStake} USDC
                      </td>
                      <td className="px-5 py-4 text-[14px] text-secondary">
                        {Math.round(tier.rtp * 100)} %
                      </td>
                      <td className="px-5 py-4 text-[14px] text-secondary">
                        −{tier.extraStake} USDC
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="bg-ink-850 px-5 py-4 text-[12px] leading-5 text-muted">
                Jauge requise : {config.combo.heatRequired}/{config.combo.heatRequired}. Un super
                combo engage votre solde de jeu et le porte dans le négatif du montant
                supplémentaire ; le profit du palier est versé en plus. Séquence :{' '}
                {config.sequence.spins} tours obligatoires, profit de fin de{' '}
                {describeAmount(config.sequence.bonus, 'mises')}, un super combo offert tous les{' '}
                {config.sequence.comboCreditEvery} séquences. Mise automatique :{' '}
                {describeAmount(config.stake)}.
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="regles" className="bg-ink-900 py-16 sm:py-20 lg:py-24">
        <div className="container-content">
          <h2 className="text-balance max-w-[620px] text-[26px] leading-[1.2] font-semibold tracking-[-0.03em] text-primary sm:text-[34px]">
            Règles et probabilités
          </h2>

          <div className="mt-8 grid gap-px overflow-hidden rounded-[16px] border border-white/8 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
            {rules.map((rule) => (
              <div key={rule.title} className="bg-ink-850 p-6">
                <h3 className="text-[17px] leading-[23px] font-semibold text-primary">
                  {rule.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[21px] text-secondary">{rule.body}</p>
              </div>
            ))}
          </div>

          {config && config.support.channels.length > 0 && (
            <div className="mt-8 rounded-[16px] border border-white/8 bg-ink-850 p-6">
              <h3 className="text-[17px] leading-[23px] font-semibold text-primary">
                Nous joindre
              </h3>
              <p className="mt-2 text-[14px] leading-[21px] text-secondary">
                Une question sur un super combo, un retrait ou un dépôt ? Le service client répond
                par messagerie, WhatsApp, Telegram, Signal ou e-mail.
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
