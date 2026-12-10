# Cryptoloan

Plateforme de prêt crypto. **Étape 1 — reproduction du design de Crypto.com**, rebaptisée
Cryptoloan.

## Stack

| Couche | Technologie | Hébergement |
| --- | --- | --- |
| Front-end | Vite + React 18 + TypeScript + Tailwind CSS v4 | **Vercel** |
| API | Node 22 + Express + TypeScript | **Render** |
| Base de données / Auth | PostgreSQL + Auth + RLS | **Supabase** |
| Domaine | `cryptoloan.it.com` | DNS it.com → Vercel |

## Arborescence

```
Cryptoloan/
├── index.html              # entry Vite
├── vercel.json             # build + rewrites (/api/* → Render) + cache assets
├── render.yaml             # blueprint du service API (Render)
├── src/
│   ├── components/         # une section = un composant
│   │   ├── ui/             # Button, Section (design system)
│   │   ├── game/           # HeatGame (module Cryptoloan Heat)
│   │   ├── pret/           # LoanHero, LoanSimulator, LoanWizard, LoanSummary, RateTable…
│   │   ├── Mockups.tsx     # laptop, phone, carte de paiement, sparklines, illustrations
│   │   ├── Brand.tsx       # logo Cryptoloan (SVG inline)
│   │   └── …               # Header, Hero, MarketRail, Faq, Footer…
│   ├── data/               # contenu et données de marché (mockés)
│   ├── lib/                # client Supabase (auth) + client HTTP API
│   │   ├── game-api.ts     # client typé du jeu (état serveur, actions)
│   │   ├── loan-api.ts     # client typé du module de prêt
│   │   └── format.ts       # formatage USDC / tokens / pourcentages
│   └── index.css           # tokens de design (@theme Tailwind v4)
├── server/                 # API Render (dossier `server/`, jamais `api/` :
│                           #   Vercel traiterait `api/` comme des fonctions)
│   └── src/
│       ├── index.ts        # Express + CORS + helmet
│       ├── env.ts          # validation zod des variables d'environnement
│       ├── supabase.ts     # client service-role
│       ├── game/           # moteur du jeu : math, config, moteur, sessions, routes
│       └── loan/           # module de prêt : grille, demandes, documents, routes
├── public/                 # favicon
├── scripts/
│   ├── rtp.ts              # mesure reproductible du RTP du jeu
│   └── check-loan-grid.mjs # garde-fou : la grille front et la grille serveur concordent
└── docs/
    ├── loan-journey.md     # spec du parcours de prêt (étape 2)
    ├── loan-workflow.md    # circuit de demande de prêt : états, API, back-office
    └── game-module.md      # module Cryptoloan Heat : mécanique, RTP, conformité
```

## Démarrage local

```bash
npm install
npm run dev          # front sur http://localhost:5173
```

API en local :

```bash
cd server
npm install
cp .env.example .env   # renseigné depuis le dashboard Supabase
npm run dev            # API sur http://localhost:8080
```

Variables d'environnement : voir [`.env.example`](./.env.example).

## Déploiement

La procédure complète — push GitHub, Blueprint Render, import Vercel, DNS
`it.com`, ordre de vérification et emplacement des clés d'API — est dans
[`docs/deploiement.md`](./docs/deploiement.md).

### 1. Supabase

