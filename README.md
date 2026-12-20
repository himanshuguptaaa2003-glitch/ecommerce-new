# Jahnvi's Shopper Stop 🎀

A pink, girly e-commerce web app built as a school project.
For a short, simple explanation, see **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)**.

---

## 1. What your computer needs

| Tool | Version | Where to get it | Check it works |
|---|---|---|---|
| **Node.js** (includes npm) | 20 or newer (22 LTS recommended) | https://nodejs.org | `node -v` |
| **Git** (optional, to clone) | any | https://git-scm.com | `git --version` |
| **A code editor** (optional) | any | VS Code: https://code.visualstudio.com | — |
| **A web browser** | Chrome / Edge / Safari / Firefox | — | — |
| **A free Neon account** | — | https://neon.tech | — |

Also needed: an internet connection, because the database is online.
It works on Windows, macOS and Linux.

---

## 2. Run it step by step

### Step 1: Get the code
Either unzip `jahnvis-shopper-stop.zip`, or clone it:
```bash
git clone https://github.com/himanshuguptaaa2003-glitch/ecommerce-new.git jahnvis-shopper-stop
```
Then open a terminal **inside the project folder**:
```bash
cd jahnvis-shopper-stop
```

### Step 2: Install the packages
```bash
npm install
```
This takes 1–3 minutes and creates a `node_modules` folder.

### Step 3: Create a database on Neon
1. Sign in at https://neon.tech, click **New Project**, choose any name and a region, then **Create**.
2. On the project dashboard, click **Connect**.
3. With **Connection pooling ON**, copy the string. Its host contains `-pooler`. This is your `DATABASE_URL`.
4. Turn **Connection pooling OFF** and copy the string again. This is your `DIRECT_URL`.

### Step 4: Create the `.env` file
Copy the template:
```bash
cp .env.example .env
```
On Windows Command Prompt, use `copy .env.example .env` instead.

Open `.env` in an editor and fill in the three values:
```env
DATABASE_URL="postgresql://...-pooler....neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://....neon.tech/neondb?sslmode=require"
JWT_SECRET="any-long-random-text"
```
To make a random `JWT_SECRET`, run either of these:
```bash
openssl rand -hex 32
```
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
> ⚠️ `.env` holds your database password. Never share it or upload it to GitHub.

### Step 5: Create the tables
```bash
npx prisma migrate deploy
```

### Step 6: Add demo data
This adds users, 6 categories, 24 products and reviews:
```bash
npm run seed
```

### Step 7: Start the website
```bash
npm run dev
```
Open **http://localhost:3000** in your browser. 🎉
To stop the server, press `Ctrl + C` in the terminal.

---

## 3. Log in and try it

| Role | Email | Password |
|---|---|---|
| Customer | jahnvi@example.com | jahnvi123 |
| Admin | admin@shopperstop.com | admin123 |

**Test card:** `4242 4242 4242 4242`, expiry `12/30`, CVV `123`.
Payments are simulated. No bank or payment gateway is ever contacted.

**Try this flow:** log in → add a product to the bag → Checkout → enter an address → pay with the test card → see the order and receipt.
Then log in as the admin and open **/admin**.

---

## 4. Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the site for development (http://localhost:3000) |
| `npm run seed` | Reset the database to the demo data |
| `npm test` | Run the payment unit tests |
| `npm run db:studio` | Open a visual viewer for the database |
| `npm run build` then `npm start` | Production build, then run it |

---

## 5. Common problems

| Problem | Fix |
|---|---|
| `node` or `npm` is "not found" | Install Node.js, then close and reopen the terminal |
| `P1001: Can't reach database server` | `.env` still has placeholder values, or there's no internet. Paste the real Neon strings. |
| `Environment variable not found: DATABASE_URL` | The `.env` file is missing, or it isn't in the project folder |
| Port 3000 already in use | Stop the other server, or run `npm run dev -- -p 3001` |
| Products page is empty | Run `npm run seed` |

---

## 6. Features

**Shop:**
- Home page with a hero, category tiles, new arrivals and bestsellers
- Product listing with search, a category filter, a price filter and sorting
- Product pages with stock, star ratings and reviews
- Wishlist
- Shopping bag saved in the database
- Checkout: address, then a simulated payment, then order placed
- Order history and printable receipts
- A top loading bar while pages change

**Accounts:** email and password signup and login. Passwords are hashed with bcrypt, and the session is a JWT in an httpOnly cookie.

**Admin panel** (`/admin`, admin accounts only):
- Dashboard showing revenue, orders, products, customers and low stock
- Add, edit and delete products, with a live image preview
- Move orders through Placed → Shipped → Delivered

## 7. Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16, App Router, TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL on Neon |
| ORM | Prisma 6 |
| Auth | bcryptjs + jose (JWT in a cookie) |
| Hosting | Vercel |

**Why there is no separate backend server:** pages are React Server Components that query the database directly with Prisma. Writes go through route handlers in `app/api/...`, which are real HTTP endpoints. Next.js runs both, so this one project is the whole app.

## 8. Folder structure

```
app/          pages (URLs) and app/api/ endpoints
components/   reusable UI pieces (header, product card, forms…)
lib/          helpers: database, login, payment checks, money format
prisma/       database schema, migrations, seed script, product data
tests/        unit tests
public/       static files
```

## 9. API

| Method | Path | What it does |
|---|---|---|
| POST | /api/auth/signup | Create an account and log in |
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Log out |
| GET / POST | /api/cart | Read the bag / add an item |
| PATCH / DELETE | /api/cart/:id | Change the quantity / remove an item |
| GET / POST | /api/wishlist | Read / toggle a product |
| POST | /api/checkout/address | Save the delivery address |
| POST | /api/checkout/pay | Simulated payment → creates the order |
| GET | /api/orders | The current user's orders |
| POST | /api/admin/products | Create a product (admin) |
| PATCH / DELETE | /api/admin/products/:id | Edit / delete a product (admin) |
| PATCH | /api/admin/orders/:id | Change an order's status (admin) |

## 10. Three database decisions

1. **Prices are whole rupees stored as `Int`, never `Float`.** Floats can't store money exactly.
2. **`OrderItem` copies the product's name, price and image.** Old receipts don't change if a product is repriced.
3. **Placing an order is one `prisma.$transaction`.** The order, the stock decrease and emptying the bag all happen together, or none of them happen.

## 11. Deploying to Vercel

1. Push the code to GitHub.
2. Go to vercel.com → **Add New → Project** and import the repo.
3. Under **Environment Variables**, add `DATABASE_URL`, `DIRECT_URL` and `JWT_SECRET`. Use the **real** values from `.env`, not the placeholders.
4. Click **Deploy**. Every push to `main` redeploys automatically.

The `build` script runs `prisma generate && prisma migrate deploy && next build`, so the tables are created automatically on deploy.
