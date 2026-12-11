# WellWith™ — Full-Stack D2C Wellness Storefront

A full-stack D2C e-commerce web application built with **React + Vite** on the frontend and **Node.js (Express) + SQLite (`node:sqlite`)** on the backend, styled in a warm blush-peach and botanical leaf-green theme.

---

## Tech Stack

- **Frontend**: React 18, React Router DOM 6, Lucide React, Vite 5 (`client/`)
- **Backend**: Node.js 22+, Express 4, CORS, built-in `node:sqlite` (`server/`)
- **Deployment**: Vercel config (`vercel.json`) + serverless entrypoint (`api/index.js`)

---

## Project Structure

```text
├── api/
│   └── index.js                 # Vercel serverless entrypoint exporting Express app
├── client/
│   ├── index.html               # Google Fonts (Dancing Script, Poppins, Instrument Sans)
│   ├── vite.config.js           # Vite dev server & /api proxy to localhost:5000
│   └── src/
│       ├── api/client.js        # Fetch helper & INR currency formatter
│       ├── components/          # Header, Hero, CartDrawer, CheckoutModal, Reviews, FAQs, Footer
│       ├── context/CartContext.jsx
│       ├── data/storefrontData.js
│       ├── pages/               # ProductPage, CollectionPage, TrackOrderPage, AdminPage
│       └── styles/theme.css     # Blush-peach & botanical green CSS design tokens
├── server/
│   ├── src/
│   │   ├── db.js                # SQLite schema & connection (uses /tmp on Vercel)
│   │   ├── seed.js              # Initial products, pack variants, coupons, reviews, blogs, FAQs, orders
│   │   ├── index.js             # Express app + static serving of client/dist
│   │   ├── utils/pricing.js     # Cart totals, coupon discount & tiered free-gift logic
│   │   └── routes/              # products, cart, orders, reviews, content, admin
│   └── tests/api.test.js        # Backend API integration tests (node:test)
├── package.json
└── vercel.json
```

---

## Prerequisites

- **Node.js `22.x` or newer** (required for built-in `node:sqlite` `DatabaseSync` without native C++ build tools)
- **npm**

> **Windows PowerShell note**: If PowerShell blocks `npm` with an ExecutionPolicy error on `npm.ps1`, use `npm.cmd` instead (for example, `npm.cmd install`).

---

## Running Locally

### 1. Install Dependencies

Run from the project root:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Run in Production Mode (Single Server on Port 5000)

Build the React frontend and start the Express server (which serves both `/api/*` and `client/dist`):

```bash
npm run build:client
npm start
```

Open **http://localhost:5000** in your browser.

### 3. Run in Development Mode (Hot Reload)

Open two terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`)**
```bash
npm --prefix server run dev
```

**Terminal 2 — Vite Frontend (`http://localhost:5173`, proxies `/api` to `:5000`)**
```bash
npm --prefix client run dev
```

Open **http://localhost:5173** in your browser.

---

## Running Tests

Run the backend API integration tests (uses an in-memory SQLite database):

```bash
npm run test:server
```

---

## Key Routes & Features

### Frontend Pages
- `/` — Flagship product page (*Sea Buckthorn Juice (Pulp) 300ml*) with 11-image gallery, 4 pack variants, countdown timer, coupon box, 7 accordions, Frequently Bought Together bundle builder, Root-to-Fruit & ORAC sections, reels, journal modal, sortable customer reviews, and FAQs
- `/collections` — Filterable catalog by category (*Super Nutrition*, *Super Supplements*, *Super Self-Care*) and health concern (*Skin Care*, *Gut Health*, *Joint Pain*, etc.)
- `/track-order` — Live order status tracker
- `/admin` — Operations dashboard for KPIs, order status updates, variant pricing/stock edits, coupons, and newsletter subscribers

### Demo Data (Pre-Seeded on First Run)
- **Coupons**:
  - `WELLCOME5` — Extra 5% OFF on all orders
  - `SEABUCK10` — 10% OFF on orders above ₹1,400
  - `WELLNESS200` — Flat ₹200 OFF on orders above ₹2,200
- **Sample Order IDs for Tracking**: `WW-2026-1041`, `WW-2026-1042`
- **Free Gift Tiers in Cart**: `₹1,500` (₹180 gift), `₹3,000` (₹530 gift), `₹5,000` (₹1,180 gift)

---

## API Endpoints

- `GET /api/health` — Health check
- `GET /api/products` — List/filter/search products (`?category=`, `?concern=`, `?q=`)
- `GET /api/products/:slug` — Product details, variants, related items & bundle items
- `GET /api/cart` — Fetch session cart (`x-session-id` header)
- `POST /api/cart/items` | `POST /api/cart/bundle` | `PATCH /api/cart/items/:id` | `DELETE /api/cart/items/:id`
- `POST /api/cart/coupon` — Apply or remove coupon code
- `POST /api/orders` | `GET /api/orders/track?orderNumber=...`
- `GET /api/reviews` | `POST /api/reviews` | `POST /api/reviews/:id/helpful`
- `GET /api/content/blogs` | `GET /api/content/faqs` | `GET /api/content/coupons` | `POST /api/content/newsletter`
- `GET /api/admin/overview` | `PATCH /api/admin/orders/:id` | `PATCH /api/admin/variants/:id` | `POST /api/admin/coupons` | `PATCH /api/admin/coupons/:code`

---

## Deploying to Vercel

1. In **Vercel Project Settings → General**:
   - Set **Root Directory** to `./` (leave blank)
   - Set **Node.js Version** to **22.x**
2. In **Vercel Project Settings → Build and Deployment**:
   - Set **Framework Preset** to **Other** and leave manual overrides off so [vercel.json](vercel.json) is used (`outputDirectory: client/dist`).
3. Note: On Vercel serverless functions, SQLite writes to `/tmp/wellwith-store.db`, which is ephemeral across cold starts. For permanent cloud persistence in production, connect an external database such as Turso or PostgreSQL.