1. Créer un projet sur [supabase.com](https://supabase.com).
2. Dans **API Settings**, relever `Project URL`, `anon key` et `service_role key`.
3. Activer l'authentification (e-mail magic link / OAuth) et appliquer les policies RLS
   avant d'ouvrir l'API au public.
4. Créer une table `healthcheck` (`id uuid primary key default gen_random_uuid()`) —
   l'endpoint `/health` de l'API la sonde.

### 2. Render (API)

1. Push le repo sur GitHub.
2. Dans Render : **New → Blueprint**, sélectionne le repo — `render.yaml` est détecté
   automatiquement.
3. Renseigne les variables marquées `sync: false` :
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, `ALLOWED_ORIGINS`.
4. Le service devient disponible sur `https://cryptoloan-api.onrender.com`.
   ⚠️ Sur le plan gratuit, le service s'endort après 15 min d'inactivité et se réveille
   au premier appel (~50 s de latence). Passer en plan payant avant la mise en prod.

### 3. Vercel (front)

1. Dans Vercel : **Add New → Project**, importe le repo (framework détecté : Vite).
2. `vercel.json` gère le build (`npm run build` → `dist`), le cache des assets et le
   rewrite `/(.*)` → `/index.html` pour le routage côté client.
3. Les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` sont à ajouter dans
   **Settings → Environment Variables** (elles sont inlinées à la build).

### 4. Domaine `cryptoloan.it.com`

1. **Vercel** → Project → **Settings → Domains** → ajouter `cryptoloan.it.com`.
   Vercel affiche les enregistrements DNS à créer (A + CNAME `www`, parfois un TXT
   `_vercel` de vérification) — copie exactement les valeurs affichées.
2. **Panneau it.com** → DNS de ton sous-domaine → créer les mêmes enregistrements :
   - `A` `@` → l'IP affichée par Vercel (`76.76.21.21` en général)
   - `CNAME` `www` → `cname.vercel-dns.com`
   - `CNAME` `api` → `cryptoloan-api.onrender.com` (optionnel, pour un accès direct
     à l'API hors du proxy Vercel)
3. Attends la propagation (5 min à 24 h), puis coche le domaine dans Vercel.

### Route des appels API

Le navigateur appelle `/api/...` sur `cryptoloan.it.com`. Vercel relaie vers Render :

```
cryptoloan.it.com/api/loan/quote
  → rewrite Vercel
  → cryptoloan-api.onrender.com/api/loan/quote
```

Un seul domaine est donc exposé au navigateur, et le CORS est déjà couvert par la
configuration `ALLOWED_ORIGINS` côté Render.

## Modules

| Route | Contenu |
| --- | --- |
| `/` | Accueil — reproduction du design Crypto.com, marque Cryptoloan |
| `/pret` | Parcours de prêt : simulateur, collatéraux, LTV, seuil de liquidation |
| `/pret/demande` | **Demande de prêt** — formulaire en cinq étapes, ligne « Prêt », suivi du dossier |
| `/admin` | Back-office : demandes de prêt (décision, pièces), dépôts et retraits en attente |
| `/jeux` | **Cryptoloan Heat** — jeu de casino à mise réelle, RTP mesuré 91,92 % |

Le module de tâches rémunérées a été retiré : la plateforme ne porte qu'un seul module de
gamification, pour ne pas surcharger le produit.

`Cryptoloan Heat` est un jeu de casino à mise réelle, libellé en USDC : **mise automatique**
(part du solde ou montant fixé par l'administration), séquences obligatoires, jauge de chaleur et
super combo à quatre paliers. Le joueur ne choisit ni sa mise ni le détail du palier : il choisit
*quand* déclencher un combo et *lequel*. Toute la logique d'arbitrage — RNG, soldes, profits,
séquences, crédits offerts — vit côté serveur ; le front n'affiche que l'état reçu. L'esprit du
jeu, la table des symboles, les leviers d'administration et les protections sont détaillés dans
[`docs/game-module.md`](./docs/game-module.md).

Le RTP publié n'est pas estimé : il est mesuré par le code du jeu lui-même.

```bash
node scripts/rtp.ts 3000000   # → RTP de base 91,92 %, + RTP effectif par palier
```

## Module de prêt

Le circuit de demande est **entièrement piloté par le serveur** : le client remplit un
formulaire en cinq étapes et confirme, l'administration décide (approuver, refuser, ou
demander une pièce supplémentaire), le client dépose ses pièces, puis le prêt est crédité
mais **gelé**. Le retrait ne s'ouvre qu'une fois la **garantie** constituée : le collatéral
bloqué vaut montant du prêt / LTV de l'actif.

Deux notions à ne pas confondre : l'**APR** est l'intérêt annuel payé sur le capital
emprunté (6,9 % → 14,5 %) ; la **garantie** n'est pas un frais, c'est le collatéral du client,
qui lui est restitué au remboursement.

Le circuit complet, les états, les endpoints joueur et administration, et le back-office
`/admin` sont détaillés dans [`docs/loan-workflow.md`](./docs/loan-workflow.md).

La grille de prêt existe à deux endroits — `src/data/loan.ts` (affichage) et
`server/src/loan/grid.ts` (calculs serveur, qui font foi). Un garde-fou vérifie qu'elles ne
divergent pas :

```bash
node scripts/check-loan-grid.mjs
```

## Unité de référence

Cryptoloan est une plateforme crypto : l'unité de compte est le **USDC**, un stablecoin, et non
une devise fiduciaire. Les prix de marché, les montants empruntés, les soldes de jeu et les frais
sont tous exprimés en USDC. Aucun rail bancaire (SEPA, virement, IBAN) n'apparaît dans le produit :
tout passe par on-chain.

## Design system

Les tokens sont dans [`src/index.css`](./src/index.css) (`@theme` Tailwind v4).

- **Surfaces** : `#080D1B` (en-tête), `#0B1426` (cartes), `#151D32` (cartes survolées)
- **Bordures** : `#212532`, `rgba(255,255,255,0.10)`
- **Typographie** : `#F7F9FA` (primaire), `#A0A9BE` (secondaire), `#7B849B` (atténué)
- **Marque** : `#1199FA`, `#92D1FF` (survol), `#4DB5FF` (liens)
- **Sémantique** : `#00A68C` (hausse), `#E0485C` (baisse)
- **Typo** : Inter (variable), chargée depuis Google Fonts

## Feuille de route

- [x] Étape 1 — reproduction du design Crypto.com (page d'accueil complète, marque Cryptoloan)
- [x] Étape 2 — parcours de prêt (voir [`docs/loan-journey.md`](./docs/loan-journey.md))
- [x] Module Cryptoloan Heat — jeu à mise réelle en USDC, RTP mesuré (voir [`docs/game-module.md`](./docs/game-module.md))
- [ ] Étape 3 — back-office (demandes, underwriting, remboursements)
