# Module « Cryptoloan Heat »

Jeu de casino à mise réelle : 5 cylindres × 3 lignes, gains en « façons », jauge de chaleur,
séquences obligatoires et super combo à quatre paliers. C'est le seul module de gamification de la
plateforme.

Tout est libellé en **USDC** : le joueur joue avec ses stablecoins, les mises sont en USDC, et le
solde de jeu est alimenté par transfert depuis le portefeuille.

> **Toute l'arbitrage est côté serveur.** Le front ne reçoit que l'état du jeu et la configuration
> publique dont il a besoin pour l'affichage. Le RNG, les soldes, les mises, les profits, les
> séquences et les crédits de super combo sont calculés dans `server/src/game/`.

## L'esprit du jeu

La grammaire est celle du slot classique — 5 cylindres, 3 lignes, des symboles qui s'alignent —
mais les symboles ne sont pas des fruits ni des 7 : ce sont les cryptos de la plateforme.

| Symbole | Occurrence / case | Gains 3 / 4 / 5 alignés | Rôle |
| --- | --- | --- | --- |
| Pierre | 40 % | — | Symbole neutre, occupe le reste de la grille |
| CRO | 18 % | ×0,5 · ×1,2 · ×4,5 | Fréquent, faible gain |
| DOGE | 15 % | ×0,7 · ×1,6 · ×7,5 | |
| SOL | 11 % | ×1 · ×2,2 · ×10 | |
| ETH | 8 % | ×1,2 · ×3 · ×15 | |
| BTC | 5 % | ×1,5 · ×4 · ×20 | Rare, fort |
| Couronne | 3 % | ×10 → ×1000 | Scatter : paie n'importe où, alimente la chaleur |

Le paiement se fait en « façons » et non en lignes fixes : ce qui compte est le nombre de
combinaisons possibles, pas un tracé de ligne. Chaque tour est indépendant du suivant, et la
probabilité de gain est constante.

## Les quatre règles du jeu

### 1. La mise est automatique

Le joueur ne choisit **jamais** sa mise. Elle est calculée par le serveur, à chaque tour, selon une
règle pilotée depuis l'administration :

| Mode | Mise | Mise automatique |
| --- | --- | --- |
| `percent` | part du solde | 55 % du solde par défaut |
| `fixed` | montant USDC | 25 USDC par défaut |

### 2. La chaleur

Un tour gagnant donne +1 de chaleur, un scatter en donne +1 de plus. La jauge se remplit jusqu'à 5
et se remet à zéro quand un super combo est utilisé : impossible d'accumuler la jauge puis de la
déployer sur un palier choisi au hasard.

### 3. Les séquences obligatoires

Une séquence fait 20 tours : on ne peut pas l'interrompre. À la fin, un **profit de fin de
séquence** est versé — expressed en part des mises de la séquence, ou en montant fixe, selon le
réglage de l'administration. Tous les 3 séquences terminées, un **super combo offert** est crédité.

### 4. Le super combo

À jauge pleine, le joueur choisit un palier : **Mini**, **Minor**, **Major** ou **Grand**.

- **Mise** : part du solde ou montant fixe — par défaut la totalité du solde — **plus le montant
  supplémentaire** du palier (25 / 75 / 200 / 500 USDC). C'est ce montant qui porte le solde dans
  le négatif, et c'est lui que le joueur voit à l'écran.
- **Profit** : part de la mise engagée (5 % / 10 % / 25 % / 50 %). La mise engageant le solde, le
  profit vaut 5 % à 50 % du solde.
- **RTP du tour** : chaque palier a le sien (95 % / 90 % / 75 % / 50 %). Le palier le plus élevé
  est donc le plus volatil.

Un combo **offert** par l'administration dispense de la mise : le joueur conserve le profit et les
gains du tour.

### Pourquoi le profit est-il exprimé en part de la mise ?

Parce que c'est la seule règle qui reste **bornée**, quels que soient les réglages. Un profit
proportionnel au solde, payé par un tour dont le RTP est lui aussi proportionnel, ferait croître
le solde indéfiniment. En liant le profit à la mise engagée, le RTP visé du palier peut être fixé
tel quel : le palier est alors neutre en espérance, et l'administration garde la main sur les
deux leviers (mise engagée et profit).

## Le RTP mesuré

Le RTP n'est pas une estimation : il est mesuré par le **même code que celui du jeu livré**
(`server/src/game/math.ts` et `server/src/game/config.ts`, importés tels quels par le script).

```bash
node scripts/rtp.ts 3000000
```

| Indicateur | Valeur |
| --- | --- |
| RTP de base (table de gains) | **91,92 %** |
| Taux de gain | 19,1 % des tours |
| Écart-type | 4,2 |
| Gain maximal | ×1000 la mise |
| Scatter ≥ 3 | 0,95 % des tours |

Le RTP effectif par palier (mesuré à solde de référence constant de 500 USDC, séquences
obligatoires, profits de palier et de fin de séquence) est publié par le script à chaque exécution :

