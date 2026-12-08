# Wealthify

Wealthify is a mobile-first personal finance app built with Expo and React Native. It helps users track account balances, income, expenses, and monthly budgets, with manual, receipt-scan, and voice transaction entry. A Gemini-powered assistant can answer questions using the user's recent transaction and budget data.

The app is configured for iOS, Android, and web. It uses Expo Router for file-based navigation, Clerk for authentication, and Supabase for financial data.

## Screenshots

The screenshots below are stored in [`assets/screenshots`](assets/screenshots).

<table>
  <tr>
    <td align="center"><strong>Home</strong><br><img src="assets/screenshots/WhatsApp%20Image%202026-12-08%20at%2010.33.49.jpeg" width="260" alt="Wealthify home dashboard screenshot"></td>
    <td align="center"><strong>Transactions</strong><br><img src="assets/screenshots/WhatsApp%20Image%202026-12-08%20at%2010.33.48%20%281%29.jpeg" width="260" alt="Wealthify transactions screen screenshot"></td>
  </tr>
  <tr>
    <td align="center"><strong>Add transaction</strong><br><img src="assets/screenshots/WhatsApp%20Image%202026-12-08%20at%2010.33.48.jpeg" width="260" alt="Wealthify add transaction screen screenshot"></td>
    <td align="center"><strong>Assistant</strong><br><img src="assets/screenshots/WhatsApp%20Image%202026-12-08%20at%2010.33.47.jpeg" width="260" alt="Wealthify assistant screen screenshot"></td>
  </tr>
  <tr>
    <td align="center"><strong>Profile</strong><br><img src="assets/screenshots/WhatsApp%20Image%202026-12-08%20at%2010.33.47%20%281%29.jpeg" width="260" alt="Wealthify profile screen screenshot"></td>
    <td align="center"><strong>Voice logging</strong><br><img src="assets/screenshots/WhatsApp%20Image%202026-12-08%20at%2010.44.19.jpeg" width="260" alt="Wealthify voice transaction recording screenshot"></td>
  </tr>
  <tr>
    <td align="center"><strong>Receipt scanning</strong><br><img src="assets/screenshots/WhatsApp%20Image%202026-12-08%20at%2010.45.30.jpeg" width="260" alt="Wealthify receipt scanning screenshot"></td>
    <td></td>
  </tr>
</table>

## Features

- View account balances, monthly income and expenses, budget progress, category breakdowns, and recent activity on the home dashboard.
- Create and manage cash, bank, credit-card, and savings accounts.
- Record income or expenses manually, scan a receipt, or dictate a voice note.
- Search and filter transactions by type and account, and export recent transactions as CSV.
- Ask the AI assistant questions about recent spending and budgets.
- Choose a preferred currency and complete onboarding with an opening balance.

## Architecture

The code is organized into route screens, reusable UI, data hooks, service functions, and shared state. Screens use hooks for remote data and call services for Supabase or Gemini operations.

```mermaid
flowchart TD
    subgraph App[Expo React Native app]
        Routes[Expo Router screens]
        UI[Reusable components and forms]
        Validation[React Hook Form and Zod]
        Query[TanStack Query hooks and cache]
        Services[Supabase and AI service functions]
        LocalState[Zustand user preferences]
        Device[Camera, microphone, file system]
    end

    Clerk[Clerk authentication]
    Supabase[(Supabase database)]
    Gemini[Google Gemini API]

    Routes --> UI
    UI --> Validation
    Routes --> Query
    Query --> Services
    Routes --> LocalState
    Device --> Services
    Clerk -->|session token| Services
    Services -->|authenticated data requests| Supabase
    Services -->|assistant answers and transaction extraction| Gemini
    Services -->|parsed transaction details| Routes
```

### Navigation and authentication

`src/app/_layout.tsx` provides the shared app providers: gesture handling, TanStack Query, and Clerk. The index route checks Clerk's loading and signed-in state, then directs users to sign-up or the signed-in area. The `(auth)` route group contains sign-in and sign-up. The `(root)` group guards signed-in screens, synchronizes the user record, and redirects first-time users to onboarding. Inside `(root)/(tabs)`, the five primary screens are Home, Transactions, Add, Assistant, and Profile. iOS uses Expo Router native tabs; other platforms use the Expo Router tab navigator.

Clerk supplies the identity and session token. `useSupabase` creates a Supabase client whose access token comes from the Clerk session, and the user sync hook creates or reads the app's user row and initializes the local currency/onboarding state.

### Data and state flow

