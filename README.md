# VoIP App Frontend — Next.js

A browser-based business phone application built with Next.js 15, Tailwind CSS, and Twilio Voice SDK.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS 3 with custom CSS variables for theming
- **Voice:** Twilio Voice SDK (`@twilio/voice-sdk`)
- **HTTP:** Axios
- **Icons:** Lucide React

## Prerequisites

- Node.js 18+
- A running backend API at `http://localhost:8000` (or configure `NEXT_PUBLIC_API_URL`)
- Twilio account with a Voice-capable phone number

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.local` (already created) and set your backend URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production

```bash
npm run build
npm start
```

## Project Structure

```
├── app/                        # Next.js App Router
│   ├── layout.jsx              # Root layout (fonts, global CSS, providers)
│   ├── providers.jsx           # Client-side context providers
│   ├── globals.css             # Global styles + Tailwind + CSS variables
│   ├── page.jsx                # Root redirect → /inbox
│   ├── login/
│   │   └── page.jsx            # Login page
│   └── (protected)/            # Route group — requires authentication
│       ├── layout.jsx          # Auth guard + Sidebar + TwilioProvider
│       ├── inbox/page.jsx      # Inbox (calls, voicemails, messages)
│       ├── contacts/page.jsx   # Contacts list with CRUD
│       ├── messages/
│       │   ├── page.jsx        # Message list (no thread selected)
│       │   └── [phoneNumber]/
│       │       └── page.jsx    # Message thread view
│       ├── channels/page.jsx   # Coming soon
│       ├── scheduled/page.jsx  # Coming soon
│       └── settings/page.jsx   # User settings + theme
├── components/                 # Reusable UI components
│   ├── Sidebar.jsx
│   ├── Avatar.jsx
│   ├── Dialer.jsx
│   ├── IncomingCallModal.jsx
│   └── ActiveCallPanel.jsx
├── context/                    # React context providers
│   ├── AuthContext.jsx         # JWT auth state
│   ├── ThemeContext.jsx        # Light/dark theme
│   └── TwilioContext.jsx       # Twilio Device + call state
├── data/
│   └── dummyData.js            # Placeholder data for empty API responses
├── services/
│   └── api.js                  # Axios client + all API calls
├── utils/
│   └── format.js               # Phone/date/duration formatters
├── next.config.js              # Next.js config (API rewrite proxy)
├── tailwind.config.js          # Tailwind config
└── jsconfig.json               # Path aliases (@/ → root)
```

## Authentication Flow

1. User visits any protected route → auth check via `localStorage` token
2. No token or invalid → redirect to `/login`
3. Login stores JWT in `localStorage` → redirect to `/inbox`
4. Token is sent as `Authorization: Bearer <token>` on all API requests
5. `401` response → token cleared → redirect to `/login`

## API Proxy

The `next.config.js` rewrites `/api/*` requests to `NEXT_PUBLIC_API_URL/api/*` (default: `http://localhost:8000`). This means your backend does not need CORS configured when both run on the same machine.

## Theme

Supports **light** and **dark** modes via Tailwind's `class` strategy. Toggle in the sidebar user menu or Settings page. Preference is saved to `localStorage`.

## Twilio Integration

The Twilio Voice SDK is loaded dynamically (client-side only) via `import('@twilio/voice-sdk')` inside a `useEffect` to avoid SSR issues. The device is registered automatically after login by fetching a token from `/api/calls/token`.
