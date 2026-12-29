# TechCart — Electronics E-Commerce Website

**Tagline:** *Technology Made Easy. Shopping Made Smarter.*

A responsive, SEO-ready electronics e-commerce web application built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, and MySQL**.

---

## Key Features

- **Storefront Homepage:** Hero section, trust strip, interactive category cards, live product search, dynamic category filtering, sorting, About Us, Contact Us (demo validation), and responsive 4-column footer.
- **MySQL Product Catalog:** Loads products dynamically from MySQL via `GET /api/products` with skeleton loaders, error retry, and image fallbacks.
- **Secure User Accounts:** Registration with `bcryptjs` password hashing, login with 1-hour JWT tokens, protected profile page, and logout.
- **Shopping Cart & Demo Checkout:** `localStorage`-persisted cart with live quantity controls, item removal, Clear Cart, INR (`₹`) subtotal/total calculation, and a demo checkout modal with order confirmation (no real payment gateway).
- **SEO & Accessibility:** Unique `<title>` and meta descriptions, Open Graph/Twitter metadata, canonical URLs, JSON-LD structured data, `robots.txt`, `sitemap.xml`, skip-to-content link, semantic HTML, visible focus states, and toast notifications.

---

## Project Structure

```text
TechCart/
├── index.html          # Homepage & live product catalog
├── cart.html           # Shopping cart & demo checkout modal
├── login.html          # Customer login page
├── register.html       # Customer registration page
├── profile.html        # Protected customer profile page
├── styles.css          # Shared responsive blue-and-white design system
├── script.js           # Homepage nav, product search/filter/sort, auth nav, toast
├── cart.js             # Cart state, quantity controls, demo checkout logic
├── login.js            # Login form & JWT storage
├── register.js         # Registration form & validation
├── profile.js          # Protected profile fetch & logout
├── robots.txt          # Search engine crawl rules
├── sitemap.xml         # XML sitemap
├── images/             # Product images
├── BACKEND/
│   ├── db.js           # MySQL connection pool (supports optional DB_PORT & DB_SSL)
│   ├── server.js       # Express API & safe allowlisted static file server
│   ├── .env            # Local secrets (gitignored — never commit)
│   └── .env.example    # Environment variable template
├── package.json
└── .gitignore
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MySQL connectivity check |
| `GET` | `/api/products` | Public | Fetch all products from MySQL |
| `POST` | `/api/register` | Public | Register a new customer (`bcryptjs` hash) |
| `POST` | `/api/login` | Public | Authenticate & issue JWT (`1h` expiry) |
| `GET` | `/api/profile` | Bearer JWT | Fetch logged-in customer's profile |
| `GET` | `/api/users` | Bearer JWT | Fetch customer list (protected) |

---

## Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `BACKEND/.env.example` to `BACKEND/.env` and enter your local MySQL credentials and a strong `JWT_SECRET`.
3. **Ensure your MySQL tables exist** (`products` and `users` matching your current database schema).
4. **Start the server:**
   ```bash
   npm start
   ```
   *(Or use `npm run dev` to run with `nodemon`.)*
5. **Open the website:**
   Visit `http://localhost:5000` in your browser (Express safely serves the frontend pages and `/images` alongside `/api`). You can also use VS Code Live Server—the frontend automatically targets `http://localhost:5000/api` when opened from a different local port.

---

## Deployment Guide (Render + Hosted MySQL)

1. **Set up a hosted MySQL database** (for example: Aiven for MySQL, Railway MySQL, or TiDB Cloud Serverless). Import your existing `products` and `users` tables and data.
2. **Push this project to GitHub.** Confirm `BACKEND/.env` and `node_modules/` are **not** committed (already excluded by `.gitignore`).
3. **Create a Web Service on [Render](https://render.com):**
   - Connect your GitHub repository.
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. **Add Environment Variables in Render's dashboard:**
   - `DB_HOST` — hosted MySQL hostname
   - `DB_PORT` — hosted MySQL port (e.g., `3306` or provider port)
   - `DB_USER` — database user
   - `DB_PASSWORD` — database password
   - `DB_NAME` — database name
   - `DB_SSL` — set to `true` if your hosted MySQL requires TLS/SSL
   - `JWT_SECRET` — strong random string (32+ characters)
   - `ALLOWED_ORIGINS` *(optional)* — your deployed URL
5. **Verify the live deployment:**
   - Check `https://<your-app>.onrender.com/api/health` returns `{"status":"ok","database":"connected"}`.
   - Open `https://<your-app>.onrender.com/` and test products, registration, login, profile, cart, and demo checkout.
6. **Post-deployment SEO setup:**
   - Replace `https://example.com` in `index.html`, `cart.html`, `login.html`, `register.html`, `robots.txt`, and `sitemap.xml` with your final live domain.
   - Submit your live URL and `sitemap.xml` in **Google Search Console** to monitor indexing. (Deploying a site does **not** automatically guarantee Google indexing.)

---

## Testing Checklist

- Homepage loads with zero console errors
- Products load from MySQL (`GET /api/products`)
- Search, category cards, filter pills, and sort dropdown work
- Registration, login, protected profile, and logout work
- Unauthenticated `GET /api/users` returns `401`
- Cart add, `+` / `−`, remove, clear, subtotal/total, and demo checkout work
- Mobile layout works cleanly at ~375px, tablet (~768px), and desktop
- `BACKEND/.env` and `BACKEND/server.js` cannot be accessed directly via browser URL