| Palier | RTP du tour | Profit versé | RTP effectif de la partie |
| --- | --- | --- | --- |
| Sans super combo | 91,92 % | — | **93,31 %** |
| Mini | 95 % | 5 % | **93,65 %** |
| Minor | 90 % | 10 % | **94,54 %** |
| Major | 75 % | 25 % | **94,66 %** |
| Grand | 50 % | 50 % | **94,97 %** |

Chaque palier est **neutre en espérance** : son profit compense exactement la marge du RTP visé,
le joueur engageant son solde à chaque combo. Le RTP de la partie monte avec l'usage des combos
parce que les tours de combo (100 % du solde engagé) rapportent davantage que les tours simples
(55 % du solde engagé).

> Le RTP est mesuré **à solde de référence constant** : la mise automatique étant proportionnelle
> au solde, un solde qui varie transforme la mesure en marche aléatoire non reproductible. Une
> session réelle (solde variable) est simulée à côté, à titre de diagnostic : elle donne un RTP
> observé plus bas (82 % à 88 %), l'écart venant des jackpots rares qui pèsent lourd dans un
> rapport de sommes.

## Plafonds et protections

| Protection | Mise en œuvre | Côté |
| --- | --- | --- |
| 18 ans minimum | Écran d'entrée, confirmation enregistrée en session | serveur |
| Plafond de transfert | 500 USDC par 24 h glissantes, remis à zéro chaque jour | serveur |
| Plafond de gain | aucun par défaut (`maxWin = 0`) ; activable en USDC ou en part du solde | serveur |
| Profondeur de solde négatif | 2 000 USDC | serveur |
| Rappel de session | Signal de pause après 20 minutes de jeu | front |
| Auto-exclusion | 24 h / 7 j / 30 j, immédiate ; les cryptos ne sont pas affectées | serveur |
| RTP publié | affiché dans l'interface et dans les règles | front |

## Leviers d'administration

Tout se règle à chaud, sans redéploiement. La clé `x-admin-key` protège l'espace d'administration.

| Route | Effet |
| --- | --- |
| `GET /api/game/config` | configuration publique (ce que le front affiche) |
| `GET /api/admin/game/config` | configuration complète, y compris l'administration |
| `PATCH /api/admin/game/config` | modifie mise, paliers, profits, séquences, plafonds |
| `POST /api/admin/game/grant-combo` | offre un super combo à un joueur |

Exemple — rendre le palier Grand plus généreux et raccourcir les séquences :

```jsonc
// PATCH /api/admin/game/config
{
  "sequence": { "spins": 12, "bonus": { "mode": "percent", "percent": 0.03 } },
  "combo": {
    "tiers": [
      {
        "id": "grand",
        "profit": { "mode": "percent", "percent": 0.6, "fixed": 0 },
        "rtp": 0.4
      }
    ]
  }
}
```

Les paliers se fusionnent **par identifiant** : `id: "grand"` ne modifie que le palier Grand, les
autres restent intacts. Pour changer la mise automatique en montant fixe :

```jsonc
{ "stake": { "mode": "fixed", "percent": 0.55, "fixed": 25 } }
```

La même configuration peut être posée au démarrage via la variable d'environnement
`GAME_CONFIG_JSON` (JSON complet ou partiel).

### Garde-fous

`updateConfig()` refuse les valeurs incohérentes : parts bornées (la mise automatique ne peut pas
dépasser 200 % du solde), profit non négatif, RTP de palier ramené dans [0 ; 1], nombre de tours
≥ 1, paliers non vides, identifiants de palier inconnus ignorés.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `server/src/game/math.ts` | Cœur mathématique pur (table de symboles, RNG, façons, RTP de référence) |
| `server/src/game/config.ts` | Configuration : mise automatique, paliers, profits, séquences, plafonds |
| `server/src/game/engine.ts` | Règles du jeu : tours, combos, séquences, transferts, auto-exclusion |
| `server/src/game/sessions.ts` | Sessions en mémoire (à brancher sur Supabase pour le multi-instance) |
| `server/src/game/routes.ts` | Routes `/api/game/*` et `/api/admin/*` |
| `src/lib/game-api.ts` | Client typé du jeu côté front |
| `src/components/game/HeatGame.tsx` | Interface du jeu (grille, portefeuille, jauge, paliers) |
| `src/pages/GamePage.tsx` | Esprit du jeu, table des symboles, règles et probabilités |
| `scripts/rtp.ts` | Mesure reproductible du RTP de base et du RTP effectif par palier |

## Limites connues

- Les sessions vivent en mémoire : un déploiement multi-instance doit les persister (Supabase).
- La mise automatique étant proportionnelle au solde, le solde du joueur évolue de façon
  multiplicative : les jackpots rares le font bondir, et le RTP observé sur une session réelle
  (82 % à 88 %) est inférieur au RTP mesuré à solde de référence (93 % à 95 %). C'est le
  comportement attendu d'un jeu à forte variance, pas une erreur de calcul.
- Le plafond de gain est désactivé par défaut : l'exposition de la plateforme par tour suit alors
  la table (×1000 la mise). Activer `limits.maxWin` la borne, au prix d'un RTP plus bas pour les
  joueurs les plus fortunés.
