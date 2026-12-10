# Étape 2 — Parcours de prêt Cryptoloan

Inspiré de la structure de [60monthloans.com](https://www.60monthloans.com) (analysée le
10/12/2026), transposé au crédit adossé à des cryptos, et habillé avec le design system
Cryptoloan (cf. `src/index.css`).

---

## 1. Ce que reprend le parcours 60monthloans

| Bloc 60monthloans | Rôle | Adaptation Cryptoloan |
| --- | --- | --- |
| Hero « Financing For All Your Needs » | Montant + durée + CTA + réassurance | « Prêts crypto de X à Y USDC, sur N à M mois » |
| « Applying will not affect your credit score » | Réassurance sous le CTA | « Sans impact sur votre score de crédit · Sans engagement » |
| Bandeau Trustpilot | Preuve sociale immédiate | Note 4,9/5 + bandeau technique |
| « Fast and Flexible Personal Loans » | 3 piliers Simple / Secure / Speedy | Simple / Sécurisé / Rapide |
| « What people Say About Us » | Avis + Trustpilot + BBB | Avis clients |
| « Top Reasons People Lend with us » | 6 cas d'usage | 6 motifs d'emprunt |
| Blog | Contenu & SEO | Idem |
| FAQ (toggle) | Objections | Idem, enrichie côté crypto |
| CTA final | Clôture | « Demandez votre prêt aujourd'hui » |
| Footer + bloc légal | Mentions | Idem + coordonnées de l'établissement |

**Ce qu'on ne reprend pas** : le carousel de 2 slides identiques, le Bootstrap/Porto
(look daté), les icônes illustrées, et le gabarit « Apply Now » qui mène à une page
d'impression trackée.

---

## 2. Structure de la page loan

### 2.1 Hero

```
Eyebrow   Prêt crypto
H1        Le crédit que vos cryptos financent
Sous-titre  Prêts de 1 000 à 250 000 USDC, sur 6 à 36 mois, sans toucher à vos actifs.
CTA        [ Demander un prêt ]   → /pret/simulation
Réassurance Sans engagement · Sans impact sur votre score · Décaissement sous 24 h
Visuel     Simulateur de prêt (montant / durée / collatéral)
```

Le simulateur est le cœur de la page — il doit être au-dessus de la ligne de flottaison.
Aperçu live : mensualité, APR, coût total du crédit, ratio de garantie (LTV), seuil de
liquidation.

### 2.2 Bandeau de confiance

Note 4,9/5 (82 431 avis) · Chiffrement AES-256 · Garde des actifs chez un tiers de confiance ·
Marchés ouverts 24/7 · Statut disponible en continu

### 2.3 Trois piliers

| Pilier | Titre | Texte |
| --- | --- | --- |
| Simple | Simple | Demande 100 % en ligne, sur mobile ou sur ordinateur, en 5 à 10 minutes |
| Sécurisé | Sécurisé | Données chiffrées, actifs isolés, retraits soumis à authentification forte |
| Rapide | Rapide | Décision sous 1 à 2 jours ouvrés, fonds virés le jour ouvré suivant |

### 2.4 Avis clients

3 témoignages + note globale + lien vers la page avis complète. *(Identique au bloc
« What people Say About Us » de la référence.)*

### 2.5 Six motifs d'emprunt

Reprise des 6 cartes de la référence, traduites :

1. **Consolider un crédit** — Remplacez un prêt plus cher par un taux unique, sans intérêts composés.
2. **Réparation auto** — Gardez la route, pas votre trésorerie.
3. **Dépense d'urgence** — L'imprévu est prévu.
4. **Travaux** — Rénovation, équipement : financez ce qui compte.
5. **Événement de vie** — Mariage, déménagement : un peu d'air.
6. **Frais médicaux** — Les accidents arrivent, soyez traité.

### 2.6 Comment ça marche

4 étapes, qui n'existent pas dans la référence mais sont indispensables pour un prêt crypto :

1. **Connectez votre wallet** — une adresse, un wallet, sans dossier bancaire.
2. **Déposez vos cryptos** — BTC, ETH, CRO… la garde reste votre choix.
3. **Choisissez montant et durée** — taux et mensualités affichés avant confirmation.
4. **Recevez vos fonds** — stablecoins ou crypto envoyés on-chain sous 24 h.

### 2.7 Sécurité du collatéral

Bloc dédié (le pendant crypto du « No Collateral Needed » de la référence, qu'on ne peut
pas reprendre littéralement) :

- Ratio de garantie initial (LTV) par actif
- Seuil de liquidation et avertissement avant liquidation
- Ajout de collatéral à tout moment
- Liquidations automatiques pilotées par un oracle de prix

### 2.8 Grille de taux

Tableau : actif de collatéral × durée → APR min / max, LTV max, durée max.
(Les valeurs réelles restent à confirmer — voir §5.)

### 2.9 Blog

3 articleslatest mis en avant + lien vers le blog complet.

