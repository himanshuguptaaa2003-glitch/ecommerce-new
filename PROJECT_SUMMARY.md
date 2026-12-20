# 🎀 Jahnvi's Shopper Stop — Project Summary

## What is it?
**Jahnvi's Shopper Stop** is an **online shopping website**, like a small Myntra or Nykaa, with a pink theme.

People can look at products, add them to a bag, and place an order. The shop owner (admin) can add new products and update orders.

> Payments are **pretend** (a demo). No real money is used.

---

## What can it do?

| 👩 For shoppers | 🛠️ For the shop owner (admin) |
|---|---|
| Sign up and log in | See total sales and orders |
| Search and filter products | Add new products |
| See ratings and reviews | Edit or delete products |
| Save favourites (wishlist ❤️) | Change order status (Placed → Shipped → Delivered) |
| Add to bag and check out | |
| Pay with a test card | |
| See old orders and print a receipt | |

---

## How does it work? (simple picture)

```
   You (browser)  ──►  Website (Next.js)  ──►  Database (Neon)
   click "Buy"         checks & saves          stores users,
                       the order               products, orders
```

1. **Front end**: the pages you see and click.
2. **Back end**: the hidden part that checks your login and saves your order.
3. **Database**: a big, organised notebook in the cloud that remembers everything.

---

## Technologies used

| Technology | What it does (in simple words) |
|---|---|
| **Next.js** (React) | Builds the website pages and the back end in one project |
| **TypeScript** | JavaScript with extra checks, so fewer mistakes |
| **Tailwind CSS** | Makes it look pretty (pink colours, layout) |
| **PostgreSQL on Neon** | The online database that stores all the data |
| **Prisma** | A helper that lets the code talk to the database easily |
| **bcrypt** | Scrambles passwords so nobody can read them |
| **JWT cookie** | Remembers that you are logged in |
| **Vercel** | Puts the website on the internet so anyone can open it |
| **GitHub** | Stores the code online and keeps its history |

---

## 3 smart ideas in this project
1. **Prices are whole numbers (₹)**, so totals are always exact.
2. **A receipt never changes**, even if the product price changes later.
3. **An order is "all or nothing"**: it saves the order, reduces stock and empties the bag together, or does none of them.

---

## One-line explanation for the teacher
> "I made a pink online shopping website using Next.js and a cloud database. Users can sign up, shop, add to bag and place orders with a demo payment, and an admin can manage products and orders. It is live on the internet using Vercel."
