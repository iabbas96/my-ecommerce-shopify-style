# Welcome to 08 Deployment

# Enterprise deployment Platform

## Task

the task is to Deploy the comprehensive enterprise platform with production-grade CI/CD automation, edge computing optimization, and monitoring systems that ensure exceptional performance, security, and reliability. Build deployment pipelines that meet enterprise requirements for your chosen industry's compliance, performance, and operational excellence standards.
with the followings:
->CI/CD pipelines that deploy your chosen platform with zero downtime
-> Industry-specific optimization for global performance and compliance requirements
-> Production monitoring that tracks performance across your entire application ecosystem
-> Security and compliance measures that protect user data according to your industry standards

## Description

# Enterprise Deployment Platform: E-commerce Platform(Shopify Style)

A production-ready Shopify-style e-commerce platform built with Next.js 16,
Prisma, Supabase, SWR, and TypeScript.

---

## Platform Choice: E-commerce (Shopify-style)

I chose the **E-commerce platform** for the following reasons:

1. **Broadest backend coverage** — covers all 5 integration steps naturally:
   data fetching, secure APIs, server actions, authentication, and full integration
2. **Real-world applicability** — every pattern learned here applies directly to
   production e-commerce systems used by millions of users
3. **Rich entity relationships** — Users, Products, Orders, and OrderItems create
   meaningful database relationships to work with
4. **Security-critical domain** — financial transactions demand proper auth,
   validation, and data protection — ideal for learning enterprise security patterns
5. **Well-documented patterns** — extensive community resources and best practices

---

## Tech Stack

| Technology   | Version | Purpose                                 |
| ------------ | ------- | --------------------------------------- |
| Next.js      | 16.1.6  | Full-stack React framework (App Router) |
| TypeScript   | 5.x     | Type safety across the entire codebase  |
| Prisma       | 6.19.2  | Type-safe database ORM                  |
| Supabase     | Latest  | PostgreSQL database hosting             |
| SWR          | Latest  | Data fetching, caching, revalidation    |
| Zod          | Latest  | Runtime API validation                  |
| bcryptjs     | Latest  | Password hashing (12 salt rounds)       |
| jsonwebtoken | Latest  | JWT authentication tokens               |
| Tailwind CSS | v4      | Utility-first styling                   |
| next-themes  | Latest  | Dark/Light mode                         |

---

