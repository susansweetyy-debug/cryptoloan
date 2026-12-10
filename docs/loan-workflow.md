# Module de prêt — circuit de demande

> Circuit complet : le client remplit, l'administration décide, le client
> dépose ses pièces, le prêt est crédité **gelé**, la garantie est déposée,
> le retrait s'ouvre.

## 1. Le vocabulaire, parce qu'il est source de confusion

| Terme | Ce que c'est | Qui le paie |
| --- | --- | --- |
| **APR** | L'intérêt annuel sur le capital emprunté (6,9 % → 14,5 % selon l'actif et la durée). | Le client, via la mensualité. |
| **Garantie / collatéral** | Les cryptos que le client **bloque** pour couvrir le risque du prêt (montant / LTV). | Rien : c'est l'argent du client, qui lui est restitué au remboursement. Ce n'est pas un frais. |
| **Mensualité** | Capital + intérêts simples, répartis sur la durée. | Le client. |
| **Montant gelé** | Le capital prêté, crédité sur la ligne « Prêt » du compte mais **non dépensable** tant que la garantie n'est pas constituée. | — |

Le client ne paie donc **que l'APR**. La garantie n'est pas une charge : c'est
un blocage.

## 2. Les états d'une demande

```
                    ┌──────────────────────────────┐
                    │        submitted             │  le client a confirmé
                    │   (en cours d'instruction)   │
                    └───────┬──────────────┬───────┘
                            │              │
              pièces        │              │  décision
         complémentaires   │              ▼
                            │        ┌──────────┐
                            ▼        │ approved │  montant crédité, GELÉ
                   ┌─────────────────┴──────────┐
                   │      needs_documents         │
                   │  (le client doit déposer)    │
                   └─────────────────┬──────────┘
                                     │ toutes les pièces reçues
                                     ▼
                                submitted

     approved ──► dépôt de la garantie ──► retrait ouvert ──► demande de retrait
                                                                            │
                                                          refus de l'admin ──┘
                                                          → montant restitué (gelé)
```

- Le retrait du montant du prêt est **impossible** tant que la garantie n'est
  pas constituée : le serveur refuse l'appel (`COLLATERAL_REQUIRED`).
- La garantie est prélevée sur le **portefeuille** du client. Si le
  portefeuille est trop court, le serveur refuse et le client dépose d'abord
  des fonds (fonction Dépôt, traitée par le service client).

## 3. Étapes côté client

1. **Formulaire en cinq étapes** (`/pret/demande`) : montant → durée →
   collatéral → objet → récapitulatif. Le bouton « Suivant » passe d'une
   étape à l'autre, le dernier bouton est « Confirmer la demande ».
2. **Confirmation 18+** obligatoire à la dernière étape.
3. La demande part à l'administration, qui peut :
   - **demander une pièce supplémentaire** → le client la voit dans « Mes
     demandes » et la dépose (PDF, JPEG, PNG, WEBP, 5 Mo) ;
   - **approuver** → le montant est crédité mais gelé ;
   - **refuser** → la demande est close.
4. **Dépôt de la garantie** : bouton « Déposer la garantie (1 250 USDC · 1 250
   USDC) ». La garantie est la valeur exigée = montant du prêt / LTV.
5. **Demande de retrait** : bouton « Demander le retrait » + mot de passe de
   retrait. La demande rejoint le circuit de retrait déjà en place : le
   service client envoie les fonds à l'adresse de destination.

## 4. API

