# DigitalBazaar Technical Specification

## Clone Target: Gumroad
**Reference:** https://gumroad.com  
Gumroad is the proven market leader for creator-friendly digital product sales. We replicate its core mechanics while adding innovation at the edges.

---

## Executive Summary

DigitalBazaar is a Gumroad-style platform enabling creators to upload, price, and sell digital products directly to customers. The platform handles payments, file delivery, customer management, and basic analytics.

### Core Value Proposition (The 90% - Clone)
- Zero-config checkout links for any digital product
- Simple file upload → pricing → publish workflow
- Automatic purchase email delivery with secure download links
- Creator dashboard with sales/revenue analytics
- Customer purchase library for easy re-downloads

### Innovation (The 10%)
- **Bundles:** Native product bundling system (buy multiple products together, create curated creator/storefront bundles)
- **Affiliate Marketplace:** Built-in affiliate program where creators can list products for others to promote (Gumroad Discover but for affiliates)
- **Pay-What-You-Want:** Every product supports custom pricing with minimum thresholds
- **Upsells:** Post-purchase one-click upsell offers (e.g., get the video course + templates for $X more)

---

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 14+ (App Router) | React SSR, API routes, Vercel deployment |
| Language | TypeScript | Type safety, better DX |
| Database | PostgreSQL + Prisma | Relational data, mature ORM |
| Auth | NextAuth.js + OAuth | Social login (Google, GitHub, Twitter) |
| Storage | Amazon S3 + CloudFront | Scalable file storage, CDN delivery |
| Payments | Stripe | Industry standard, handles checkout, webhooks |
| Email | Resend | Modern transactional email |
| Queue | Inngest / BullMQ | Async jobs (email sending, analytics) |
| Cache | Redis | Rate limiting, session cache |
| Search | PostgreSQL Full-Text | Built-in, sufficient for MVP |
| Analytics | Plausible (self-hosted) | Privacy-first analytics |

---

## Database Schema (Prisma)

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==================== USERS ====================

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  name          String?
  username      String    @unique // slug for: digitalbazaar.io/creatorname
  avatarUrl     String?
  bio           String?
  website       String?
  twitterHandle String?
  
  // Stripe Connect
  stripeConnectId String?
  stripeConnectEnabled Boolean @default(false)
  
  // Settings
  currency      Currency  @default(USD)
  emailNotifications Boolean @default(true)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  products      Product[]
  purchases     Purchase[]
  followers     Follower[] @relation("UserFollowers")
  following     Follower[] @relation("UserFollowing")
  sessions      Session[]
  
  @@map("users")
}

model Session {
  id           String   @id @default(uuid())
  userId       String
  token        String   @unique
  expiresAt    DateTime
  createdAt    DateTime @default(now())
  
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@map("sessions")
}

// ==================== PRODUCTS ====================

model Product {
  id            String    @id @default(uuid())
  slug          String    @unique // URL-safe name
  
  // Basic Info
  name          String
  description   String    @db.Text
  thumbnailUrl  String?   // Cover image
  coverColor    String?   // Hex color for fallback
  
  // Pricing
  price         Int       // In cents (e.g., 2000 = $20.00)
  isFree        Boolean   @default(false)
  allowPayWhatYouWant Boolean @default(false) // INNOVATION
  minPrice      Int?      // For PWYW
  
  // Status
  status        ProductStatus @default(DRAFT)
  publishedAt   DateTime?
  
  // Content
  fileUrl       String?   // Download location
  fileSize      Int?      // In bytes
  fileName      String?
  fileType      String?   // MIME type
  
  // Organization
  tags          Tag[]
  category      Category? @relation(fields: [categoryId], references: [id])
  categoryId    String?
  
  // Relations
  userId        String
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  purchases     Purchase[]
  bundleItems   BundleItem[]
  isBundleItem  Bundle[]  @relation("BundleProducts")
  upsells       Upsell[]  @relation("ProductUpsells")
  isUpsellFor   Upsell[]
  reviews       Review[]
  
  // Analytics
  viewCount     Int       @default(0)
  salesCount    Int       @default(0)
  revenueUSD    Int       @default(0)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([userId, status])
  @@index([categoryId])
  @@index([tags])
  @@map("products")
}

enum ProductStatus {
  DRAFT
  PUBLISHED
  UNLISTED
  ARCHIVED
}

enum Currency {
  USD
  EUR
  GBP
  CAD
  AUD
}

// ==================== BUNDLES (INNOVATION) ====================

model Bundle {
  id            String    @id @default(uuid())
  name          String
  description   String    @db.Text
  slug          String    @unique
  
  // Optional discount for buying together
  discountType  DiscountType @default(FIXED_AMOUNT)
  discountValue Int       // Amount in cents for FIXED_AMOUNT
  
  // Status
  status        ProductStatus @default(DRAFT)
  publishedAt   DateTime?
  
  // Relations
  products      Product[] @relation("BundleProducts")
  bundleItems   BundleItem[]
  
  userId        String
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@map("bundles")
}

model BundleItem {
  id          String   @id @default(uuid())
  bundleId    String
  bundle      Bundle   @relation(fields: [bundleId], references: [id], onDelete: Cascade)
  productId   String
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  
  createdAt   DateTime @default(now())
  
  @@unique([bundleId, productId])
  @@map("bundle_items")
}

enum DiscountType {
  FIXED_AMOUNT
  PERCENTAGE
}

// ==================== UPSELLS (INNOVATION) ====================

model Upsell {
  id              String   @id @default(uuid())
  
  // The product that triggers the upsell
  triggerProductId String
  triggerProduct   Product  @relation("ProductUpsells", fields: [triggerProductId], references: [id], onDelete: Cascade)
  
  // The upsell product
  upsellProductId String
  upsellProduct   Product  @relation("UpsellProducts", fields: [upsellProductId], references: [id], onDelete: Cascade)
  
  // Pricing
  upsellPrice     Int      // Special price for the upsell (usually lower)
  
  // Settings
  active          Boolean  @default(true)
  order           Int      @default(0)
  
  createdAt       DateTime @default(now())
  
  @@unique([triggerProductId, upsellProductId])
  @@map("upsells")
}

// ==================== PURCHASES & CHECKOUT ====================

model Purchase {
  id              String   @id @default(uuid())
  
  // Stripe reference
  stripePaymentIntentId String? @unique
  stripeCheckoutId      String? @unique
  
  // Buyer info
  customerEmail   String
  customerName    String?
  
  // User (if logged in, otherwise null)
  userId          String?
  user            User?    @relation(fields: [userId], references: [id])
  
  // Product(s)
