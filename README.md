# Crypto Loan

Application de prêt adossé à des actifs crypto. Crypto Jackpot a été extrait dans un dossier séparé afin que les deux produits puissent ensuite avoir leurs propres dépôts Git, domaines et identités.

## Stack

| Couche | Technologie | Hébergement |
| --- | --- | --- |
| Frontend | Vite, React, TypeScript, Tailwind CSS | Vercel |
| API | Node.js, Express, TypeScript | Render |
| Auth et données | Supabase Auth et PostgreSQL | Supabase |

## Démarrage

```bash
npm install
npm run dev
```

API locale :

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Les variables de déploiement sont documentées dans [`docs/deploiement.md`](./docs/deploiement.md).

## Parcours de prêt

Le client soumet un dossier avec ses informations et justificatifs. L’administration examine la demande, peut demander des documents supplémentaires et prend la décision. Après approbation, la garantie est enregistrée, les contrôles opérationnels sont suivis par étapes, puis le client demande le versement vers son adresse configurée dans **Réglages**.

Le détail des états et des routes est dans [`docs/loan-workflow.md`](./docs/loan-workflow.md). Le parcours produit est décrit dans [`docs/loan-journey.md`](./docs/loan-journey.md).

## Routes principales

| Route | Fonction |
| --- | --- |
| `/` | Présentation de Crypto Loan |
| `/pret` | Informations, simulation et conditions |
| `/pret/demande` | Dépôt et suivi d’une demande |
| `/compte` | Profil et demandes du client |
| `/reglages` | Adresse de versement et sécurité du compte |
| `/admin` | Back-office des demandes de prêt et des comptes |

## État technique à finaliser

Les demandes de prêt et les fichiers sont persistés dans Supabase. Les sessions, les portefeuilles de garantie et les paramètres de versement sont encore stockés en mémoire dans le processus API; leur persistance durable doit être finalisée avant une exploitation réelle. Les données de valorisation de portefeuille doivent également être reliées à une source vérifiable avant d’accepter des garanties réelles.

La grille de prêt affichée se trouve dans `src/data/loan.ts`; les calculs d’autorité sont dans `server/src/loan/grid.ts`. La décision et les montants doivent rester côté serveur.

## Crypto Jackpot

Le snapshot complet du dépôt avant extraction est conservé dans [`../CryptoJackpot/cryptoloan-source-snapshot`](../CryptoJackpot/cryptoloan-source-snapshot). Le dossier [`../CryptoJackpot`](../CryptoJackpot) servira de base à son projet indépendant après stabilisation de l’application Loan.
