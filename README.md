# 📱 PhoneZone — Frontend Next.js

Interface utilisateur complète pour le site e-commerce d'accessoires téléphoniques.

## 🛠️ Technologies
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS** — design system sombre et moderne
- **Zustand** — state management (auth + cart)
- **Axios** — requêtes HTTP vers le backend Spring Boot
- **Lucide React** — icônes
- **React Hot Toast** — notifications
- **Sora + DM Sans** — polices Google Fonts

---

## 🚀 Lancement

### 1. Prérequis
- Node.js 18+
- Backend Spring Boot démarré sur `http://localhost:8080`

### 2. Installation
```bash
npm install
```

### 3. Variables d'environnement
Le fichier `.env.local` est déjà configuré :
```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### 4. Démarrer le frontend
```bash
npm run dev
```
Frontend disponible sur : **http://localhost:3000**

---

## 🗂️ Pages disponibles

| Route | Description | Accès |
|-------|-------------|-------|
| `/` | Accueil avec hero, catégories, nouveautés | Public |
| `/products` | Catalogue avec filtres, recherche, pagination | Public |
| `/products/[id]` | Détail produit | Public |
| `/auth/login` | Connexion | Public |
| `/auth/register` | Inscription | Public |
| `/cart` | Panier + formulaire commande | Connecté |
| `/orders` | Historique des commandes | Connecté |
| `/account` | Profil utilisateur | Connecté |
| `/admin` | Dashboard admin | ADMIN |
| `/admin/products` | CRUD produits | ADMIN |
| `/admin/categories` | CRUD catégories | ADMIN |
| `/admin/orders` | Gestion commandes + statuts | ADMIN |

---

## 🔐 Comptes par défaut (créés par le backend)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@phonestore.com | admin123 |
| Client | client@test.com | client123 |

---

## 📦 Structure du projet
```
app/
├── page.tsx                 # Accueil
├── layout.tsx               # Layout racine (Navbar, Footer)
├── globals.css              # Styles globaux Tailwind
├── auth/
│   ├── login/page.tsx
│   └── register/page.tsx
├── products/
│   ├── page.tsx             # Liste avec filtres
│   └── [id]/page.tsx        # Détail produit
├── cart/page.tsx            # Panier + checkout
├── orders/page.tsx          # Mes commandes
├── account/page.tsx         # Mon compte
└── admin/
    ├── layout.tsx           # Layout admin (sidebar)
    ├── page.tsx             # Dashboard
    ├── products/page.tsx    # CRUD produits
    ├── categories/page.tsx  # CRUD catégories
    └── orders/page.tsx      # Gestion commandes

components/
├── layout/
│   ├── Navbar.tsx           # Navigation principale
│   └── Footer.tsx
└── product/
    └── ProductCard.tsx      # Carte produit réutilisable

lib/
└── api.ts                   # Client Axios + tous les endpoints

store/
├── authStore.ts             # Zustand: authentification (persist)
└── cartStore.ts             # Zustand: panier

types/
└── index.ts                 # Types TypeScript partagés
```