### Joueur (`/api/loan`)

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/api/loan/grid` | Grille de prêt (actifs + limites) |
| GET | `/api/loan/applications` | Demandes du client, ligne « Prêt », notifications |
| POST | `/api/loan/applications` | Envoie la demande `{amount, months, collateralSymbol, purpose?}` |
| POST | `/api/loan/applications/:id/documents` | Dépose une pièce (multipart : `slotId` + `document`) |
| POST | `/api/loan/applications/:id/collateral` | Dépose la garantie `{units}` |
| POST | `/api/loan/applications/:id/withdrawal` | Demande le retrait `{password}` |
| GET | `/api/loan/documents/:documentId` | Téléchargement d'une pièce (propriétaire) |
| POST | `/api/loan/quote` | Simulation serveur `{amount, months, collateralSymbol}` |

### Administration (`/api/admin/loan`, en-tête `x-admin-key`)

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/api/admin/loan/applications` | Toutes les demandes, avec le rappel de la session cliente |
| GET | `/api/admin/loan/applications/:id` | Détail d'une demande |
| POST | `/api/admin/loan/applications/:id/decision` | Décision `{sessionId, decision, note?}` — `approved` \| `rejected` \| `needs_documents` |
| POST | `/api/admin/loan/applications/:id/documents` | Demande une pièce `{sessionId, label}` |
| GET | `/api/admin/loan/documents/:documentId` | Téléchargement d'une pièce |
| GET | `/api/admin/loan/sessions/:sessionId` | Vue « ligne Prêt » d'une session |

Les dépôts et retraits en attente se traitent avec la route existante :

```
POST /api/admin/game/request { sessionId, requestId, status: "approved" | "rejected" }
```

Un refus de retrait de prêt **restitue** le montant gelé sur la ligne « Prêt »
(il ne retourne pas au solde de jeu) ; un refus de retrait de jeu restitue le
solde de jeu, comme avant.

## 5. Back-office

`/admin` — la clé d'administration est saisie dans la page et reste dans
l'onglet de l'administrateur. Deux sections : les demandes de prêt
(approuver / refuser / demander une pièce / télécharger les pièces) et les
dépôts et retraits en attente.

## 6. Exemple de parcours en ligne de commande

```bash
# 1. Le client envoie sa demande (le cookie de session est mémorisé)
curl -c cookies.txt -X POST http://localhost:8080/api/loan/applications \
  -H 'Content-Type: application/json' \
  -d '{"amount":20000,"months":12,"collateralSymbol":"BTC"}'

# 2. L'administration demande une pièce
curl -X POST http://localhost:8080/api/admin/loan/applications/<id>/documents \
  -H 'x-admin-key: <clé>' -H 'Content-Type: application/json' \
  -d '{"sessionId":"<session>","label":"Pièce d’identité"}'

# 3. Le client dépose la pièce
curl -b cookies.txt -X POST http://localhost:8080/api/loan/applications/<id>/documents \
  -F slotId=<slotId> -F document=@identite.png

# 4. L'administration approuve : le montant est crédité mais gelé
curl -X POST http://localhost:8080/api/admin/loan/applications/<id>/decision \
  -H 'x-admin-key: <clé>' -H 'Content-Type: application/json' \
  -d '{"sessionId":"<session>","decision":"approved"}'

# 5. Le client dépose la garantie, puis demande le retrait
curl -b cookies.txt -X POST http://localhost:8080/api/loan/applications/<id>/collateral \
  -H 'Content-Type: application/json' -d '{"units":0.6496}'

curl -b cookies.txt -X POST http://localhost:8080/api/loan/applications/<id>/withdrawal \
  -H 'Content-Type: application/json' -d '{"password":"<mot de passe de retrait>"}'
```

## 7. Ce qui reste à brancher

- **Persistance** : les demandes, notifications et documents vivent en
  mémoire (mono-instance) et les pièces sur le disque du service. En
  multi-instance Render, il faut un stockage objet (Supabase Storage) et
  une table `loan_applications` — c'est le même chantier que la
  persistance du module de jeu.
- **Remboursement** : hors périmètre de ce lot (le client rembourse, la
  garantie est libérée quand le prêt est soldé).
- **Notification e-mail** : hors périmètre — la notification passe par le
  panneau « Mes demandes » et la messagerie du support.
