# SpendWise - Expense Tracker Mini-App

## Overview

SpendWise is a mobile expense tracking application built with Expo (React Native) and an Express.js backend server. Users can view, search, filter, and add financial transactions. The app features a FinTech-focused UI with category filtering, pull-to-refresh, search by merchant name, transaction detail views, and a form to add new transactions. The currency is Nigerian Naira (₦).

The project follows a full-stack architecture: the Expo app handles the mobile/web frontend, while an Express server provides API endpoints and serves the production web build. Currently, transaction data is managed client-side with Zustand + AsyncStorage and seeded from mock data, but the project includes Drizzle ORM configuration and a PostgreSQL schema ready for server-side data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo / React Native)
- **Framework**: Expo SDK 54 with expo-router for file-based routing (typed routes enabled)
- **Language**: TypeScript with strict mode
- **Navigation**: File-based routing via expo-router with a tab layout (`(tabs)/`) and a stack for detail screens (`transaction/[id]`)
- **Tab screens**: Transaction list (`index.tsx`) and Add Transaction (`add.tsx`)
- **Styling**: React Native `StyleSheet` with a centralized color constants file (`constants/colors.ts`)
- **Fonts**: DM Sans (400, 500, 600, 700) loaded via `@expo-google-fonts/dm-sans`
- **Platform support**: iOS, Android, and Web (with platform-specific adjustments like keyboard handling and tab bar styling)

### State Management
- **Zustand** store (`lib/transactions-store.ts`) manages all transaction state
- **AsyncStorage** provides client-side persistence — transactions survive app restarts
- Mock data (`lib/mock-data.ts`) seeds the store on first launch
- The store exposes: `loadTransactions`, `addTransaction`, `getTransaction`, `refreshTransactions`
- Store is initialized in `_layout.tsx` via a `StoreInitializer` component

### Backend (Express.js)
- **Server**: Express 5 running on the same Replit instance, serves API routes and static web builds
- **Routes**: Registered in `server/routes.ts` — currently minimal, prefixed with `/api`
- **Storage interface**: `server/storage.ts` defines an `IStorage` interface with in-memory implementation (`MemStorage`)
- **CORS**: Configured for Replit domains and localhost development
- **Build scripts**: Production builds use esbuild for server bundling; Expo web is built via a custom `scripts/build.js`

### Database (Drizzle + PostgreSQL)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **Schema**: Defined in `shared/schema.ts` — currently has a `users` table (id, username, password)
- **Config**: `drizzle.config.ts` expects `DATABASE_URL` environment variable
- **Migration**: Use `npm run db:push` (drizzle-kit push) to sync schema to database
- **Note**: The database schema currently only has users. Transaction data lives client-side. When adding server-side transaction persistence, add a transactions table to `shared/schema.ts` and create corresponding API routes.

### Data Flow
- **Current**: Transactions are stored locally via AsyncStorage, loaded into Zustand on app start, and filtered/searched in-memory using `useMemo`
- **API Client**: `lib/query-client.ts` has TanStack React Query setup with `apiRequest` helper and `getQueryFn` factory, ready for server API integration
- **Types**: Transaction types defined in `lib/types.ts` — `Transaction`, `Category`, `TransactionStatus`

### Key Components
| Component | Purpose |
|-----------|---------|
| `TransactionCard` | Renders a single transaction in the list with category icon and formatted amount |
| `SummaryCard` | Shows total spending and transaction count |
| `CategoryChip` | Horizontally scrollable filter chip with haptic feedback |
| `SearchBar` | Text input for merchant name search with clear button |
| `ErrorBoundary` | Class component error boundary with fallback UI |
| `KeyboardAwareScrollViewCompat` | Cross-platform keyboard-aware scroll view |

### Scripts
- `npm run expo:dev` — Start Expo dev server (configured for Replit)
- `npm run server:dev` — Start Express dev server with tsx
- `npm run db:push` — Push Drizzle schema to PostgreSQL
- `npm run expo:static:build` — Build static web bundle
- `npm run server:build` — Bundle server with esbuild
- `npm run server:prod` — Run production server

## External Dependencies

### Core Frameworks & Libraries
- **Expo SDK 54** — React Native framework with managed workflow
- **React 19.1** / **React Native 0.81** — UI framework
- **expo-router 6** — File-based routing with typed routes
- **TypeScript** — Type safety throughout

### State & Data
- **Zustand** — Lightweight state management for transactions
- **@react-native-async-storage/async-storage** — Local persistence
- **@tanstack/react-query** — Server state management (configured, ready for API use)
- **Drizzle ORM** + **drizzle-zod** — Database ORM and validation
- **pg** — PostgreSQL client (requires `DATABASE_URL` env var)
- **Zod** — Schema validation

### UI & UX
- **@expo/vector-icons** (Ionicons, Feather) — Icon library
- **@expo-google-fonts/dm-sans** — Typography
- **expo-haptics** — Haptic feedback on interactions
- **expo-blur** — Blur effects for tab bar
- **expo-glass-effect** — Liquid glass effects (iOS 26+)
- **expo-linear-gradient** — Gradient backgrounds
- **react-native-gesture-handler** — Touch gestures
- **react-native-reanimated** — Animations
- **react-native-safe-area-context** — Safe area insets
- **react-native-screens** — Native screen containers
- **react-native-keyboard-controller** — Keyboard-aware views

### Server
- **Express 5** — HTTP server
- **http-proxy-middleware** — Proxy for development
- **esbuild** — Server bundling for production

### Database
- **PostgreSQL** — Primary database (provision via Replit and set `DATABASE_URL`)
- Schema currently has `users` table; transactions are client-side only