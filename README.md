# fos.

A Filipino kitchen, delivered. **fos.** is a full food-ordering web app built with React, React Router, Zustand, Axios, and Tailwind CSS. It has a customer storefront (browse → bag → checkout → track → review) and a complete admin console (menu, food categories, orders, customers, reports) — built as the DCIT 26 final laboratory project.

The project is a single static build and deploys to Vercel with no backend. A mock REST API runs in the browser through a **custom Axios adapter** backed by `localStorage`, so every request genuinely goes through Axios (base URL, interceptors, bearer token, error shapes) and can be swapped for a real server later.

---

## Demo accounts

| Role     | Email            | Password      |
| -------- | ---------------- | ------------- |
| Customer | `maria@fos.ph`   | `customer123` |
| Customer | `jose@fos.ph`    | `customer123` |
| Admin    | `admin@fos.ph`   | `admin123`    |

The login page has one-tap demo buttons. Registration creates a new customer account. The admin console has its own sign-in at `/admin/login`, which rejects customer credentials.

---

## Features

### Customer

- Browse the menu with search, category filters, and sorting.
- Dish detail pages with stock, prep time, tags, quantity stepper, and add-to-bag.
- Persistent bag (Zustand + `localStorage`) with stock clamping and free-delivery progress.
- Guest browsing and cart; checkout requires sign-in and returns you to checkout afterwards.
- Checkout with address, contact, payment method (COD / GCash / card), rider notes, and full validation.
- Order confirmation ticket, live order tracking timeline, rider card, and cancel-with-reason.
- Order history with Active / Delivered / Cancelled tabs, per-order status badges, and one-tap “order again”.
- Star rating and review on delivered orders.
- Account page to update name, mobile, address, and password.
- Signing in adds My orders and Account to the main navigation.

### Admin

- Dedicated admin login at `/admin/login` with role-checked credentials and field validation.
- Overview: numbered console index, orders today, revenue today, queue size, menu availability, recent orders, low stock, best sellers.
- Menu management: create, edit, delete, toggle availability, and set stock (server blocks deleting dishes in active orders).
- Food categories: add, edit, and delete categories with descriptions; renaming a category moves its dishes with it and deleting is blocked while dishes remain inside.
- Order management: filter/search tickets and move them through `pending → preparing → out_for_delivery → delivered`, or cancel/reject with a customer-visible reason.
- Customers: account list plus a detail page with contact details, lifetime value, and full order history.
- Reports: sales, order, best-seller, and order-history reports with daily/weekly/monthly/yearly ranges, an empty-records state, CSV export, and print styling.

Permissions are enforced in the mock API as well as the UI: customers cannot read other customers' orders, use admin endpoints, or sign in to the admin console.

---

## Routes

| Path                        | Access    | Page                        |
| --------------------------- | --------- | --------------------------- |
| `/`                         | Public    | Landing page                |
| `/menu`                     | Public    | Menu + filters               |
| `/menu/:id`                 | Public    | Dish detail                  |
| `/login`, `/register`       | Public    | Auth                         |
| `/cart`                     | Public    | Bag                          |
| `/checkout`                 | Customer  | Checkout                     |
| `/orders`                   | Customer  | Order history                |
| `/orders/:id`               | Customer  | Tracking, cancel, review     |
| `/orders/:id/confirmation`  | Customer  | Post-checkout ticket         |
| `/account`                  | Customer  | Profile + password           |
| `/admin/login`              | Public    | Dedicated admin sign-in      |
| `/admin`                    | Admin     | Console overview             |
| `/admin/menu`               | Admin     | Menu management              |
| `/admin/orders`             | Admin     | Order queue                  |
| `/admin/orders/:id`         | Admin     | Manage one order             |
| `/admin/categories`         | Admin     | Food category management     |
| `/admin/customers`          | Admin     | Customer list                |
| `/admin/customers/:id`      | Admin     | Customer details + history   |
| `/admin/reports`            | Admin     | Sales/order/report centre    |

---

## Tech stack

- **React 19** + **Vite 8**
- **React Router DOM 7** — nested layouts and guarded routes
- **Zustand 5** — auth, cart, and toast stores (`persist` middleware for auth/cart)
- **Axios 1** — API client with token injection, 401 handling, and a custom mock adapter
- **Tailwind CSS 4** via `@tailwindcss/vite` — custom editorial theme in `src/index.css`
- **oxlint** — linting

---

## Project structure

```
src/
  api/
    client.js            Axios instance; mock adapter in dev/static mode
    mock/
      adapter.js         Custom Axios adapter (routes + latency + errors)
      handlers.js        "Server": auth, menu, categories, orders, reviews, reports, users
      seed.js            Demo users, categories, 12 dishes, sample orders
      db.js              localStorage database (fos.db.v1)
  components/
    auth/                ProtectedRoute, AdminRoute
    layout/              SiteLayout, AdminLayout, Navbar, Footer, ScrollToTop
    ui/                  Button, Field, Modal, StatusBadge, DishImage, …
  hooks/                 useMenu, useOrder, useOrders, useDocumentTitle
  lib/                   constants, validation, formatting, errors, cart math
  pages/                 Customer pages
  pages/admin/           Admin console pages
  store/                 authStore, cartStore, toastStore
  App.jsx                Route tree
  main.jsx               Bootstrap + BrowserRouter
```

---

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm run build    # production build in dist/
npm run preview  # serve the production build
npm run lint
```

> Windows PowerShell note: if `npm` is blocked by execution policy, use `npm.cmd run dev` / `npm.cmd run build`.

The mock database is stored under the `fos.db.v1` localStorage key. To reset all demo data, clear site data or remove that key. Bump `version` in `src/api/mock/seed.js` if you change the seed schema.

---

## Mock API ↔ real backend

By default no `VITE_API_URL` is set, so `src/api/client.js` installs the mock adapter. Endpoints include:

```
POST   /auth/login              POST /auth/register       GET  /auth/me
PATCH  /users/me                GET  /users                GET  /users/:id
GET    /categories              POST /categories
PATCH  /categories/:id          DELETE /categories/:id
GET    /menu                    GET  /menu/:id             POST /menu
PATCH  /menu/:id                DELETE /menu/:id
GET    /orders                  POST /orders               GET  /orders/:id
PATCH  /orders/:id/cancel       PATCH /orders/:id/status   POST /orders/:id/review
GET    /admin/stats             GET  /admin/reports
```

`POST /auth/login` accepts an optional `{ scope: "admin" }` used by the console login; it returns `401` when the credentials belong to a customer. Report requests use `GET /admin/reports?type=sales|orders|best-sellers|history&range=daily|weekly|monthly|yearly` and return `{ report: { columns, rows, summary, … } }`.

To point the app at a real backend, set:

```env
VITE_API_URL=https://your-api.example.com
```

Axios will then send real HTTP requests with `Authorization: Bearer <token>` and expect the same response shapes (`{ item }`, `{ items, counts }`, `{ order }`, `{ message, errors? }`).

---

## Deploying to Vercel

1. Push this folder to a Git repository and import it in Vercel.
2. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
3. No environment variables are required for the mock API.
4. `vercel.json` rewrites all paths to `index.html` so client-side routes survive a refresh.

---

## Notes

- Menu photos are Unsplash URLs with a graceful gradient fallback (`DishImage`) if an image fails; new dishes added without a URL show a "Photo soon" tile.
- Stock is decremented when an order is placed and returned when it is rejected, cancelled, or removed. A dish at zero stock is automatically marked unavailable.
- The customer storefront is the visual focus; the admin console mirrors the coursework flowchart end to end without competing with it.
- All data is fictional and for coursework only.
