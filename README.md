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
server.ts                 # Express server with JWT auth, scrypt hashing, and Vite integration
src/
  components/             # Reusable UI components (Navbar, Footer, ProductCard, CartItem, etc.)
  context/                # AuthContext and CartContext
  data/                   # Offline fallback catalog
  pages/                  # Home, Categories, ProductDetails, Cart, Profile, Login, Signup, NotFound
  services/               # authService.js and productService.js (DummyJSON API)
  styles/                 # global.css and components.css (plain CSS)
  utils/                  # storage.js safe Local Storage helpers
  App.jsx                 # Route layout and Context providers
  main.jsx                # React root mount
```

## Getting Started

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
