# ProShop eCommerce Platform

## Overview
Full-stack MERN eCommerce application with a comprehensive admin dashboard, chatbot, interactive map, accessibility features, and enhanced UI/UX.

## Architecture

### Backend (Node.js/Express/MongoDB)
- **Entry:** `backend/server.js` — Express server on port 5000
- **Database:** MongoDB via Mongoose (configured in `.env` as `MONGO_URI`)
- **Auth:** JWT stored in HTTP-only cookies

#### Routes
| Route | Description |
|-------|-------------|
| `/api/products` | Products CRUD + category filter + search |
| `/api/users` | User auth, register, profile, admin user management |
| `/api/orders` | Orders CRUD |
| `/api/categories` | Category management (admin) |
| `/api/feedback` | Customer feedback with 250-word limit |
| `/api/reports/summary` | Sales stats, revenue, top products (admin) |
| `/api/upload` | Image upload |
| `/api/config/paypal` | PayPal client config |

### Frontend (React 18 / Redux Toolkit / React Bootstrap)
- **Entry:** `frontend/src/index.js`
- **State:** Redux Toolkit + RTK Query (API slices in `frontend/src/slices/`)
- **Routing:** React Router v6

#### Key Screens
- `/` — Home with hero, carousel, category grid, product list, store map
- `/search?keyword=X&category=Y` — Filtered products
- `/product/:id` — Product detail
- `/login` — Customer login
- `/register` — Customer registration (with reCAPTCHA + password strength)
- `/feedback` — Contact/feedback form (250-word limit)
- `/admin/login` — **Separate admin login** (admin-only portal)
- `/admin/dashboard` — Admin overview stats
- `/admin/productlist` — Product management
- `/admin/categorylist` — Category management
- `/admin/orderlist` — Order management
- `/admin/userlist` — User management
- `/admin/reports` — Sales reports + charts
- `/admin/feedbacks` — Customer feedback management

#### Key Components
- `Header` — Navbar with search+categories, dark mode, accessibility bar
- `Footer` — Rich footer with links, social icons, payment info
- `Chatbot` — Rule-based FAQ chatbot (floating button)
- `MapComponent` — Leaflet map with store locations
- `AccessibilityBar` — Font size controls + high contrast toggle
- `SearchBox` — Keyword + category dropdown search

## Features Added
1. **Enhanced Frontend Design** — Hero section, category grid, product description cards, features strip
2. **Accessibility** — Skip link, ARIA labels, font size controls, high contrast mode, keyboard navigation
3. **Search with Categories** — Dropdown filter by product category + keyword search
4. **Chatbot** — Rule-based FAQ bot with quick-reply chips
5. **Store Map** — Leaflet/OpenStreetMap with store pins
6. **Favicon** — Proper tab icon configured
7. **Admin Dashboard** — Stats cards, top products, quick links, low stock alerts
8. **Category Management** — Full CRUD for product categories
9. **Reports Screen** — Monthly bar chart, revenue stats, top products
10. **Feedback Management** — Admin inbox with status tracking
11. **Separate Admin Login** — `/admin/login` route (requires `isAdmin` flag)
12. **Enhanced Registration** — Name validation (2-50 chars), password strength meter, show/hide toggle, reCAPTCHA
13. **Feedback Form** — Subject dropdown, 250-word limit with live counter and progress bar
14. **Sales Reports API** — Revenue aggregation, monthly trends, inventory status

## Environment Variables (`.env`)
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/proshop
JWT_SECRET=abc123
PAYPAL_CLIENT_ID=sb
PAGINATION_LIMIT=8
```

## Running the App
- **Backend:** `npm run server` (nodemon on port 5000)
- **Frontend:** `npm run client` (React dev server on port 3000)
- **Both:** `npm run dev`

## Packages Added
- `react-google-recaptcha` — reCAPTCHA v2 on registration
- `react-leaflet` + `leaflet` — Interactive store map

## Notes
- reCAPTCHA uses Google's test site key (`6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI`) for development — always passes. Replace with production keys before going live.
- The map uses OpenStreetMap tiles (100% free, no API key needed).
- MongoDB must be running locally or provide a remote URI in `.env`.
