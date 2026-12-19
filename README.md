# Jahnvi's Shopper Stop 🎀

A pink, girly e-commerce web app built as a school project.

## Features

**Shop** — home page with hero, category tiles, new arrivals and bestsellers · product listing with search, category filter, price filter and sorting · product pages with stock, star ratings and reviews · wishlist (heart on every product) · shopping bag saved in the database · checkout → address → simulated payment → order placed · order history and printable receipts.

**Accounts** — email + password signup/login. Passwords hashed with bcrypt; the session is a JWT in an httpOnly cookie.

**Admin panel** (`/admin`, admin accounts only) — dashboard (revenue, orders, products, customers, low stock) · add / edit / delete products with live image preview · move orders through Placed → Shipped → Delivered.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16, App Router, TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL on Neon |
| ORM | Prisma 6 |
| Auth | bcryptjs + jose (JWT in a cookie) |
| Hosting | Vercel |

### Why there is no separate backend server

Pages are React **Server Components** that query the database directly with Prisma. Writes go through **route handlers** in `app/api/...`, which are real HTTP endpoints (you can call them from Postman). Next.js runs both, so one project is the whole app.

## Local setup

```bash
npm install
cp .env.example .env      # then fill in your Neon strings and a JWT secret
npx prisma migrate dev    # create the tables
npm run seed              # demo users, 6 categories, 24 products, reviews
npm run dev               # http://localhost:3000
```

Other scripts: `npm test` (payment unit tests), `npm run db:studio` (browse the database).

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | jahnvi@example.com | jahnvi123 |
| Admin | admin@shopperstop.com | admin123 |

**Test card:** `4242 4242 4242 4242`, expiry `12/30`, CVV `123`. Payments are simulated — no bank or gateway is ever contacted.

## API

| Method | Path | What it does |
|---|---|---|
| POST | /api/auth/signup | Create account and log in |
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Log out (redirects to /) |
| GET / POST | /api/cart | Read bag / add item (upsert, capped at stock) |
| PATCH / DELETE | /api/cart/:id | Change quantity (qty < 1 removes) / remove |
| GET / POST | /api/wishlist | Read / toggle a product |
| POST | /api/checkout/address | Validate and save delivery address |
| POST | /api/checkout/pay | Simulated payment → creates the order |
| GET | /api/orders | Current user's orders |
| POST | /api/admin/products | Create product (admin) |
| PATCH / DELETE | /api/admin/products/:id | Edit / delete product (admin) |
| PATCH | /api/admin/orders/:id | Change order status (admin) |

## Three database decisions

1. **Prices are whole rupees stored as `Int`, never `Float`.** Floats can't represent money exactly and the error grows as you add up a cart.
2. **`OrderItem` copies the product's name, price and image.** If a product is repriced later, old receipts must not change.
3. **Placing an order is one `prisma.$transaction`.** Creating the order, decrementing stock and emptying the bag either all happen or none do — otherwise a failure halfway could take payment with no order, or sell the same item twice.

## Deploying to Vercel

1. Push to a GitHub repository.
2. vercel.com → New Project → import the repo.
3. Add `DATABASE_URL`, `DIRECT_URL` and `JWT_SECRET` as Environment Variables.
4. Deploy. Every push to `main` redeploys automatically.

Notes on the scripts in `package.json`:

- `"build": "prisma generate && prisma migrate deploy && next build"` — migrations must be applied to the live database on every deploy, and the Prisma client is regenerated first.
- `"postinstall": "prisma generate"` — Vercel caches `node_modules`, so without this the generated Prisma client can go stale and not match the schema.

SQLite can't be used on Vercel: serverless functions have a read-only, temporary filesystem, so a `.db` file can't be written and disappears between requests. That's why this project uses Postgres.