### 2.10 FAQ

Accordeon, reprise des 5 questions de la référence + les 6 questions déjà écrites dans la
FAQ de l'accueil (`src/data/content.ts`).

### 2.11 CTA final

```
H3        Demandez votre prêt aujourd'hui
Sous-titre  Vos cryptos restent sous votre contrôle. Aucun frais de remboursement anticipé.
CTA        [ Commencer ma demande ]
```

### 2.12 Footer + mentions légales

Bloc d'identification de l'établissement (raison sociale, siège, n° RCS,capital social,
directeur de publication, contact), comme sur la référence, plus le lien vers les CGU
particuliers.

> **En attente de décision.** L'identité de l'établissement n'est pas arrêtée : le bloc
> mentions légales est donc **masqué** dans `src/components/Footer.tsx` (le copyright et les
> liens de navigation restent visibles). Il sera réinséré à l'emplacement balisé, avec le
> texte réglementaire, dès que la raison sociale, le siège, l'immatriculation et le
> directeur de publication seront communiqués.

---

## 3. Modèle de données (Supabase)

```sql
-- Table principale du domaine prêt
create table loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  collateral_asset text not null,          -- 'BTC', 'ETH', 'CRO'
  collateral_amount numeric(36,18) not null,
  collateral_value_usdc numeric(18,2) not null,
  principal_usdc numeric(18,2) not null,
  apr numeric(6,3) not null,
  term_months int not null,
  monthly_payment_usdc numeric(18,2) not null,
  ltv numeric(5,2) not null,
  liquidation_threshold numeric(5,2) not null,
  status text not null default 'draft',    -- draft|submitted|review|approved|funded|active|repaid|liquidated|rejected
  created_at timestamptz not null default now()
);
```

À prévoir ensuite : `loan_events` (historique d'état), `repayments`, `rate_sheets`
(grille de taux par actif et durée), `collateral_valuation` (snapshot de prix + LTV).

RLS : l'utilisateur ne lit que ses propres lignes ; l'API (service role) est le seul
écrivain privilégié.

---

## 4. Endpoints API (Render)

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/health` | Sonde Render + état Supabase |
| POST | `/api/loan/quote` | Simulation : montant + durée + collatéral → mensualité, APR, LTV, liquidation |
| GET | `/api/loan/rates` | Grille de taux par actif et durée |
| POST | `/api/loan` | Création d'une demande (JWT requis) |
| GET | `/api/loan` | Liste des prêts de l'utilisateur |
| GET | `/api/loan/:id` | Détail d'un prêt |
| POST | `/api/loan/:id/collateral` | Ajout de collatéral |
| POST | `/api/loan/:id/repay` | Remboursement (total ou partiel) |

La simulation (`/quote`) est publique et ne touche pas la base : c'est elle qui alimente le
simulateur du hero.

---

## 5. Paramètres validés

Ces paramètres ne sont pas devinables : ils sont validés et regroupés dans une source unique,
`src/data/loan.ts` (le simulateur, la grille de taux et le hero lisent le même fichier).

| # | Paramètre | Décision |
| --- | --- | --- |
| 1 | **Montants** | 1 000 – 250 000 USDC |
| 2 | **Durées** | 6 – 36 mois (presets 6 / 12 / 24 / 36) |
| 3 | **Collatéraux** | BTC, ETH, SOL, CRO, USDC, USDT |
| 4 | **Taux** | APR de 6,9 % à 14,5 %, interpolé sur la durée (min = durée courte, max = 36 mois) |
| 5 | **LTV et seuil** | LTV de base 40 % – 80 % (plancher dynamique 30 % après ajustement de volatilité) ; seuils de liquidation 70 % – 90 % |
| 6 | **Devise de financement** | USDC uniquement — pas de rail bancaire, pas de KYC |
| 7 | **Identité de l'établissement** | **Non tranchée** — le bloc mentions légales du footer reste masqué |
| 8 | **Preuve sociale** | Placeholders (note 4,9 / 82 431 avis, témoignages) |

### Reste à trancher

- **Identité de l'établissement** : raison sociale, siège, n° d'immatriculation, directeur de
  publication. Le bloc légal du footer est masqué tant que ces informations manquent.
- **Coordonnées de contact** : WhatsApp, Telegram, Signal et e-mail sont des valeurs de
  démonstration, remplaçables à chaud via `PATCH /api/admin/game/config` (canaux de support).

---

## 6. Notes de conception

- **Le tunnel de demande lui-même** (connexion du wallet, signature, confirmation de collatéral)
  n'est pas détaillé ici : c'est l'étape 3, avec le back-office.
- Tous les visuels suivent la même règle que l'accueil : **SVG/CSS inline, aucune image
  externe**, pour garder le projet autonome et sans risque de droits.
- Le simulateur doit rester utilisable au mobile : empilement sous 640 px, les deux
  contrôles (montant, durée) au-dessus du résultat.
