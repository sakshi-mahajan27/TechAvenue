# TechAvenue

TechAvenue is a modern electronics e-commerce storefront designed to deliver a fast, clean shopping experience across desktop and mobile devices. Users can browse 240 curated electronics products across 10 categories, compare ratings and discounts, manage a persistent shopping cart, autofill shipping addresses using geolocation, and place orders through a guided multi-step checkout flow.

---

## Features

- **Curated Electronics Catalogue:** Browse 240 electronics products across 10 categories with detailed specifications and fallback images.
- **Smart Browsing & Discovery:** Filter by category, brand, and price range, search products in real time, paginate results, and sort by featured items, price, rating, or discount percentage.
- **Ratings & Dynamic Discounts:** Star ratings, review counts, and live discount badges calculated from original and selling prices.
- **Context-Preserving Navigation:** Return directly from product details to your previous page, filters, sort order, page number, and scroll position.
- **User Accounts & Order History:** Secure sign-up and sign-in with HTTP-only cookie sessions and a personal profile showing past orders.
- **Persistent Shopping Cart:** Add items, adjust quantities, clear the cart with confirmation, and automatically merge guest cart items upon sign-in.
- **Guided 3-Step Checkout:** Enter delivery details (with optional current-location address autofill), select Standard or Express delivery, confirm payment method, and view order confirmation.
- **Light & Dark Themes:** Switch smoothly between Light and Dark themes with preference persistence across visits.
- **Responsive Experience:** Mobile navigation drawer, centered loading indicators, toast notifications, and a custom 404 page.

---

## Tech Stack

### Frontend
- **React 19** & **TypeScript** (built with **Vite**)
- **Tailwind CSS v4** (responsive Noir & Ruby styling with light/dark themes)
- **Redux Toolkit** & **React Redux** (state management and LocalStorage persistence listeners)
- **React Router v7** (client-side routing with smooth page transitions)
- **React Hook Form** & **Zod** (form validation)
- **Axios** (API communication)
- **Font Awesome** (UI icons) & **React Hot Toast** (notifications)

### Backend & Shared
- **Node.js** & **Express 5** (REST API server and production static host)
- **TypeScript** & **Zod** (shared types, validation schemas, pricing, and discount utilities in `shared/`)
- **JSON Web Tokens (`jsonwebtoken`)** & **`bcryptjs`** (authentication and password hashing)
- **JSON File & In-Memory Store** (product catalogue, user accounts, and order storage without an external database)
- **OpenStreetMap Nominatim Proxy** (reverse geocoding for checkout address autofill)

---

## Folder Structure

```text
TechAvenue/
├── .gitignore
├── .env.example
├── package.json
├── package-lock.json
├── render.yaml
├── README.md
├── shared/
│   ├── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── schemas/                  # authSchema.ts, orderSchema.ts
│   ├── types/                    # api, cart, location, order, product, user
│   └── utils/                    # calculateDiscountPercentage.ts, orderPricing.ts
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── data/                     # products.json, users.json, orders.json
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/               # env.ts
│       ├── controllers/          # auth, location, order, product
│       ├── middleware/           # authenticate, errorHandler, notFound, rateLimit, security, validate
│       ├── routes/               # authRoutes, locationRoutes, orderRoutes, productRoutes
│       ├── services/             # auth, location, order, product
│       ├── store/                # memoryStore.ts
│       ├── types/                # express.d.ts
│       └── utils/                # AppError.ts, generateId.ts
└── frontend/
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── public/
    │   ├── favicon.svg
    │   └── images/               # logo.png, pageNotFound.png, fallback_image.jpg
    └── src/
        ├── App.tsx
        ├── index.css
        ├── main.tsx
        ├── components/           # cart, checkout, common, home, layout, product, profile
        ├── hooks/                # useRestoreScroll.ts, useRevealOnScroll.ts
        ├── pages/                # Home, Shop, ProductDetails, Cart, Checkout, Delivery, Payment, OrderConfirmation, Profile, Login, Register, NotFound
        ├── routes/               # ProtectedRoute.tsx
        ├── services/             # api, auth, location, order, product
        ├── store/                # store.ts, hooks.ts, slices (auth, cart, checkout, product, theme)
        └── utils/                # errorHandler, formatCurrency, formatDate, productImage, productNavigation, storage
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20.0.0`
- **npm**

### Installation
1. Clone the repository and enter the project directory:
   ```bash
   git clone <repository-url>
   cd TechAvenue
   ```
2. Install dependencies across all workspaces:
   ```bash
   npm ci
   ```

### Environment Variables
Create `backend/.env` using `backend/.env.example` as a reference:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=replace_with_secure_secret
```

- `PORT`: Port for the Express backend server (defaults to `5000`).
- `NODE_ENV`: Environment mode (`development` or `production`).
- `JWT_SECRET`: Secret key used to sign JWT session cookies (required in production).

### Running Locally
- **Start development servers** (Frontend on `:5173`, Backend on `:5000`):
  ```bash
  npm run dev
  ```
- **Run TypeScript type checks** across all workspaces:
  ```bash
  npm run typecheck
  ```
- **Build for production** (`shared`, `frontend`, and `backend`):
  ```bash
  npm run build
  ```
- **Start production server:**
  ```bash
  npm start
  ```

---

## Deployment

TechAvenue is configured for single-service deployment on **Render** via `render.yaml`:
- **Build Command:** `npm ci --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check:** `/api/health`

**Deployed Application:** `[Live URL — https://techavenue.onrender.com/]`
