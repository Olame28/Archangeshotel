# Archanges Hôtel

Site vitrine + CMS + réservations pour l'Archanges Hôtel (Minova, Sud-Kivu, RDC).
Production : https://archangeshotel.com

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4**, framer-motion, lucide-react
- **Prisma 6** + **PostgreSQL**
- **nodemailer** (SMTP Zoho) pour les emails
- Authentification admin par sessions signées HMAC (sans dépendance externe)

## Démarrage

```bash
npm install
cp .env.example .env.local   # puis remplir les variables
npm run dev                  # http://localhost:3000
```

Voir `.env.example` pour la liste des variables requises
(`DATABASE_URL`, `SMTP_*`, `SESSION_SECRET`, `ADMIN_PASSWORD`, `GESTION_PASSWORD`).

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production (`prisma generate` + `db push` + `next build`) |
| `npm run lint` | ESLint |
| `npm run typecheck` | Vérification TypeScript |
| `npm run seed` | Peuple la base avec le contenu par défaut (`prisma/seed.ts`) |

## Structure

```
src/
  app/            # Pages (/, /reservation, /admin, /gestion, /payment/[id])
    api/          # Routes API (site, reservation, admin/*, gestion/*, payment/*)
  components/     # Sections du site vitrine + formulaires
  context/        # LanguageContext (FR/EN), SiteContext (données + thème)
  data/content.ts # Contenu statique de secours
  lib/            # prisma, auth (sessions HMAC), rate-limit, site-data, theme-config
prisma/
  schema.prisma   # Modèles : Room, Hall, Reservation, Content, MenuItem,
                  # Event, Image, Theme, Video, Service, PaymentMethod,
                  # PaymentTransaction
  seed.ts         # Seed idempotent (tables vides uniquement)
public/           # Images, uploads CMS
```

## Espace de gestion

- `/gestion` — CMS : textes, médias, chambres, salles, menu, événements,
  vidéos, services, paiements, thèmes.
- `/admin` — réservations : statuts, réponses email, réglages des prix,
  export CSV.

## Sécurité

- Sessions signées HMAC avec expiration (`SESSION_SECRET` obligatoire en prod)
- Rate limiting sur les routes sensibles
- Validation serveur de toutes les entrées API
- Uploads CMS : whitelist MIME + taille max + nom généré côté serveur
- Aucun mot de passe par défaut : `ADMIN_PASSWORD` / `GESTION_PASSWORD`
  requis en variables d'environnement
