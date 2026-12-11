# Mise en ligne — Supabase, Render, Vercel, `cryptoloan.it.com`

Ordre des opérations : **GitHub → Render → Vercel → DNS**. Chaque étape produit
l'URL dont la suivante a besoin.

---

## 1. Pousser le code sur GitHub

Le dépôt `susansweetyy-debug/cryptoloan` existe mais est **vide**, et le
workspace local n'était pas encore un dépôt Git. C'est fait côté local
(premier commit `a74c946`) ; il reste à envoyer.

```powershell
cd C:\Users\Tresor\Documents\MiniMax\Cryptoloan
git push -u origin main
```

Git demandera un compte GitHub. Deux options :

- **Token classic** : GitHub → *Settings* → *Developer settings* → *Personal
  access tokens* → *Tokens (classic)* → *Generate new token* (coche `repo`).
  À l'invite, username = `susansweetyy-debug`, password = le token.
- **Installer GitHub CLI** (une seule fois) :
  ```powershell
  winget install --id GitHub.cli
  gh auth login
  git push -u origin main
  ```

> Le dépôt est **public** : ne pushes jamais de clé. Les `.env` sont ignorés
> par `.gitignore`, seul `.env.example` (sans valeur réelle) est versionné.

---

## 2. Supabase — les trois informations à récupérer

Dans le tableau de bord Supabase (projet Cryptoloan) :

| Ce qu'il faut | Où le trouver | À quoi il sert |
| --- | --- | --- |
| **Project URL** | *Data API* → *Project URL* → `https://<project-ref>.supabase.co` | `SUPABASE_URL` (serveur) et `VITE_SUPABASE_URL` (front) |
| **Clé publishable** | *Project Settings* → *API Keys* → clé `sb_publishable_…` | `SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY` — publique par nature |
| **Clé secret** | *Project Settings* → *API Keys* → clé `sb_secret_…` | `SUPABASE_SERVICE_ROLE_KEY` — **serveur uniquement** |

La clé publishable et la clé secrète sont déjà récupérées. **Il manque le
Project URL** : les clés ne permettent pas de le déduire.

> ⚠️ La clé `sb_secret_…` ne doit **jamais** être mise dans une variable
> `VITE_*` : tout ce qui commence par `VITE_` est compilé dans le bundle
> envoyé au navigateur. Elle ne va que dans les variables de Render.

> 🔁 **Avant la première mise en ligne, régénère les clés** dans
> *Project Settings → API Keys* : la clé secrète a transité par une
> conversation, donc elle doit être considérée comme exposée. Ensuite,
> colle uniquement la nouvelle clé secrète dans les variables d'environnement
> de Render — jamais dans le dépôt, qui est public.

### Sonde de santé

`/health` interroge l'API d'administration de Supabase : elle vérifie à la fois
que le projet répond et que la clé de service est valide. Aucune table
supplémentaire n'est nécessaire. La sonde doit renvoyer
`{"status":"ok", …, "database":"ok"}`.

---

## 3. Render — l'API

`render.yaml` est prêt (blueprint). Dans Render :

1. **New → Blueprint** → choisir le dépôt `susansweetyy-debug/cryptoloan`.
   Render lit `render.yaml` et propose le service `cryptoloan-api`.
2. Render affiche les variables à renseigner (`sync: false`) — les saisir :

   | Variable | Valeur |
   | --- | --- |
   | `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `SUPABASE_SERVICE_ROLE_KEY` | clé « secret » Supabase (`sb_secret_…`) |
   | `SUPABASE_ANON_KEY` | clé « publishable » Supabase (`sb_publishable_…`) |
   | `ALLOWED_ORIGINS` | `https://cryptoloan.it.com,https://cryptoloan-git-main.vercel.app` |
   | `ADMIN_KEY` | chaîne aléatoire de 32 caractères minimum, à générer ici |
   | `GAME_CONFIG_JSON` | vide (défauts par défaut) |

3. *Apply* → déploiement. L'URL devient
   `https://cryptoloan-api.onrender.com` (c'est exactement la cible du
   rewrite `vercel.json`).
4. Vérifier : `https://cryptoloan-api.onrender.com/health` doit renvoyer
   `{"status":"ok", …, "database":"ok"}`.

> Sur le plan gratuit, le service **s'endort** après 15 min d'inactivité et
> se réveille au premier appel (15–30 s). Les sessions de jeu et les demandes
> de prêt vivent en mémoire : un redémarrage les vide. C'est le chantier
> « persistance Supabase », encore ouvert.

---

## 4. Vercel — le front

Dans Vercel :

1. **Add New → Project** → importer `susansweetyy-debug/cryptoloan`.
   Le framework est détecté automatiquement (Vite) ; `vercel.json` est pris en
   compte (build `npm run build`, sortie `dist`, rewrites `/api/*`).