- `hooks/queries` loads accounts, budgets, and transactions through TanStack Query.
- `hooks/mutations` creates, updates, or deletes records and invalidates the affected query caches.
- `lib/services` owns Supabase reads/writes and the Gemini requests, keeping data operations out of the screen components.
- `lib/schemas` defines Zod validation for auth, onboarding, budget, and transaction forms.
- `store/userStore.ts` holds small app-wide preferences and onboarding state (currency and whether onboarding is required). Server data remains in TanStack Query.
- Receipt and voice extraction returns structured transaction fields. The add-transaction screen applies the result to the form so the user can review it before saving.
- Dashboard totals and visual breakdowns are derived from the loaded accounts and transactions on the client.

## Data schema

The app expects the following logical tables in Supabase. Field names are based on the client-side service types and queries. Database migrations are not included in this repository, so confirm the actual constraints and row-level security policies in the Supabase project.

| Table | Client-used fields | Purpose |
| --- | --- | --- |
| `users` | `clerk_id`, `email`, `name`, `image_url`, `currency` | App profile linked to the Clerk user ID; currency also determines whether onboarding is complete. |
| `accounts` | `id`, `user_id`, `name`, `type`, `balance`, `is_default`, `created_at` | User-owned cash, bank, credit-card, or savings accounts and their current balances. |
| `transactions` | `id`, `user_id`, `account_id`, `type`, `amount`, `category`, `description`, `date`, `status`, `input_method`, `voice_transcript`, `is_flagged`, `flag_reason`, `created_at`, `updated_at` | Income and expense records, including how each record was entered. |
| `budgets` | `id`, `user_id`, `amount`, `last_alert_sent`, `created_at`, `updated_at` | Per-user budget amount and alert metadata. The client upserts a budget using `user_id` as its conflict key. |

The client associates `users.clerk_id`, `accounts.user_id`, `transactions.user_id`, and `budgets.user_id` with the Clerk user ID. `transactions.account_id` identifies the account affected by a transaction. The transaction service adjusts the account balance when a transaction is added or removed. Configure database constraints and Supabase row-level security to match these ownership relationships.

## Project structure

```text
src/app/                 Expo Router routes and layouts
  (auth)/                Sign-in and sign-up
  (root)/                Signed-in route guard and onboarding
    (tabs)/              Home, transactions, add, assistant, profile
components/              Reusable cards, forms, pickers, and modals
constants/               Theme tokens and transaction categories
hooks/
  queries/               TanStack Query read hooks
  mutations/             TanStack Query write hooks
lib/
  query/                 Query client and cache keys
  schemas/               Zod form schemas
  services/              Account, budget, transaction, Supabase, and AI operations
  utils/                 Currency formatting and CSV export
store/                   Zustand user preference store
assets/
  images/                App branding and Expo icons
  screenshots/           Screenshots shown above
```

## Tech stack

- **App:** Expo SDK 58, React Native 0.88, TypeScript, Expo Router
- **Authentication and data:** Clerk Expo, Supabase JS
- **Server state:** TanStack Query; **local preferences:** Zustand
- **Forms and validation:** React Hook Form, Zod, and `@hookform/resolvers`
- **AI:** Google GenAI SDK for Gemini-based receipt/voice extraction and finance Q&A
- **Native features:** Expo Camera, Audio, Image Picker, File System, and Sharing
- **Styling and UI:** NativeWind, Tailwind CSS, React Native Vector Icons, and Expo UI modules

## Getting started

This repository includes `package-lock.json`, so use npm for dependency installation.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root and provide the app's public configuration:

   ```dotenv
   EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=
   EXPO_PUBLIC_SUPABASE_URL=
   EXPO_PUBLIC_SUPABASE_KEY=
   EXPO_PUBLIC_GEMINI_API_KEY=
   ```

   Set up Clerk, Supabase, and Gemini for your environment. The Supabase client uses the Clerk session token for database requests. `EXPO_PUBLIC_` variables are included in the client app; do not put privileged server keys in these variables.

3. Start the Expo development server:

   ```bash
   npx expo start
   ```

   Use the Expo CLI prompt to open the app on a simulator, device, or web browser.

## Useful commands

```bash
npx expo lint       # Lint the project
npx tsc --noEmit    # Type-check without emitting files
```

## Configuration

- `app.json` defines the app identity, URL scheme, Expo config plugins, platform icons, and typed-route/React Compiler experiments.
- `eas.json` contains cloud build profiles.
- `global.css`, `tailwind.config.js`, and `nativewind-env.d.ts` configure NativeWind styling.
