# SpendWise - Expense Tracker Mini-App

A production-quality React Native expense tracker built with Expo, TypeScript, and Zustand. Designed with a FinTech-focused UI that feels native, responsive, and trustworthy.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Architecture & Design Decisions](#architecture--design-decisions)
- [State Management](#state-management)
- [Getting Started](#getting-started)
- [Running the App](#running-the-app)
- [Sample Data](#sample-data)
- [Code Quality & Best Practices](#code-quality--best-practices)

---

## Overview

SpendWise is a mobile expense tracking application that allows users to view, search, filter, and add financial transactions. The app is built with a focus on clean architecture, intuitive UX, and production-ready code quality. All amounts are displayed in Nigerian Naira (&#8358;).

---

## Features

### A. Transaction List Screen
- Displays a scrollable list of transactions with amount, merchant name, category, and date
- **Pull-to-refresh** functionality to reload transaction data
- **Category filtering** via horizontally scrollable filter chips (All, Groceries, Transportation, Dining, Entertainment, Healthcare, Shopping)
- **Search functionality** by merchant name with real-time filtering and clear button
- Summary card showing total spending and transaction count
- Transaction count badge that updates based on active filters
- Empty state with descriptive messaging when no results match

### B. Transaction Detail Screen
- Navigate from the list to a detailed view by tapping any transaction
- Displays full transaction information: merchant, category, amount, date, status, transaction ID, and optional notes
- Color-coded status indicators (completed, pending, failed)
- Category-specific icons and color theming
- Back navigation with a clean top bar

### C. Add Transaction Screen
- Complete form with validation for amount, merchant, category, and date
- **Amount input** with Naira (&#8358;) currency symbol and decimal-pad keyboard
- **Category picker** with icon-based grid selection and haptic feedback
- **Date input** with YYYY-MM-DD format validation
- **Optional notes** field
- Real-time inline validation with error messages highlighted in red
- Haptic feedback on successful submission and validation errors
- Success alert with automatic navigation back to transaction list
- Form resets after successful submission

### D. Technical Requirements Met
- **TypeScript** used throughout the entire codebase
- **Zustand** for global state management with AsyncStorage persistence
- **Expo Router** for file-based navigation (React Navigation under the hood)
- **Responsive design** using safe area insets and platform-specific handling
- **Error handling** with ErrorBoundary component and form validation
- **Clean folder structure** with separation of concerns

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **React Native** | Cross-platform mobile framework |
| **Expo (SDK 54)** | Development platform and tooling |
| **TypeScript** | Type-safe JavaScript |
| **Expo Router** | File-based routing (built on React Navigation) |
| **Zustand** | Lightweight global state management |
| **AsyncStorage** | Local data persistence |
| **@expo/vector-icons** | Icon library (Ionicons) |
| **expo-haptics** | Haptic feedback on interactions |
| **DM Sans (Google Fonts)** | Custom typography |
| **react-native-keyboard-controller** | Keyboard-aware form handling |
| **expo-glass-effect** | iOS 26+ liquid glass tab bar support |

---

## Project Structure

```
├── app/                          # Screens (file-based routing)
│   ├── _layout.tsx               # Root layout (providers, fonts, store init)
│   ├── (tabs)/                   # Tab-based navigation group
│   │   ├── _layout.tsx           # Tab bar configuration (liquid glass + classic)
│   │   ├── index.tsx             # Transaction List Screen
│   │   └── add.tsx               # Add Transaction Screen
│   └── transaction/
│       └── [id].tsx              # Transaction Detail Screen (dynamic route)
│
├── components/                   # Reusable UI components
│   ├── TransactionCard.tsx       # Individual transaction list item
│   ├── CategoryChip.tsx          # Filter chip with haptic feedback
│   ├── SearchBar.tsx             # Search input with clear button
│   ├── SummaryCard.tsx           # Total spending summary card
│   ├── ErrorBoundary.tsx         # React error boundary (class component)
│   ├── ErrorFallback.tsx         # Error fallback UI
│   └── KeyboardAwareScrollViewCompat.tsx  # Keyboard-aware scroll wrapper
│
├── lib/                          # Business logic and data
│   ├── types.ts                  # TypeScript interfaces and type definitions
│   ├── mock-data.ts              # 20 sample transactions
│   ├── transactions-store.ts     # Zustand store with AsyncStorage persistence
│   └── query-client.ts           # React Query client configuration
│
├── constants/
│   └── colors.ts                 # Design system color tokens
│
├── assets/images/                # App icons and splash screen
├── server/                       # Express backend (API + landing page)
├── app.json                      # Expo configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies and scripts
```

---

## Architecture & Design Decisions

### Navigation
- **Expo Router** provides file-based routing, mapping files in `app/` to routes automatically.
- The app uses a **tab layout** for the two main screens (Transactions list and Add) and a **stack screen** for the transaction detail view.
- Tab bar supports **liquid glass** on iOS 26+ via `NativeTabs` with an automatic fallback to a classic blurred tab bar on older devices and Android.

### Component Design
- Components are **self-contained** with their own styles using `StyleSheet.create()`.
- Each component handles its own states (pressed, selected, error) for a polished feel.
- Category-specific colors and icons are centralized in the color constants and mapped via lookup objects.

### Currency
- All monetary values are displayed in **Nigerian Naira (&#8358;)** using the Unicode character `\u20A6`.
- Amounts are formatted using `toLocaleString("en-NG")` for proper thousand separators and decimal places.

### Platform Handling
- Web platform receives explicit top/bottom insets (67px top, 34px bottom) to account for the Replit development environment.
- iOS/Android use `useSafeAreaInsets()` from `react-native-safe-area-context` for proper notch/Dynamic Island handling.
- Keyboard types are platform-aware (e.g., `numbers-and-punctuation` on mobile, `default` on web).

### Error Handling
- Global `ErrorBoundary` wraps the entire app with a restart button.
- Form validation provides inline error messages with red highlighting.
- Haptic feedback differentiates success and error states.

---

## State Management

### Why Zustand?
Zustand was chosen over Context API and Redux for several reasons:

1. **Minimal boilerplate** - No providers, reducers, or action creators needed
2. **No re-render cascading** - Components only re-render when their subscribed state slice changes
3. **Simple API** - `create()` to define store, hook-based selectors to consume
4. **Built-in performance** - Automatic shallow comparison prevents unnecessary renders
5. **Easy persistence** - Straightforward AsyncStorage integration without middleware complexity

### Store Architecture

```typescript
// lib/transactions-store.ts

const useTransactionsStore = create<TransactionsState>((set, get) => ({
  // State
  transactions: [],
  isLoading: true,

  // Actions
  loadTransactions: async () => { ... },
  addTransaction: (tx) => { ... },
  getTransaction: (id) => { ... },
  refreshTransactions: async () => { ... },
}));

// Derived selectors (computed outside store for optimal re-renders)
export function useTotalSpent() { ... }
export function useCategoryTotals() { ... }
```

### Data Flow
1. **Initialization**: `StoreInitializer` component in root layout calls `loadTransactions()` on mount
2. **Persistence**: Transactions are saved to AsyncStorage on every mutation (add)
3. **First load**: If no stored data exists, mock data (20 transactions) is seeded and persisted
4. **Selectors**: Components subscribe to specific state slices to minimize re-renders:
   ```typescript
   const transactions = useTransactionsStore((s) => s.transactions);
   const isLoading = useTransactionsStore((s) => s.isLoading);
   ```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ installed
- **npm** or **yarn** package manager
- **Expo Go** app on your iOS or Android device (for mobile testing)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd spendwise

# Install dependencies
npm install
```

---

## Running the App

### Development Server

```bash
# Start the Expo development server
npx expo start

# Start the Express backend (for API support)
npm run server:dev
```

### Testing on Device
1. Install **Expo Go** from the App Store (iOS) or Play Store (Android)
2. Scan the QR code displayed in the terminal
3. The app will load on your device

### Testing on Web
1. Press `w` in the terminal after starting Expo
2. The app will open in your default browser at `http://localhost:8081`

---

## Sample Data

The app comes pre-loaded with 20 mock transactions across 6 categories:

| Category | Count | Example Merchants |
|---|---|---|
| Groceries | 4 | Whole Foods, Trader Joe's, Costco |
| Transportation | 4 | Shell Gas Station, Uber, Lyft, BP Gas Station |
| Dining | 4 | Olive Garden, Chipotle, Sushi Palace, Panera Bread |
| Entertainment | 3 | Netflix, Spotify, AMC Theaters |
| Healthcare | 2 | CVS Pharmacy, Dr. Smith Clinic |
| Shopping | 3 | Target, Nike Store, Amazon |

Transactions span from January 22 to February 10, 2024, with amounts ranging from &#8358;14.99 to &#8358;250.00. Two transactions have a "pending" status; the rest are "completed".

---

## Code Quality & Best Practices

### TypeScript
- Strict typing with explicit interfaces for all data models (`Transaction`, `Category`, `TransactionStatus`)
- Generic type parameters used with Zustand store (`create<TransactionsState>`)
- Proper type narrowing and null checks throughout

### React Native
- `StyleSheet.create()` for optimized styling
- `useCallback` and `useMemo` for performance optimization
- Platform-specific code via `Platform.OS` checks
- Safe area handling with `useSafeAreaInsets()`
- Keyboard-aware scrolling for form screens

### UI/UX
- Consistent color system defined in `constants/colors.ts`
- Category-specific color coding throughout the app
- Haptic feedback on key interactions (category selection, form submission)
- Pull-to-refresh on transaction list
- Empty states with descriptive messaging
- Press feedback on all interactive elements
- Custom Google Font (DM Sans) for a polished, professional feel

### Code Organization
- **Separation of concerns**: Types, data, state, components, and screens are in dedicated directories
- **Single responsibility**: Each component handles one concern
- **DRY principle**: Shared constants (colors, categories, icons) are centralized
- **Consistent naming**: PascalCase for components, camelCase for functions and variables

---

## Notes on Approach

1. **Zustand over Context**: Chose Zustand for its minimal boilerplate, built-in performance optimizations, and clean selector pattern. It avoids the provider nesting and re-render issues common with React Context.

2. **AsyncStorage for persistence**: Used AsyncStorage as the local persistence layer to keep the app self-contained. Data persists across app restarts without requiring a backend database.

3. **File-based routing**: Expo Router was used for navigation, providing a clean mapping between file structure and routes. The tab layout handles the main screens, while the dynamic `[id]` route handles detail views.

4. **Mock data seeding**: On first launch, 20 realistic transactions are seeded into AsyncStorage. Subsequent launches load from storage, preserving any user-added transactions.

5. **Naira currency**: All amounts display in Nigerian Naira (&#8358;) with proper locale formatting for consistency in a FinTech context.

6. **iOS 26+ support**: The tab bar automatically uses liquid glass styling on iOS 26+ devices via `NativeTabs`, falling back to a blurred tab bar on older devices.

---

Built with care for the Softnet Limited React Native Developer assessment.
