# TrendBasket — React E-Commerce Web Application

TrendBasket is a clean, responsive e-commerce web application built with React, React Router DOM, plain CSS, Browser Local Storage, and an Express backend providing HS256 JWT authentication.

## Features

- **Home Page**: Promotional banner, editorial hero section, API-driven featured category cards, and featured products.
- **Shop by Category**: Fetches high-resolution products from `https://dummyjson.com`, derives live categories directly from the API products, and supports category filtering, keyword search, and pagination.
- **Product Details Page**: View product descriptions, brands, ratings, stock counts, and add custom quantities to the cart.
- **Persistent Shopping Cart**: Add items without duplicate entries, adjust quantities (minimum 1), remove items, calculate subtotal/shipping/total, persist across refreshes via `localStorage`, and complete order checkout.
- **JWT Authentication & Protected Profile**: Register, log in, restore sessions across page refreshes via `HttpOnly` JWT cookie + in-memory `Authorization: Bearer` header, protect `/profile`, edit account details, view order history, and log out.

## Folder Structure

```text
api/
  index.ts                # Vercel Serverless Function & shared Express API (JWT auth, scrypt, orders)
server.ts                 # Local Express + Vite dev/production server on port 3000
vercel.json               # Vercel build settings, /api rewrite, and SPA fallback routing
src/
  components/             # Reusable UI components (Navbar, Footer, HeroCarousel, ProductCard, ThemeToggle, etc.)
  context/                # AuthContext, CartContext, WishlistContext, and ThemeContext
  data/                   # customProducts.js (VS Code product catalog) & offline fallback products.js
  pages/                  # Home, Categories, ProductDetails, Cart, Wishlist, Orders, Profile, Login, Signup, NotFound
  services/               # authService.js and productService.js (merges customProducts + DummyJSON)
  styles/                 # global.css and components.css (plain CSS with light/dark tokens)
  utils/                  # currency.js (INR formatting) & storage.js safe Local Storage helpers
  App.jsx                 # Route layout and Context providers
  main.jsx                # React root mount
```

## Getting Started Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (Express API + Vite frontend on port 3000):
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket and import it in [Vercel](https://vercel.com/new) (or run `vercel` via the Vercel CLI).
2. Vercel reads `vercel.json` automatically:
   - Builds the Vite frontend with `npm run build` into `dist/`
   - Routes `/api/*` requests to the Express serverless handler in `api/index.ts`
   - Rewrites client-side React Router paths to `/index.html`
3. In **Vercel Project Settings → Environment Variables**, add:
   - `JWT_SECRET`: a random string of at least 16 characters so authentication tokens remain valid across serverless invocations.
4. Note on serverless storage: on Vercel, user and order JSON storage writes to `/tmp/trendbasket-data` (ephemeral across cold starts), while cart and wishlist items persist in the browser's `localStorage`.

