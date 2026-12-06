# Arcane Mart

A full-stack online store: React storefront, Node/Express API, MongoDB database, and an
admin panel for products, categories, banners, orders and customers.

```
arcane-mart/
├── server/        Express API (Node.js, MongoDB, JWT auth, image uploads)
└── client/        React storefront + admin panel (Vite, Tailwind)
```

---

## 1. What you need first

- **Node.js 18 or newer** — https://nodejs.org
- **MongoDB** — either a free MongoDB Atlas cluster (recommended, works out of the box)
  or a local MongoDB server

## 2. Set up the API

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and fill in these three at minimum:

| Key | What to put |
|---|---|
| `MONGO_URI` | Your Atlas connection string, or `mongodb://127.0.0.1:27017/arcane_mart` |
| `JWT_SECRET` | A long random string. Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | The admin account you will sign in with |

Then load the starter categories, products and your admin account:

```bash
npm run seed          # add --fresh to wipe and reload demo data
npm run dev           # API on http://localhost:5000
```

## 3. Set up the storefront

In a second terminal:

```bash
cd client
npm install
npm run dev           # site on http://localhost:5173
```

In development the client proxies `/api` and `/uploads` to port 5000, so no client
`.env` is needed. Open http://localhost:5173 and sign in with your admin email to
reach the dashboard at `/admin`.

---

## What the store does

**For shoppers**
- Browse by aisle, search, filter by price, sort by newest / best selling / price
- Product pages with an image gallery, stock status and discount badges
- Cart that works signed out (saved in the browser) and merges into your account on sign in
- Checkout with a delivery address, three payment options and a delivery note
- Order tracking with a progress timeline, plus self-service cancellation while the
  order is still pending or accepted
- Account page for profile, password and saved delivery addresses

**For you, the admin** — everything at `/admin`
- Dashboard: revenue, order count, customers, a 30-day revenue chart, latest orders,
  and a restock-soon list
- Orders: filter by status, expand any order to see items, customer and address, then
  accept → pack → ship → deliver, cancel with a reason, or toggle paid/unpaid.
  Cancelling automatically returns stock to the shelf.
- Products: add, edit, delete, upload up to six photos each, set price, was-price,
  stock, unit, tags, hide from the shop, feature on the home page
- Categories: add, rename, re-order, upload a tile image, hide, delete
- Banners: control the home page hero — headline, supporting line, button text and
  link, background image, order, live/hidden
- Customers: search, see lifetime spend and order history, suspend or restore accounts

## Security built in

Passwords hashed with bcrypt (12 rounds) · JWT in an httpOnly cookie with a Bearer
fallback · role-checked admin routes · rate limiting on the API and hard limits on
sign-in attempts · Helmet security headers · NoSQL injection sanitising · HTTP
parameter pollution guard · CORS locked to your own domain · upload restricted to
images under 5MB · server always recalculates order totals from live prices, never
from anything the browser sends.

---

## Going live

**1. Database.** Create a free cluster at mongodb.com/atlas, add a database user,
allow access from your server's IP, and copy the connection string into `MONGO_URI`.
Atlas is a replica set, so order placement runs in a proper transaction.

**2. Environment.** On your production server set:

```
NODE_ENV=production
MONGO_URI=<your atlas string>
JWT_SECRET=<long random string>
COOKIE_SECURE=true
CLIENT_URL=https://yourdomain.com
SERVER_URL=https://yourdomain.com
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
```

**3. Build and run.** The API serves the built React app when `NODE_ENV=production`,
so one process can host the whole site:

```bash
cd client && npm install && npm run build
cd ../server && npm install && npm run seed && npm start
```

Put it behind Nginx or Caddy with HTTPS, and keep it running with PM2:

```bash
npm i -g pm2
pm2 start src/server.js --name arcane-mart
pm2 save && pm2 startup
```

If you host the API and the site on separate domains, set `VITE_API_URL` in
`client/.env` to the API origin before building.

**4. Product images.** Uploads are written to `server/uploads/`. Keep that folder on a
persistent disk and back it up — on platforms with ephemeral storage (Heroku, some
container hosts) move uploads to S3, Cloudinary or a mounted volume, or images will
disappear on redeploy.

**5. The cash-on-delivery notice.** The green strip above the navigation, the hero
badge and the dark band on the home page all announce cash on delivery. Edit the strip
in `client/src/components/AnnouncementBar.jsx` and the band in `client/src/pages/Home.jsx`
if the wording or the offer changes.

**6. After deploying.** Sign in as admin, change the seeded password, delete the demo
products, add your own categories and stock, and set your real phone number, email and
address in `client/src/components/Footer.jsx`.

---

## API reference

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Public |
| GET / PUT | `/api/auth/me`, `/api/auth/profile` | Signed in |
| POST / DELETE | `/api/auth/addresses`, `/api/auth/addresses/:id` | Signed in |
| GET | `/api/products`, `/api/products/:slug` | Public |
| POST / PUT / DELETE | `/api/products`, `/api/products/:id` | Admin |
| GET | `/api/categories`, `/api/banners` | Public |
| POST / PUT / DELETE | `/api/categories/:id`, `/api/banners/:id` | Admin |
| GET / POST / PUT / DELETE | `/api/cart` | Signed in |
| POST / GET | `/api/orders`, `/api/orders/mine`, `/api/orders/:id` | Signed in |
| PUT | `/api/orders/:id/cancel` | Order owner |
| GET / PUT | `/api/orders`, `/api/orders/:id/status`, `/api/orders/:id/payment` | Admin |
| GET | `/api/orders/stats/overview`, `/api/users` | Admin |

Product list supports `?q=&category=&min=&max=&sort=&page=&limit=&featured=&inStock=`.

## Changing the brand

- Store name: search for "Arcane Mart" in `client/src/components/Logo.jsx`,
  `Footer.jsx` and `client/index.html`
- Logo: replace `client/public/logo.png`
- Colours: `client/tailwind.config.js` — `leaf`, `wash`, `sprout`, `ink`
- Layout width: `.wrap` in `client/src/index.css` (currently 1600px max)
- Currency and delivery fee: `SHIPPING_FLAT`, `FREE_SHIPPING_OVER` in `server/.env`,
  and the matching display constants in `client/src/pages/Cart.jsx` and `Checkout.jsx`
