# ProShop eCommerce Platform

## Overview
Full-stack MERN eCommerce application with a comprehensive admin dashboard, chatbot, interactive map, accessibility features, wishlist, product comparison, coupon codes, newsletter signup, and enhanced UI/UX throughout.

## Architecture

### Backend (Node.js/Express/MongoDB)
- **Entry:** `backend/server.js` — Express server on PORT 5001
- **Database:** Local MongoDB at `mongodb://127.0.0.1:27017/proshop` (started via `start.sh`)
- **Auth:** JWT stored in HTTP-only cookies
- **Seeder:** `backend/seeder.js` — run to populate 12 sample products + 3 users

#### Routes
| Route | Description |
|-------|-------------|
| `/api/products` | Products CRUD + category filter + search |
| `/api/users` | Auth, register, profile, admin mgmt, wishlist |
| `/api/users/wishlist` | GET/DELETE (clear) wishlist |
| `/api/users/wishlist/:productId` | POST (add) / DELETE (remove) from wishlist |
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
- **Port:** 5000 (dev server)

#### All Screens / Routes
| Path | Screen |
|------|--------|
| `/` | Home — hero, carousel, category grid, products, map |
| `/product/:id` | Product detail — image gallery, tabs, related products |
| `/cart` | Cart — coupon codes, order summary, free-shipping indicator |
| `/wishlist` | Wishlist — saved products, move-to-cart |
| `/compare` | Product comparison — up to 3 products side-by-side |
| `/login` | Customer login |
| `/register` | Registration — validation, password strength, reCAPTCHA |
| `/profile` | User profile |
| `/feedback` | Contact/feedback form (250-word limit) |
| `/admin/login` | Separate admin portal login |
| `/admin/dashboard` | Admin stats overview |
| `/admin/productlist` | Product management |
| `/admin/categorylist` | Category management |
| `/admin/orderlist` | Order management |
| `/admin/userlist` | User management |
| `/admin/reports` | Sales reports + charts |
| `/admin/feedbacks` | Customer feedback inbox |

#### Key Components
- `Header` — Navbar with search+categories, wishlist badge, dark mode, accessibility bar
- `Footer` — Rich footer with newsletter signup (10% discount offer), social icons, links
- `Product` — Card with wishlist heart + compare scale icons on hover
- `Chatbot` — Rule-based FAQ chatbot (floating button)
- `MapComponent` — Leaflet/OpenStreetMap with store locations
- `AccessibilityBar` — Font size controls + high contrast toggle
- `SearchBox` — Keyword + category dropdown combined search

## Features (Complete List)
1. **Hero Section** — Gradient banner, stats, CTA buttons
2. **Category Grid** — Filter by category with emoji icons
3. **Product Cards** — Wishlist ❤️ + Compare ⚖️ action buttons on hover, brand/category labels, stock badges
4. **Product Detail Page** — Image thumbnail picker, tabs (Reviews/Specs/Shipping), star picker, related products
5. **Wishlist** — Save/unsave from any product card or detail page; badge count in navbar
6. **Product Comparison** — Compare up to 3 products side-by-side at `/compare`
7. **Cart** — Coupon codes (SAVE10/SAVE20/PROSHOP15/FREESHIP), free-shipping progress, secure badges
8. **Newsletter Signup** — Footer email capture with 10% discount code WELCOME10
9. **Chatbot** — Rule-based FAQ bot with quick-reply chips
10. **Store Map** — Leaflet/OpenStreetMap with 3 store pins
11. **Accessibility** — Skip link, ARIA labels, font size controls, high contrast, keyboard nav
12. **Search with Categories** — Combined keyword + category dropdown in navbar
13. **Admin Dashboard** — Stats cards, top products, quick links, low-stock alerts
14. **Category Management** — Full CRUD for product categories
15. **Reports Screen** — Monthly bar chart, revenue stats, top products
16. **Feedback Management** — Admin inbox with status tracking
17. **Separate Admin Login** — `/admin/login` portal (requires `isAdmin` flag)
18. **Enhanced Registration** — Name validation, password strength meter, reCAPTCHA
19. **Feedback Form** — Subject dropdown, 250-word limit with live counter
20. **Dark Mode** — Full site dark/light toggle in navbar

## Startup
The `start.sh` script:
1. Starts local MongoDB (`mongod`) using `/tmp/mongodb-data`
2. Starts backend on port 5001
3. Starts frontend on port 5000

## Environment Variables
```
NODE_ENV=development
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/proshop
JWT_SECRET=<set in Replit secrets>
PAYPAL_CLIENT_ID=<set in Replit secrets>
PAGINATION_LIMIT=8
```

## Demo Accounts (after seeding)
| Email | Password | Role |
|-------|----------|------|
| admin@email.com | 123456 | Admin |
| john@email.com | 123456 | Customer |
| jane@email.com | 123456 | Customer |

## Coupon Codes
| Code | Benefit |
|------|---------|
| SAVE10 | 10% off |
| SAVE20 | 20% off |
| PROSHOP15 | 15% off |
| FREESHIP | Free shipping |

## Notes
- reCAPTCHA uses Google's test site key for development (always passes). Replace with production keys before going live.
- Map uses OpenStreetMap tiles (free, no API key).
- MongoDB runs locally via `/tmp/mongodb-data` — data persists across restarts but may reset if Replit container recycles. Run seeder again if needed.