## Backend Integration Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│  Store Page    Product Detail    Dashboard    Auth Pages     │
│  (SWR hooks)   (SWR hooks)      (SWR hooks)  (AuthContext)  │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP / Server Actions
┌─────────────────────▼───────────────────────────────────────┐
│                      API LAYER (Next.js)                     │
│  /api/products   /api/orders   /api/inventory               │
│  /api/analytics  /api/auth/*   /api/webhooks/orders         │
│                                                              │
│  Middleware: JWT validation, route protection               │
│  Validation: Zod schemas on all POST/PUT endpoints          │
└─────────────────────┬───────────────────────────────────────┘
                      │ Prisma ORM
┌─────────────────────▼───────────────────────────────────────┐
│                    DATABASE LAYER                            │
│              Supabase (PostgreSQL)                          │
│   Users  Products  Orders  OrderItems                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Features

# Customer Features

-> Browse product catalog with search, filter by category, sort
-> Product detail pages with stock indicators
-> Shopping cart with real-time total calculation
-> Secure checkout — creates real order in database
-> Register and login with JWT authentication
-> Dark/Light mode toggle

# The Admin Features

-> Dashboard with revenue analytics and stats
-> Add, edit, delete products
-> View and manage all orders
-> Inventory monitoring with low stock alerts
-> Top products by revenue leaderboard
-> Manual order creation

---

## The API Reference

# Products

```
GET    /api/products          — List all products (with search & category filter)
POST   /api/products          — Create product (admin)
GET    /api/products/:id      — Get single product
PUT    /api/products/:id      — Update product (admin)
DELETE /api/products/:id      — Delete product (admin)
```

# Orders

```
GET    /api/orders            — List all orders
POST   /api/orders            — Create order (authenticated)
GET    /api/orders/:id        — Get single order
PUT    /api/orders/:id        — Update order status
DELETE /api/orders/:id        — Delete order
```

# Authentication

```
POST   /api/auth/register     — Register new user
POST   /api/auth/login        — Login (sets httpOnly JWT cookie)
POST   /api/auth/logout       — Logout (clears cookie)
GET    /api/auth/me           — Get current user
```

# Other

```
GET    /api/inventory         — Stock levels and alerts
GET    /api/analytics         — Revenue, top products, order stats
GET    /api/webhooks/orders   — Webhook health check
POST   /api/webhooks/orders   — Update order status via webhook
```

---

## Database Schema

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String   // bcryptjs hashed
  name      String?
  role      Role     @default(CUSTOMER)
  orders    Order[]
  createdAt DateTime @default(now())
}

model Product {
  id          String      @id @default(cuid())
  name        String
  description String?
  price       Float
  stock       Int
  category    String
  imageUrl    String?
  orderItems  OrderItem[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

model Order {
  id        String      @id @default(cuid())
  userId    String
  user      User        @relation(...)
  status    OrderStatus @default(PENDING)
  total     Float
  items     OrderItem[]
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  productId String
  quantity  Int
  price     Float
}
```

---

## Project Structure

```
enterprise-platform/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── products/      # GET, POST + [id] GET, PUT, DELETE
│   │   │   ├── orders/        # GET, POST + [id] GET, PUT, DELETE
│   │   │   ├── inventory/     # GET — stock monitoring
│   │   │   ├── analytics/     # GET — revenue & stats
│   │   │   ├── auth/          # register, login, logout, me
│   │   │   └── webhooks/      # orders webhook
│   │   ├── actions/
│   │   │   ├── products.ts    # Server actions
│   │   │   └── orders.ts      # Server actions
│   │   ├── dashboard/         # Admin dashboard
│   │   ├── store/             # Public storefront + [id]
│   │   ├── login/             # Login page
│   │   ├── register/          # Register page
│   │   └── layout.tsx         # Root layout with providers
│   ├── components/
│   │   ├── CartSidebar.tsx    # Cart UI + checkout
│   │   ├── OrderForm.tsx      # Manual order form
│   │   ├── ProductForm.tsx    # Product creation form
│   │   ├── ThemeToggle.tsx    # Dark/Light toggle
│   │   └── ThemeProvider.tsx  # next-themes provider
│   ├── lib/
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx # Global auth state
│   │   │   └── CartContext.tsx # Global cart state
│   │   ├── hooks/
│   │   │   └── useStore.ts    # SWR hooks
│   │   ├── images.ts          # Unsplash image mapping
│   │   └── prisma.ts          # Prisma client singleton
│   └── middleware.ts          # Route protection
├── .env                       # Environment variables
├── next.config.ts             # Next.js config
├── tailwind.config.ts         # Tailwind config
├── tsconfig.json              # TypeScript config
├── package.json               # Dependencies
├── README.md                  # This file
└── PLATFORM-INSIGHTS.md       # Engineering insights
```

---

## Installation

Below is the procedure require to to the get the application running:

# Prerequisites

-> Node.js 18+
-> npm or yarn
-> Supabase account (free tier works)

1. Clone and install

```bash
git clone https://git.us.qwasar.io/08-deployment_207575_pnyt42/08-deployment.git
cd enterprise-deployment-platform
npm install
```

2. Configure environment variables

Create `.env` in project root:

```bash
DATABASE_URL="your-supabase-pooler-url?pgbouncer=true&connection_limit=1"
DIRECT_URL="your-supabase-direct-url"
JWT_SECRET="your-super-secret-jwt-key-minimum-32-chars"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"
WEBHOOK_SECRET="your-webhook-secret"
```

# 3. Setup database

```bash
npx prisma generate
npx prisma db push
npx prisma studio
```

# 4. Run development server

```bash
npm run dev
```

# 5. Create admin account

```bash
POST http://localhost:3000/api/auth/register
{
  "email": "admin@gmail.com",
  "password": "Admin123",
  "name": "Admin",
  "role": "ADMIN"
}
```

# Usage

# Open browser

- Store: http://localhost:3000
- Store: http://localhost:3000/store
- Dashboard: http://localhost:3000/dashboard
- Login: http://localhost:3000/login

# Deployment

Deployed on **Vercel** see `DEPLOYMENT-INSIGHTS.md` for full deployment guide.

# Production URL

🌐 https://enterprise-deployment-platform-three.vercel.app

### The Core Team

By: ABBAS IBRAHIM
OGTL ACADEMY

<span><i>Made at <a href='https://qwasar.io'>Qwasar SV -- Software Engineering School</a></i></span>
<span><img alt='Qwasar SV -- Software Engineering School's Logo' src='https://storage.googleapis.com/qwasar-public/qwasar-logo_50x50.png' width='20px' /></span>