2. **Settings → Environment Variables** — renseigner ces variables :

   | Variable | Valeur | Visible par le navigateur ? |
   | --- | --- | --- |
   | `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` | oui (c'est une URL) |
   | `VITE_SUPABASE_ANON_KEY` | clé « publishable » Supabase | oui (clé publique) |
   | `VITE_SITE_URL` | `https://www.cryptoloan.it.com` | oui (URL publique) |

   `VITE_API_URL` reste **vide** : les appels passent par `/api/...`, que Vercel
   relaie vers Render. Un seul domaine est exposé au navigateur.
3. *Deploy*. L'URL temporaire est `https://cryptoloan-git-main.vercel.app`.
   Tester `/jeux` (le jeu doit charger : il appelle l'API) et `/pret/demande`.

> Le back-office est sur `/admin`. Il demande la clé d'administration, qui
> n'est stockée que dans l'onglet de l'administrateur.

---

## 5. Domaine `cryptoloan.it.com`

Une fois le front déployé sur Vercel :

1. Vercel → *Settings* → *Domains* → *Add* → `cryptoloan.it.com`.
   Vercel affiche les enregistrements à créer.
2. chez it.com (panneau du domaine), ajouter :
   - `A` `@` → `76.76.21.21` (Vercel) ;
   - `CNAME` `www` → `cname.vercel-dns.com`.
3. Attendre la propagation (souvent quelques minutes, parfois quelques heures).
4. Revenir dans Render : ajouter `https://cryptoloan.it.com` dans
   `ALLOWED_ORIGINS` (déjà prévu ci-dessus), puis *Save & Deploy*.

### Inscription et authentification

L'inscription utilise Supabase Auth sans confirmation par e-mail. Le compte est
créé immédiatement et le téléphone international est enregistré dans ses
métadonnées, sans validation par SMS. Dans Supabase → **Authentication → Sign
In / Providers → Email**, désactiver **Confirm email**. Les courriels Brevo ne
sont alors plus requis pour l'inscription; ils peuvent toujours servir aux
autres fonctions Auth activées, comme la récupération de mot de passe.

Appliquer aussi `supabase/migrations/202612110001_signup_phone_required.sql`
dans **SQL Editor** : le déclencheur vérifie côté base que tout nouveau compte
fournit un téléphone au format international, sans demander de confirmation SMS.

Le panneau `/admin` liste les utilisateurs Supabase Auth dès leur création.
La liste est paginée via
l'API serveur protégée par `ADMIN_KEY` ; la clé Supabase secrète ne quitte pas
Render.

Pour envoyer les courriels Auth depuis `no-reply@cryptoloan.it.com`, le domaine
`cryptoloan.it.com` est authentifié dans Brevo et l'expéditeur
`Cryptoloan <no-reply@cryptoloan.it.com>` est vérifié. Les enregistrements TXT,
DKIM et DMARC sont présents dans Namecheap. Le SMTP personnalisé est enregistré
dans Supabase → **Authentication → Emails → SMTP Settings** avec :

| Réglage Supabase | Valeur |
| --- | --- |
| Host | `smtp-relay.brevo.com` |
| Port | `587` |
| Username | `c5f7cb001@smtp-brevo.com` |
| Password | Clé SMTP Brevo (stockée dans Supabase, jamais dans Git) |
| Sender email | `no-reply@cryptoloan.it.com` |
| Sender name | `Cryptoloan` |

La confirmation e-mail d'inscription doit rester désactivée. Ne pas mettre les
identifiants SMTP dans le dépôt ni dans les variables `VITE_*`.
Avant de considérer la délivrabilité validée, vérifier dans Brevo que les
tentatives SMTP depuis Supabase ne sont pas bloquées par la restriction des IP
non autorisées.

### Ce que fait la connexion une fois le client connecté

La session Supabase est partagée par toute l'application (`src/lib/auth.tsx`) :

- l'en-tête affiche l'adresse e-mail du compte et un bouton **Log out** ;
- l'accueil propose « Mon compte » au lieu de « Sign up / Log in » ;
- la page `/compte` affiche l'identité du compte, ses demandes de prêt, un
  changement de mot de passe et la déconnexion.

Le jeton d'accès accompagne les appels à l'API : le serveur le vérifie et
**rattache le compte à la session de jeu** (cookie `cl_session`). Les demandes
de prêt suivent alors le compte, y compris depuis un autre navigateur, et le
back-office `/admin` affiche l'e-mail et le téléphone du client. À la
déconnexion, le compte est détaché de la session.

> ⚠️ Les variables `VITE_*` sont lues **au moment du build** : après un
> changement de clé Supabase, il faut redéployer Vercel (et Render pour la clé
> secrète), pas seulement redémarrer l'API.

### Redéployer le correctif de connexion

```powershell
git push origin main
```

- **Render** : *Auto-Deploy* → *Deploy latest commit* (l'API change aussi).
- **Vercel** : le déploiement production se déclenche automatiquement sur le
  push ; sinon *Deployments → ⋯ → Redeploy*.

---

## 6. Où trouver les clés d'API, si tu veux automatiser

Tu n'as besoin d'**aucune** clé pour la voie dashboard ci-dessus (l'intégration
GitHub suffit). Elles servent pour une mise en ligne scriptée ou en CI :

| Clé | Où la créer | Usage |
| --- | --- | --- |
| Vercel | vercel.com → *Settings* → *Account* → *Tokens* | `vercel --token` |
| Render | render.com → *Account Settings* → *API Keys* | API REST / CLI |
| GitHub | *Settings* → *Developer settings* → *Personal access tokens* | `git push` |
| Supabase | *Project Settings* → *API Keys* | clés projet (ci-dessus) |

---

## 7. Ordre de vérification

```powershell
# 1. l'API répond
curl.exe https://cryptoloan-api.onrender.com/health

# 2. le front relaie l'API
curl.exe https://cryptoloan-git-main.vercel.app/api/game/config

# 3. le domaine final
curl.exe https://cryptoloan.it.com/health
```

Si `/api/game/config` renvoie du JSON depuis le domaine Vercel, toute la
chaîne (front → rewrite → Render → base) est opérationnelle.
