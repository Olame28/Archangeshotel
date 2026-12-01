# Déploiement — Archanges Hôtel

Site Next.js 16 + Prisma/PostgreSQL. Déploiement principal : **Vercel**
(déjà en production sur https://archangeshotel.com).

## État actuel

- Base de données : **PostgreSQL** (plus de SQLite — les fichiers `dev.db`
  ont été supprimés du dépôt)
- Build : `npm run build` = `prisma generate` + `prisma db push` + `next build`
- Seed : `npm run seed` (ou `npx prisma db seed`) — idempotent, ne remplit
  que les tables vides
- Variables d'environnement requises : voir `.env.example`

## Vercel (recommandé)

1. `git push` sur la branche principale
2. Vercel déploie automatiquement
3. Variables d'environnement à définir dans *Project → Settings → Environment Variables* :

```
DATABASE_URL=postgresql://...
SMTP_HOST=smtp.zoho.com
SMTP_PORT=465
SMTP_USER=...
SMTP_PASSWORD=...
SESSION_SECRET=<chaîne longue aléatoire>
ADMIN_PASSWORD=<mot de passe admin>
GESTION_PASSWORD=<mot de passe gestion>
```

⚠️ `SESSION_SECRET`, `ADMIN_PASSWORD` et `GESTION_PASSWORD` sont
**obligatoires** : sans eux, les espaces `/admin` et `/gestion` sont
inaccessibles (comportement sécurisé, aucun mot de passe par défaut).

## VPS (alternative)

```bash
npm install
npm run build
npm run start          # ou pm2 start npm -- start
```

Prérequis : Node.js 20+, PostgreSQL accessible, reverse proxy (Nginx/Caddy)
pour HTTPS.

## Après un changement de schéma (`prisma/schema.prisma`)

Le build exécute `prisma db push` automatiquement : les modifications de
schéma sont appliquées en production au prochain déploiement. Pour un
contrôle explicite en local :

```bash
npx prisma generate
npx prisma db push
npm run seed           # si première mise en route
```

## Points d'attention

- **Uploads CMS** (`/api/gestion/images`) : écrits dans `public/uploads`,
  qui est éphémère sur Vercel. Pour une persistance réelle, migrer vers
  Vercel Blob / S3 (prévu lors de l'intégration du paiement).
- **Sauvegardes** : configurer les backups automatiques du provider
  PostgreSQL (Neon, Supabase…).
- **Secrets** : ne jamais commiter `.env*` ni les mots de passe.
