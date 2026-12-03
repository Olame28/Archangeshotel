# Variables d'environnement pour la production

Ces variables doivent être configurées dans les settings de votre hébergeur (Vercel, VPS, etc.).
Copiez `.env.example` comme modèle. **Ne commitez jamais de valeurs réelles.**

## Base de données
```
DATABASE_URL=postgresql://user:password@host:port/database
```
Exemple avec Neon (gratuit pour démarrer):
```
DATABASE_URL=postgresql://neondb_owner:xxxx@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

## Configuration Email (SMTP)
```
SMTP_HOST=smtp.zoho.com
SMTP_PORT=465
SMTP_USER=votre_email@archangeshotel.com
SMTP_PASSWORD=votre_mot_de_passe_email
```

## Authentification
```
SESSION_SECRET=<chaine-longue-aleatoire>
ADMIN_PASSWORD=<mot-de-passe-fort-admin>
GESTION_PASSWORD=<mot-de-passe-fort-gestion>
```

- `SESSION_SECRET` : secret de signature des cookies de session. Obligatoire.
  Générez-le avec `openssl rand -hex 32` ou un gestionnaire de mots de passe.
- `ADMIN_PASSWORD` : mot de passe de l'espace `/admin` (réservations).
- `GESTION_PASSWORD` : mot de passe de l'espace `/gestion` (CMS).
  Si absent, `ADMIN_PASSWORD` est utilisé pour les deux.

**Important** : aucun mot de passe par défaut n'existe dans le code. Sans ces
variables, les pages `/admin` et `/gestion` refusent toute connexion.

## Paiement en ligne (CinetPay)
```
CINETPAY_SITE_ID=<site_id-du-dashboard-marchand>
CINETPAY_API_KEY=<apikey-du-dashboard-marchand>
PAYMENT_CDF_RATE=2800
NEXT_PUBLIC_SITE_URL=https://archangeshotel.com
```

- `CINETPAY_SITE_ID` / `CINETPAY_API_KEY` : fournis par CinetPay après
  validation du compte marchand. Sans eux, la page `/payment/[id]` affiche
  « paiement en ligne bientôt disponible ».
- `PAYMENT_CDF_RATE` : taux USD → CDF utilisé pour proposer le paiement en
  francs congolais (défaut 2800). À ajuster selon le cours réel.
- `NEXT_PUBLIC_SITE_URL` : URL publique du site, utilisée pour générer les
  liens de paiement dans `/admin`.

Fonctionnement : le client choisit USD ou CDF sur `/payment/[id]`, est
redirigé vers le guichet sécurisé CinetPay (M-Pesa, Airtel Money, Orange
Money, Visa, Mastercard), puis le webhook `/api/payment/notify` confirme le
paiement automatiquement. Le statut est toujours revérifié via l'API
CinetPay — jamais sur la seule déclaration du client.

## Comment obtenir une base PostgreSQL gratuite?

### Option 1: Neon (Recommandé)
1. Allez sur https://neon.tech
2. Créez un compte gratuit
3. Créez un nouveau projet
4. Copiez l'URL de connexion (Connection String)
5. Utilisez-la comme DATABASE_URL

### Option 2: Supabase
1. Allez sur https://supabase.com
2. Créez un nouveau projet
3. Allez dans Settings > Database
4. Copiez l'URI de connexion
5. Utilisez-la comme DATABASE_URL

### Option 3: Railway
1. Allez sur https://railway.app
2. Créez un nouveau projet PostgreSQL
3. Copiez l'URL de connexion

## Configuration sur Vercel

1. Allez sur votre projet Vercel
2. Cliquez sur Settings > Environment Variables
3. Ajoutez chaque variable avec sa valeur
4. Redéployez le projet
