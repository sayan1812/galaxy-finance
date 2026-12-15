# Galaxy Finance

A full-stack personal finance management and wealth telemetry application that centralizes bank vaults, physical cash reserves, UPI/card outflows, budgets, recurring schedules, and interactive financial analytics in one unified workspace.

[View Live Project](https://galaxy-finance-pi.vercel.app/)

![React](https://img.shields.io/badge/React-19.2-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Firebase](https://img.shields.io/badge/Auth-Firebase-DD2C00?style=flat-square&logo=firebase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

---

## Table of Contents

- [Introduction](#introduction)
- [Live Project Preview](#live-project-preview)
- [Project Overview](#project-overview)
- [Important Features](#important-features)
- [How Galaxy Finance Works](#how-galaxy-finance-works)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Advantages of Galaxy Finance](#advantages-of-galaxy-finance)
- [Disadvantages and Limitations](#disadvantages-and-limitations)
- [Why Choose Galaxy Finance Over Other Finance Applications](#why-choose-galaxy-finance-over-other-finance-applications)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Design](#database-design)
- [Security and Privacy](#security-and-privacy)
- [Screenshots and User Interface](#screenshots-and-user-interface)
- [Future Enhancements](#future-enhancements)
- [Learning Outcomes](#learning-outcomes)
- [Contributing](#contributing)
- [License](#license)
- [Author and Project Information](#author-and-project-information)

---

## Introduction

**Galaxy Finance** (also branded in the client interface under the RupeeWise Finance identity) is a full-stack personal finance management web application designed to bring fragmented money tracking into a single structured ledger.

Personal financial activity is frequently spread across multiple savings accounts, UPI apps, credit cards, debit cards, and physical cash wallets. Without a unified system, users lose visibility into net liquid capital, recurring obligations, and category-level spending patterns.

Galaxy Finance solves this problem by providing:
- A centralized **Capital Solvency Engine** that combines bank vault balances and physical cash holdings into a live Net Available Capital view.
- Multi-channel income, expense, transfer, and adjustment tracking bound directly to individual bank accounts or an isolated Cash Wallet.
- Real-time category budgets, calendar views, financial reports (CSV and PDF), and visual analytics.
- Interactive 3D orbital views of accounts and monthly spending distribution powered by Three.js alongside standard 2D Recharts telemetry.

**Who benefits from Galaxy Finance:**
- Individuals managing multiple Indian or international bank accounts alongside daily UPI and cash transactions.
- Users who want strict manual/import control over their financial records without sharing sensitive net-banking passwords, PINs, or CVVs.
- Developers studying a React 19 + TypeScript + Express 5 + MongoDB Atlas full-stack application with Recharts, Framer Motion, GSAP ScrollTrigger, and Three.js integration.

---

## Live Project Preview

**Live Demo:** [https://galaxy-finance-pi.vercel.app/](https://galaxy-finance-pi.vercel.app/)

Explore the deployed application directly in your browser on desktop or mobile to test account onboarding, interactive transaction entry, 3D orbital visualization, calendar day breakdowns, and multi-format report exports.

![Galaxy Finance Brand Artwork](public/og-image.png)

*(Above: Project Open Graph banner stored at `public/og-image.png`. Dedicated application UI screenshots can be added in the [Screenshots and User Interface](#screenshots-and-user-interface) section.)*

---

## Project Overview

Galaxy Finance operates as a single-page React + TypeScript web application backed by an Express 5 REST API and MongoDB Atlas cloud database. The repository also contains an experimental Expo / React Native companion project under `mobile/`.

### End-to-End User Workflow
1. **Authentication:** A visitor lands on the interactive hero and authentication gate (`AuthScreen`), where they can register a new account, sign in with email and password, or continue with Firebase Google Single Sign-On.
2. **Account Initialization:** First-time users with zero connected accounts are guided to create their first bank vault (`SBI`, `HDFC`, `ICICI`, etc.) or initialize their physical Cash Wallet.
3. **Daily Transaction Recording:** Users record `INCOME`, `EXPENSE`, `TRANSFER`, or `ADJUSTMENT` entries via dedicated forms. Merchant names are automatically matched against built-in and learned keyword dictionaries to suggest categories, and potential duplicate entries trigger a confirmation prompt.
4. **Automated Balance Synchronization:** Every transaction bound to a bank vault atomically updates the account's MongoDB balance (`+amount` for income, `-amount` for expense, debit/credit across accounts for transfers). Physical cash entries update the Cash Wallet independently without altering bank balances.
5. **Telemetry & Reporting:** Across eight top-level workspace views (`Dashboard`, `Calendar`, `Banks & Vaults`, `Transactions`, `Reports`, `Budgets`, `Recurring`, `Settings`), users monitor net capital, category distribution, daily outflow trajectories, monthly budgets, and export statements as CSV or PDF.

---

## Important Features

All features listed below are verified directly against the current repository source code.

### 1. Authentication and Session Synchronization
- **What it does:** Supports email/password registration, email/password login, and Google OAuth sign-in.
- **How it works:** Standard credential flows hit `/api/v1/auth/register` and `/api/v1/auth/login`, hashing passwords with `bcryptjs` and returning a 7-day signed JWT (plus setting an `httpOnly` `rupeewise_session` cookie). Google OAuth uses Firebase Authentication popups on the client and synchronizes the user profile via `/api/v1/auth/google-sync`.
- **Implementation files:** `src/context/AuthContext.tsx`, `src/components/auth/AuthScreen.tsx`, `src/config/firebase.ts`, `server/routes/authMongo.js`.

### 2. Capital Solvency Dashboard & Financial Command Center
- **What it does:** Displays Net Available Capital (`Total Bank Balances + Physical Cash`), current month inflows/outflows, all-time cashflow totals, highest expense category, largest transaction, primary payment channel, and highest-balance bank vault.
- **How it works:** Real-time metrics are derived from user-scoped MongoDB records in `TransactionContext` and optionally verified against MongoDB aggregation pipelines at `GET /api/v1/dashboard/summary`. Rolling currency counters use Framer Motion springs (`AnimatedCounter`).

### 3. Multi-Vault Bank & Isolated Cash Wallet Management
- **What it does:** Tracks multiple bank accounts (`Savings`, `Current`, `Credit Card`, etc.) with masked account numbers (`XXXX XXXX 4521`), per-bank inflows/outflows, manual balance reconciliation (`POST /api/v1/accounts/:id/adjust`), and a physically isolated Cash Wallet.
- **How it works:** Bank CRUD and recalculation operations call `/api/v1/accounts*` endpoints backed by the MongoDB `Account` collection. Recalculation recomputes account balances from `openingBalance` and all linked transactions.

### 4. Comprehensive Transaction Ledger & Bank-to-Bank Transfers
- **What it does:** Supports creating, editing, duplicating, bulk-deleting, searching, and filtering transactions across `INCOME`, `EXPENSE`, `TRANSFER`, and `ADJUSTMENT` types and payment methods (`UPI`, `CASH`, `DEBIT_CARD`, `CREDIT_CARD`, `BANK_TRANSFER`, `OTHER`).
- **How it works:** Mutations update optimistic UI state while syncing with `/api/v1/transactions*` in MongoDB Atlas. Supports multi-criteria filtering (search text, date range, payment method, source, category, account, and amount bounds).

### 5. Automated Merchant Categorization & Duplicate Detection
- **What it does:** Auto-suggests transaction categories based on merchant/description keywords (including common Indian services such as Swiggy, Zomato, Blinkit, Uber, BESCOM, Airtel, Netflix, and Amazon) and warns users before saving potential duplicate records.
- **How it works:** Client-side services (`categorizationService.ts` and `duplicateDetectionService.ts`) score matches against reference IDs, amount, date, merchant similarity, and a 15-minute timestamp window, learning custom merchant-to-category rules in `localStorage`.

### 6. Custom Category Manager
- **What it does:** Allows users to create and delete personalized income/expense categories with custom colors and icons.
- **How it works:** Stored on the `User.customCategories` subdocument array in MongoDB via `/api/v1/categories` and `/api/v1/users/categories`.

### 7. Financial Analytics & Interactive 3D Galaxy Visualization
- **What it does:** Combines 2D Recharts visualizations (`ExpenseCategoryChart`, `IncomeExpenseChart`, `DailyExpenseChart`, `WhereIsMoneyGoingChart`, `PaymentMethodChart`) with an interactive lazy-loaded Three.js 3D orbital canvas (`FinancialGalaxy3D`) and an interactive telemetry bento grid (`GalaxyTelemetryBento`) featuring a rotatable dotted 3D globe and mini date-filter calendar.
- **How it works:** `FinancialGalaxy3D` renders connected bank vaults or top monthly expense categories as orbiting celestial spheres sized proportionally to financial volume, using an `IntersectionObserver` to pause WebGL frames when off-screen.

### 8. Calendar View with Itemized Day Drawer
- **What it does:** Renders Month and Year heat/summary views of daily inflows, outflows, and net balance.
- **How it works:** Clicking any calendar day opens `DayDetailDrawer` with day-specific KPIs and quick entry actions.

### 9. Budgets, Recurring Schedules & Report Exports (CSV / PDF)
- **What it does:** Configures monthly spending limits per category with near-limit/over-budget alerts (`BudgetAlertBanner`), tracks recurring inflow/outflow schedules with due counters, and exports filtered ledgers to CSV or formatted multi-table PDF reports via `jspdf` and `jspdf-autotable`.
- **Current persistence note:** In the current active frontend (`TransactionContext.tsx`), category budgets, recurring schedules, and UI preferences persist in browser `localStorage`, whereas legacy Express routes (`/api/budgets`, `/api/reports`, `/api/calendar`, `/api/settings`) exist against the SQLite fallback (`server/db.js`).

### 10. Balance Masking, Themes, Motion System & Complete Data Wipe
- **What it does:** Provides one-click privacy masking (`Eye`/`EyeOff`), Dark/Light/Galaxy theme modes (defaulting to Dark `#080D13`), reduced-motion support (`MotionConfig reducedMotion="user"`), desktop/mobile responsive shells (sidebar + mobile bottom navigation bar + slide-out drawer), and an atomic "Erase Everything" flow.
- **How Erase Everything works:** Calls `DELETE /api/v1/users/erase-all` to delete all user-scoped `Transaction` and `Account` documents and reset `customCategories` in MongoDB Atlas, purges financial keys from `localStorage` without logging the user out, and resets React context state.

---

## How Galaxy Finance Works

```mermaid
flowchart TD
    A[User Interaction in Browser] --> B[React UI Pages and Modals]
    B --> C[Client Validation, Categorization, and Duplicate Check]
    C --> D[TransactionContext and AuthContext]
    D --> E{Action Scope}
    E -->|Auth, Accounts, Transactions, Categories, Summary| F[ApiClient with JWT Bearer Header]
    E -->|Budgets, Recurring, UI Preferences| G[Browser localStorage]
    F --> H[Express 5 REST API Routes]
    H --> I[mongoAuth Middleware JWT Verification]
    I --> J[Controllers and Aggregation Logic]
    J --> K[(MongoDB Atlas Collections: User, Account, Transaction)]
    K --> J
    J --> L[JSON Response with Updated State]
    L --> D
    G --> D
    D --> M[Updated Balances, Charts, Bento Grid, and 3D Galaxy]
```

### Runtime Lifecycle
1. **Initialization:** `ThemeProvider` reads `rupeewise_theme_mode` (`dark` default) and applies root CSS variables. `AuthProvider` checks stored JWT tokens against `/api/v1/auth/me` (with a 3.5-second splash timeout fallback to `AuthScreen` if unauthenticated or waking a cold server).
2. **Hydration:** Once authenticated, `TransactionContext` calls `apiClient.getAccounts()`, `apiClient.getTransactions()`, `apiClient.getCategories()`, and reads cached preferences, budgets, and recurring rules from `localStorage`.
3. **Write & Recalculation:** Submitting a transaction runs duplicate detection (`duplicateDetectionService`), sends `POST /api/v1/transactions`, inserts the MongoDB `Transaction` document, updates the linked `Account` balance on the server, and updates local React state so counters (`AnimatedCounter`), charts, and the 3D scene stay synchronized.

---

## Technology Stack

| Layer | Technology | Purpose in Galaxy Finance |
| :--- | :--- | :--- |
| Frontend Framework | React 19 (`^19.2.8`) + TypeScript (`~6.0.2`) | Component UI architecture with strict static type checking |
| Build Tool | Vite 8 (`^8.3.0`) | Fast HMR development, `/api` dev proxy, and chunked production builds |
| Styling & UI | Tailwind CSS v4 (`^4.3.3`), CSS Custom Properties, `clsx`, `tailwind-merge` | Tokenized Dark/Light/Galaxy theming and responsive layouts |
| Animation & Scroll | Framer Motion / Motion (`^15.0.2`), GSAP (`ScrollTrigger`), CSS transitions | Shared-element tab pills, spring modals, rolling counters, scroll reveals, card micro-tilt |
| 2D & 3D Visualization | Recharts (`^3.10.1`), Three.js (`^0.186.1`), Custom HTML5 Canvas | Interactive financial charts, 3D orbital wealth scene, dotted globe, fluid canvas aura |
| Icons & Exporting | Lucide React (`^1.52.0`), jsPDF (`^4.2.1`), jspdf-autotable (`^5.0.8`) | Consistent iconography and downloadable PDF/CSV ledger reports |
| HTTP & Auth Client | Axios (`^1.20.0`), Fetch API (`ApiClient`), Firebase SDK (`^12.19.0`) | API communication, JWT token attachment, and Google OAuth authentication |
| Backend Server | Node.js ESM + Express 5 (`^5.2.1`) | Versioned REST API (`/api/v1/*` and `/api/*`), CORS, cookie handling |
| Database | MongoDB Atlas (Mongoose `^9.11.1`) + built-in `node:sqlite` | Primary cloud persistence (`User`, `Account`, `Transaction`) and local SQLite module |
| Security Utilities | `bcryptjs` (`^3.0.3`), `jsonwebtoken` (`^9.0.3`), `cookie-parser` (`^1.4.7`) | Password hashing, JWT signing/verification, and cookie parsing |
| Linting | Oxlint (`^1.81.0`) | Fast static linting across workspace files |
| Deployment | Vercel (`galaxy-finance-pi.vercel.app`), Render (API), Netlify config (`netlify.toml`) | Static frontend hosting on Vercel, Express backend on Render |
| Companion Mobile (Workspace) | Expo (`~57.0.26`), React Native (`0.86.3`), Expo Router | Native mobile workspace located inside `/mobile` |

---

## Project Architecture

```mermaid
graph LR
    subgraph Client [Web Client - React 19 + Vite]
        Pages[Pages: Dashboard, Banks, Transactions, Calendar, Budgets, Recurring, Reports, Settings]
        Contexts[State: AuthContext, TransactionContext, ThemeContext]
        Services[Services: apiClient, api, categorizationService, duplicateDetectionService, exportUtils]
        Visuals[Visuals: FinancialGalaxy3D, Recharts, WorkspaceBentoGrid, GSAP ScrollTrigger]
    end

    subgraph Server [Backend API - Express 5 / Node.js]
        Routes[Mongo Routes: authMongo, usersMongo, accountsMongo, transactionsMongo, dashboardMongo, categoriesMongo]
        AuthMW[Middleware: mongoAuth JWT Verification]
        Controllers[Controllers: accountController, transactionController, userController]
        Legacy[Legacy SQLite Routes: budgets, reports, calendar, settings, sync, notifications]
    end

    subgraph Storage [Data & Auth Providers]
        Mongo[(MongoDB Atlas)]
        SQLite[(Local SQLite - server/rupeewise.db)]
        Firebase[Firebase Auth - Google OAuth]
        LocalStore[Browser localStorage]
    end

    Pages --> Contexts
    Pages --> Visuals
    Contexts --> Services
    Services --> Routes
    Services --> Firebase
    Contexts --> LocalStore
    Routes --> AuthMW --> Controllers --> Mongo
    Legacy --> SQLite
```

### Important Directories & Files
- `index.html`, `src/main.tsx`, `src/App.tsx`: App entry point, Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`), SEO/Open Graph metadata, `MotionConfig`, `ErrorBoundary`, and authenticated shell gate.
- `src/context/`: `AuthContext.tsx` (session, login/register/Google sync), `TransactionContext.tsx` (financial calculations, bank stats, transfers, cash wallet, budgets, recurring, CSV/JSON backup), `ThemeContext.tsx` (`dark` default, `light`, `galaxy`).
- `src/pages/`: The eight primary views plus `AccountsPage.tsx`.
- `src/components/`: Organized by domain (`analytics/`, `auth/`, `banks/`, `budgets/`, `calendar/`, `cash/`, `common/`, `dashboard/`, `galaxy/`, `layout/`, `recurring/`, `reports/`, `settings/`, `sync/`, `transactions/`, `ui/`).
- `src/services/`: API wrappers (`apiClient.ts`, `api.ts`), smart auto-categorization, duplicate detection, and CSV/QIF/import utilities.
- `src/utils/`: Formatters, timezone-safe date helpers, Recharts category colors, Framer Motion presets (`motionPresets.ts`), and GSAP ScrollTrigger choreography (`gsapScroll.ts`).
- `server/`: Express entrypoint (`server.js`), MongoDB connection (`config/db.js`), Mongoose schemas (`models/`), JWT auth middleware (`middleware/mongoAuth.js`), controllers, Mongo routes (`*Mongo.js`), and legacy SQLite module (`db.js`).
- `public/`: PWA manifests, service worker (`sw.js`), `robots.txt`, `sitemap.xml`, app icons, and `og-image.png`.
- `mobile/`: Separate Expo / React Native app workspace.

---

## Advantages of Galaxy Finance

- **Unified Liquid Capital View:** Consolidates multiple bank accounts and physical cash reserves into one real-time balance without conflating physical cash spends with bank balances.
- **Zero Banking Credential Exposure:** Does not ask for or store net-banking logins, UPI PINs, ATM PINs, or CVV numbers; account numbers are masked.
- **Hybrid Interactive Analytics:** Pairs standard financial tables and 2D charts with an optional interactive 3D orbital visualization (`FinancialGalaxy3D`) that lazy-loads only when needed and pauses when scrolled off-screen.
- **Built-In Data Portability:** Users can export transactions to CSV or formatted PDF statements, export full JSON backups, and selectively wipe cloud financial records (`DELETE /api/v1/users/erase-all`) without deleting their login profile.
- **Responsive Multi-Device UX:** Adapts cleanly across desktop sidebars, tablet top bars, and mobile bottom-bar + slide-out drawer navigation with balance privacy masking.

---

## Disadvantages and Limitations

To maintain full technical accuracy, the following limitations are verified in the current codebase:

### Current Limitations
- **Partial Cloud Sync Coverage:** Core `User`, `Account`, `Transaction`, and `customCategories` records persist in MongoDB Atlas, while **Budgets**, **Recurring Schedules**, **Settings**, and learned **Merchant Rules** currently persist in browser `localStorage` on the active web client rather than syncing across devices via MongoDB.
- **Manual / File-Based Entry Only:** There is no live open-banking / Account Aggregator (AA) bank feed synchronization; balances rely on user entry, transfers, and manual balance adjustments.
- **No Automated Unit/Integration Test Suite:** No Jest, Vitest, or Playwright test suite is configured (`npm test` does not exist); verification relies on TypeScript checking (`tsc`), `oxlint`, Vite builds, and manual scripts in `scripts/`.
- **Single Root Dependency Tree:** Frontend UI dependencies and Express/Mongoose backend dependencies live in one root `package.json` without a separate `server/package.json`.

### Technical Challenges
- **Legacy vs. Active Route Split:** `server/server.js` mounts both active MongoDB `*Mongo.js` routes and older SQLite routes (`budgets.js`, `reports.js`, etc.), creating two parallel persistence styles in the backend.
- **Chunk Size:** Production builds bundle `Three.js`, `Recharts`, `jsPDF`, and `html2canvas` cleanly into separate chunks, though the main entry bundle remains relatively large (`~977 kB` un-gzipped / `~236 kB` gzipped).

### Future Improvements
- Migrating Budgets, Recurring Schedules, and User Settings into dedicated MongoDB Atlas models scoped to `userId`.
- Server-side Firebase ID token verification for `/google-sync` and stricter CORS allowlisting.
- Automated Vitest + Supertest API and React Testing Library test coverage.

---

## Why Choose Galaxy Finance Over Other Finance Applications?

| Dimension | Galaxy Finance | Typical Commercial Finance Apps (e.g., Mint-style / Aggregators) | Simple Spreadsheet Templates |
| :--- | :--- | :--- | :--- |
| **Ease of Setup** | Sign up immediately via Email or Google OAuth with guided bank/cash setup | Quick mobile onboarding, often tied to KYC or bank linking | Requires manual formulas and formatting |
| **Transaction Management** | Fast CRUD with duplicate warnings, auto-categorization, and bank-to-bank transfers | Automated SMS/bank parsing on mobile (not present in Galaxy Finance) | Manual row entry with no duplicate check |
| **Financial Visibility** | 2D Recharts + Command Center KPIs + interactive 3D Galaxy Orbit & Calendar view | Strong category insights and bill reminders | Static tables unless custom charts are built |
| **Bank & Cash Separation** | Explicit separation of Bank Vaults, Transfers, and Physical Cash Wallet | Often treats cash as secondary or unlinked | Depends entirely on user spreadsheet setup |
| **Privacy & Data Control** | No bank credentials requested; instant CSV, PDF, JSON export & full wipe endpoint | Proprietary cloud storage; often monetized via financial product ads | 100% user-owned files |
| **Live Bank Sync** | Not implemented (manual entry / import) | Automated bank/UPI SMS/aggregator sync | Not available without external plugins |
| **Extensibility** | Open TypeScript + React + Express + MongoDB source code | Closed-source SaaS | Limited to spreadsheet formulas/scripts |

**Summary:** Galaxy Finance is best suited for users and developers who prioritize full control over their ledger, strict separation of bank accounts vs. cash, transparent React/MongoDB code, and interactive visual analytics without granting third-party apps direct access to bank accounts. Established consumer finance apps remain stronger if automated SMS/bank-statement fetching or multi-device cloud budget sync is essential.

---

## Installation and Local Setup

### Prerequisites
- **Node.js:** v20.x or higher recommended (uses ES Modules, `node:sqlite`, and `process.loadEnvFile` support).
- **npm:** v9 or higher.
- **MongoDB:** A MongoDB Atlas cluster or local MongoDB instance (`MONGODB_URI`).
- **Firebase Project:** Optional if only using email/password auth, required for Google OAuth sign-in (`VITE_FIREBASE_*` keys).

### 1. Clone the Repository
```bash
git clone https://github.com/sayan1812/galaxy-finance.git
cd galaxy-finance
```

### 2. Install Dependencies
Root `package.json` contains both frontend (React/Vite) and backend (Express/Mongoose) dependencies:
```bash
npm install
```
*(Optional — only if working on the Expo mobile app under `mobile/`):*
```bash
cd mobile
npm install
cd ..
```

### 3. Configure Environment Variables
Copy the provided template and fill in your credentials (never commit `.env`):
```bash
cp .env.example .env
```
Add your `MONGODB_URI`, `JWT_SECRET`, and `VITE_FIREBASE_*` values in `.env`. See the [Environment Variables](#environment-variables) section below.

### 4. Start Local Development Servers
Run both the Express API server (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently:
```bash
npm run dev
```
You can also run them individually in separate terminals:
```bash
# Terminal 1: Backend API
npm run server

# Terminal 2: Frontend Vite dev server (proxies /api to http://localhost:5000)
npm run client
```

### 5. Production Build & Static Checks
```bash
# Type check and build production assets to dist/
npm run build

# Run Oxlint static analysis
npm run lint

# Preview the production build locally
npm run preview
```

---

## Environment Variables

Environment variable keys referenced by the codebase (do not commit real secrets):

| Variable | Side | Purpose | Required |
| :--- | :--- | :--- | :--- |
| `PORT` | Backend | Express server listening port (defaults to `5000`) | No (default `5000`) |
| `NODE_ENV` | Backend | Runtime environment (`development`, `test`, `production`) | No |
| `MONGODB_URI` | Backend | MongoDB Atlas / local MongoDB connection URI used by `server/config/db.js` | Recommended (required for production) |
| `JWT_SECRET` | Backend | Secret key for signing and verifying 7-day JWT auth tokens | Recommended (required for production) |
| `DB_PATH` | Backend | File path for legacy SQLite fallback database (defaults to `./server/rupeewise.db`) | No |
| `VITE_API_URL` | Frontend | Base backend API URL in production (`apiClient.ts` & `api.ts`); Vite dev proxies `/api` locally | Yes in production if backend is separate |
| `VITE_FIREBASE_API_KEY` | Frontend | Firebase Web SDK API Key (`src/config/firebase.ts`) | Required for Google OAuth |
| `VITE_FIREBASE_AUTH_DOMAIN` | Frontend | Firebase Auth domain | Required for Google OAuth |
| `VITE_FIREBASE_PROJECT_ID` | Frontend | Firebase project identifier | Required for Google OAuth |
| `VITE_FIREBASE_STORAGE_BUCKET` | Frontend | Firebase storage bucket URL | Required for Google OAuth |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Frontend | Firebase messaging sender ID | Required for Google OAuth |
| `VITE_FIREBASE_APP_ID` | Frontend | Firebase Web App ID | Required for Google OAuth |
| `VITE_FIREBASE_MEASUREMENT_ID` | Frontend | Firebase Analytics measurement ID | Optional |

A starter template exists at [`.env.example`](.env.example). Remember to add `VITE_API_URL` to your `.env.example` or Vercel project dashboard if deploying the frontend separately from the Express API.

---

## API Documentation

All primary cloud endpoints are mounted under `/api/v1` and `/api` in `server/server.js`. Protected routes require a valid JWT token via `Authorization: Bearer <token>` header or `token` / `rupeewise_session` cookie (`401 Unauthorized` is returned if missing/invalid).

### System Health
| Method | Endpoint | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/health`, `/api/health`, `/api/v1/health` | Returns service uptime, environment, and DB status JSON | Public |

### Authentication (`/api/v1/auth`, `/api/auth`)
| Method | Endpoint | Purpose | Request Body | Response / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/register` | Register a new user account | `{ name, email, password, confirmPassword }` | `201` with `{ success, token, user }`; `409` if email exists |
| `POST` | `/login` | Authenticate user credentials | `{ email \| identifier, password }` | `200` with `{ success, token, user }`; sets `httpOnly` cookie; `401` on invalid credentials |
| `POST` | `/google-sync` | Create/update Mongo user after Firebase Google Sign-In | `{ email, name, photoURL, uid }` | `200` with `{ success, token, user }` |
| `GET` | `/me` | Fetch authenticated user profile & custom categories | None | `200` `{ success, user }` (JWT required) |
| `POST` | `/logout` | Clear `rupeewise_session` cookie | None | `200` `{ success: true }` |

### Users & Data Reset (`/api/v1/users`, `/api/users`)
| Method | Endpoint | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/me` | Get authenticated user profile | JWT |
| `PATCH` | `/me` | Update user profile details | JWT |
| `DELETE` | `/erase-all` | Permanently delete all user `Transaction` & `Account` documents and clear `customCategories` (`userController.eraseAllFinancialData`) | JWT |
| `DELETE` | `/me` | Delete authenticated user account and associated data | JWT |
| `GET` / `POST` / `DELETE` | `/categories`, `/categories/:id` | Read, add, or remove user `customCategories` | JWT |

### Accounts / Bank Vaults (`/api/v1/accounts`, `/api/accounts`, `/api/banks`)
| Method | Endpoint | Purpose | Request Body / Params | Auth |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | List all user bank/cash accounts (`?format=envelope` optional) | Query `format` | JWT |
| `POST` | `/` | Create bank or cash account | `{ accountName, accountType, balance, openingBalance, accountNumberMask }` | JWT |
| `POST` / `GET` | `/recalculate` | Recompute balances from opening balance + transactions | None | JWT |
| `POST` | `/:id/adjust`, `/:id/balance` | Adjust balance and create balancing `ADJUSTMENT` entry | `{ newBalance, reason }` | JWT |
| `PUT` / `PATCH` | `/:id` | Update bank name, type, mask, or balance | Account fields | JWT |
| `DELETE` | `/:id` | Delete an account scoped to `req.userId` | Param `id` | JWT |

### Transactions (`/api/v1/transactions`, `/api/transactions`)
| Method | Endpoint | Purpose | Query / Request Body | Auth |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | List user transactions with account population & pagination | `?type=&accountId=&category=&limit=100&page=1` | JWT |
| `POST` | `/` | Record `INCOME`, `EXPENSE`, `TRANSFER`, or `ADJUSTMENT` and update linked account balance(s) | `{ amount, type, accountId, toAccountId, paymentMethod, category, merchant, notes, reference, date }` | JWT |
| `PUT` / `PATCH` | `/:id` | Edit transaction and reconcile account balance deltas | Updated transaction fields | JWT |
| `DELETE` | `/:id` | Delete transaction and revert linked account balance impact | Param `id` | JWT |

### Categories & Dashboard Summary
| Method | Endpoint | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` / `DELETE` | `/api/v1/categories`, `/api/v1/categories/:id` | Manage custom user categories | JWT |
| `GET` | `/api/v1/dashboard/summary` | Aggregate `netAvailableCapital`, `totalBankBalance`, `cashBalance`, monthly/all-time stats, and top categories (`Cache-Control: no-store`) | JWT |

*Additional ancillary routes mounted at `/api/budgets`, `/api/reports`, `/api/calendar`, `/api/settings`, `/api/sync`, and `/api/notifications` interact with the local SQLite database (`server/db.js`).*

---

## Database Design

Galaxy Finance uses **MongoDB Atlas** via Mongoose ODM for core cloud data persistence, alongside an embedded `node:sqlite` (`server/db.js`) schema used by legacy ancillary endpoints.

```mermaid
erDiagram
    USER ||--o{ ACCOUNT : owns
    USER ||--o{ TRANSACTION : records
    USER ||--o{ CUSTOM_CATEGORY : embeds
    ACCOUNT ||--o{ TRANSACTION : links_source
    ACCOUNT ||--o{ TRANSACTION : links_destination

    USER {
        ObjectId _id
        string name
        string email
        string password
        string avatarUrl
        string photoURL
        date createdAt
    }
    CUSTOM_CATEGORY {
        ObjectId _id
        string name
        string color
        string icon
        string type
    }
    ACCOUNT {
        ObjectId _id
        ObjectId userId
        string accountName
        string accountType
        number openingBalance
        number balance
        string accountNumberMask
        date updatedAt
    }
    TRANSACTION {
        ObjectId _id
        ObjectId userId
        ObjectId accountId
        ObjectId toAccountId
        number amount
        string paymentMethod
        string merchant
        string type
        string category
        string notes
        string receiptUrl
        string reference
        date date
    }
```

### Data Persistence Summary
- **MongoDB Atlas:** Stores `User`, `Account` (`bank` | `cash`), and `Transaction` documents indexed by `userId` and `date`. Passwords are hashed via Mongoose `pre('save')` hooks using `bcryptjs`.
- **Validation & Integrity:** Mongoose schemas enforce required fields, trimmed strings, normalized emails, non-negative transaction amounts (`min: 0`), and enum checks on `accountType` and `type`.
- **Client `localStorage`:** Persists budgets (`galaxy_budgets`), recurring schedules (`galaxy_recurring`), app preferences (`galaxy_settings`), theme (`rupeewise_theme_mode`), privacy mask toggle, and learned merchant rules (`rupeewise_merchant_rules`).

---

## Security and Privacy

### Implemented Controls
- **Password Hashing:** User passwords are salted and hashed with `bcryptjs` (`genSalt(10)`) before database persistence; `/api/v1/auth/me` explicitly strips `-password`.
- **Stateless + Cookie Sessions:** Signed JWT tokens (7-day expiration) transmitted via `Authorization: Bearer` headers and `httpOnly` cookies (`sameSite: 'lax'`, `secure: true` in production).
- **Strict Tenant Scoping:** MongoDB queries across accounts, transactions, dashboard aggregations, and `/users/erase-all` filter strictly by `req.userId`.
- **Credential Avoidance:** No net-banking passwords, ATM PINs, UPI PINs, or card CVVs are collected; account numbers default to masked strings (`XXXX XXXX 0000`).
- **Privacy Masking UI:** Users can hide all currency amounts on screen with a single toggle.
- **Security Headers & Exclusion Rules:** `Cross-Origin-Opener-Policy: same-origin-allow-popups` is set for safe Google OAuth popups, `.env*` files are excluded via `.gitignore`, and request logs avoid printing passwords or OTPs.

### Known Security Gaps to Address Before Enterprise Production
- **CORS Policy:** `server/server.js` currently allows any origin via `callback(null, true)` with `credentials: true`; restrict `origin` to explicit production domains (such as `https://galaxy-finance-pi.vercel.app`).
- **Google OAuth Server Verification:** `POST /api/v1/auth/google-sync` trusts email/profile payload fields from the client rather than verifying a Firebase ID token with `firebase-admin`.
- **Secret Fallbacks in Source:** `server/config/db.js`, `server/routes/authMongo.js`, and `server/middleware/mongoAuth.js` include development fallback strings when `MONGODB_URI` or `JWT_SECRET` are unset; remove hardcoded defaults and fail fast in production.
- **Rate Limiting & HTTP Hardening:** Express rate limiting (`express-rate-limit`) and `helmet` middleware are not currently installed.

---

## Screenshots and User Interface

No captured application UI screenshots are currently committed inside this repository. To add visual documentation later:

1. Capture clean screenshots on desktop (`1440px`) and mobile (`375px` / `390px`) and save them under `docs/screenshots/`:
   - `docs/screenshots/dashboard-desktop.png` — Main Capital Solvency Dashboard and 3D Galaxy
   - `docs/screenshots/transactions-ledger.png` — Filtered Transaction History and Drawer
   - `docs/screenshots/banks-and-vaults.png` — Bank Vaults and Cash Wallet Management
   - `docs/screenshots/analytics-reports.png` — Recharts Visualizations and CSV/PDF Reports
   - `docs/screenshots/mobile-view.png` — Mobile Bottom Navigation and Responsive Cards
2. Link them here using relative Markdown image syntax:
   ```markdown
   ![Dashboard Overview](docs/screenshots/dashboard-desktop.png)
   ```

---

## Future Enhancements

The following improvements are proposed based on current codebase gaps and are **not yet implemented**:

1. **Cloud Persistence for Budgets, Recurring Items & Settings:** Add Mongoose models (`Budget`, `RecurringSchedule`, `UserSettings`) and sync them via authenticated `/api/v1/*` endpoints instead of `localStorage`.
2. **Server-Side Firebase Token Verification & Strict CORS:** Integrate `firebase-admin` on the Express server to validate Google OAuth ID tokens and enforce strict domain allowlists.
3. **Automated Test Suite & CI:** Add Vitest + React Testing Library for financial calculations and Supertest + MongoDB Memory Server for API integration tests.
4. **Bank Statement Parsing & Notifications:** Extend `transactionImportService.ts` with guided CSV/PDF bank statement mapping and scheduled recurring reminders.
5. **Code-Splitting Optimization:** Dynamically split `jspdf` and `html2canvas` report exporters on demand to further shrink the initial entry JavaScript chunk.

---

## Learning Outcomes

This codebase demonstrates practical full-stack engineering across:
- **Frontend Architecture:** Building modular React 19 + TypeScript UIs with centralized state contexts, debounced/optimistic updates, and strict type definitions (`src/types/index.ts`).
- **Backend REST & Aggregation Design:** Designing Express 5 controllers, Mongoose relational schemas, balance reconciliation pipelines, and MongoDB aggregation frameworks.
- **Interactive Motion & WebGL Integration:** Combining Recharts, Three.js WebGL scenes (with `IntersectionObserver` performance gating), Framer Motion layout transitions, and GSAP `ScrollTrigger` choreography while respecting `prefers-reduced-motion`.
- **Responsive Engineering:** Supporting desktop sidebars, tablet viewports, and mobile bottom-bar/drawer patterns with safe-area padding and mobile hardware-acceleration safeguards.
- **Full-Stack Deployment:** Configuring Vite builds, Netlify/Vercel client hosting, Express/Render API proxying, and environment separation.

---

## Contributing

Contributions are welcome. To propose a change:

1. Fork the repository on GitHub.
2. Create a dedicated feature or bugfix branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. Implement your changes following existing TypeScript, Tailwind CSS, and ESLint/Oxlint conventions.
4. Verify locally before pushing:
   ```bash
   npm run lint
   npm run build
   ```
5. Commit with a clear message and open a Pull Request against `main`.

---

## License

No `LICENSE` file is currently present in the root repository, so open-source licensing terms have not yet been formally specified. *(Note: the experimental `/mobile` directory contains a separate `mobile/LICENSE` file.)* Contact the repository owner before redistributing or deploying derivative commercial versions.

---

## Author and Project Information

- **Author:** Priyanshu Halder (verified via repository Git commit metadata)
- **Repository:** [https://github.com/sayan1812/galaxy-finance](https://github.com/sayan1812/galaxy-finance)
- **Live Deployment (Vercel):** [https://galaxy-finance-pi.vercel.app/](https://galaxy-finance-pi.vercel.app/)
