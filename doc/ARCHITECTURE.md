# System Architecture

This document explains how the portfolio application is organized, how data flows between the browser, Next.js App Router, Prisma, PostgreSQL, and Cloudinary, and how styling and authentication work.

---

## High-Level Architecture

```mermaid
flowchart LR
    Visitor["Public Visitor (Browser)"] -->|"GET /"| NextRSC["Next.js App Router\n(Server Component)"]
    Visitor -->|"POST /api/messages"| API["Next.js Route Handlers\n(/app/api/*)"]
    Admin["Admin User (Browser)"] -->|"GET /dashboard/*"| DashLayout["Dashboard Layout\n(getServerSession)"]
    Admin -->|"CRUD /api/*"| API
    Admin -->|"POST /api/upload"| API

    NextRSC -->|"Prisma Client"| Neon[("Neon PostgreSQL")]
    DashLayout -->|"JWT Verification"| NextAuth["NextAuth.js\n(lib/auth.js)"]
    API -->|"Auth Check"| NextAuth
    API -->|"Prisma Client"| Neon
    API -->|"Base64 Upload"| Cloudinary["Cloudinary Media CDN"]
    Visitor -->|"Static Icons"| Devicon["jsDelivr Devicon CDN"]
```

---

## Directory Structure

```text
md-mamunur-rashid-portfolio/
├── app/
│   ├── (portfolio)/              # Public route group (no URL prefix)
│   │   ├── layout.js             # Pass-through layout
│   │   └── page.js               # Server Component: fetches Profile, Skills, Projects, Services
│   ├── dashboard/                # Protected Admin CMS routes
│   │   ├── layout.js             # Server-side auth gate (redirects unauthenticated users to /login)
│   │   ├── page.js               # Overview stats + recent messages (Server Component)
│   │   ├── projects/page.js      # Projects CRUD UI (Client Component)
│   │   ├── skills/page.js        # Skills CRUD + Cloudinary icon upload UI (Client Component)
│   │   ├── services/page.js      # Services CRUD UI (Client Component)
│   │   ├── messages/page.js      # Contact inbox (mark read / delete) (Client Component)
│   │   ├── profile/page.js       # Profile & social links editor (Client Component)
│   │   └── settings/page.js      # Admin email & password updater (Client Component)
│   ├── login/
│   │   └── page.js               # Credentials login page (Client Component)
│   ├── api/                      # REST API Route Handlers
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.js
│   │   │   └── update-credentials/route.js
│   │   ├── profile/route.js
│   │   ├── projects/
│   │   │   ├── route.js
│   │   │   └── [id]/route.js
│   │   ├── skills/
│   │   │   ├── route.js
│   │   │   └── [id]/route.js
│   │   ├── services/
│   │   │   ├── route.js
│   │   │   └── [id]/route.js
│   │   ├── messages/
│   │   │   ├── route.js
│   │   │   └── [id]/route.js
│   │   └── upload/route.js
│   ├── globals.css               # Tailwind directives + Dark/Light CSS variables + utility classes
│   └── layout.js                 # Root layout: ThemeProvider, SessionProvider, Toaster
├── components/
│   ├── Providers.js              # NextAuth SessionProvider wrapper
│   ├── dashboard/
│   │   ├── Header.js             # Dashboard top bar (email display + Logout)
│   │   └── Sidebar.js            # Desktop navigation sidebar
│   ├── sections/                 # Public landing page sections
│   │   ├── Navbar.js
│   │   ├── Hero.js
│   │   ├── About.js
│   │   ├── Experience.js         # Currently static data (not DB-backed)
│   │   ├── Skills.js
│   │   ├── Services.js
│   │   ├── Projects.js
│   │   ├── Contact.js
│   │   └── Footer.js
│   └── ui/                       # Shared UI primitives
│       ├── CursorGlow.js
│       ├── ScrollToTop.js
│       ├── ThemeProvider.js
│       └── ThemeToggle.js
├── lib/
│   ├── auth.js                   # NextAuth CredentialsProvider + JWT callbacks
│   ├── cloudinary.js             # Cloudinary v2 config + uploadImage() helper
│   └── db.js                     # PrismaClient singleton (prevents dev hot-reload leaks)
├── prisma/
│   ├── schema.prisma             # PostgreSQL database schema (6 models)
│   └── seed.js                   # Initial admin user, profile, skills, projects, services
├── doc/                          # Project documentation (this folder)
├── next.config.js                # Next.js config (remotePatterns for Cloudinary & Netlify)
├── tailwind.config.js            # Custom color palette, fonts, keyframes
└── jsconfig.json                 # Path alias: @/* -> ./*
```

---

## Rendering & Data Flow

### 1. Public Portfolio (`app/(portfolio)/page.js`)
- Implemented as an **async React Server Component**.
- Fetches `profile`, `skills`, `projects`, and `services` in parallel via `Promise.all([...])`.
- Gracefully falls back to empty arrays / `null` if the database is unreachable, allowing section components (`Skills`, `Services`, `Projects`, `Hero`, `About`, `Contact`, `Footer`) to render built-in fallback data.
- **Important Caveat**: Because `page.js` does not currently export `dynamic = 'force-dynamic'` or `revalidate`, Next.js may statically cache `/` at build time. See [SECURITY_AND_AUDIT.md](./SECURITY_AND_AUDIT.md) for the recommended fix (`revalidatePath('/')` or `revalidate = 60`).

### 2. Admin Dashboard (`app/dashboard/*`)
- `app/dashboard/layout.js` runs on the server and checks `await getServerSession(authOptions)`. If no valid JWT session exists, it immediately executes `redirect('/login')`.
- `app/dashboard/page.js` is a Server Component querying live counts and the latest 5 messages.
- All sub-pages (`projects`, `skills`, `services`, `messages`, `profile`, `settings`) are Client Components that communicate with `/api/*` using `fetch()`.

### 3. Authentication Flow
```mermaid
sequenceDiagram
    participant Admin as Admin Browser
    participant Login as /login (Client)
    participant Auth as /api/auth/[...nextauth]
    participant DB as Neon PostgreSQL

    Admin->>Login: Submits email & password
    Login->>Auth: signIn('credentials', { email, password })
    Auth->>DB: prisma.user.findUnique({ where: { email } })
    DB-->>Auth: User record (hashed password)
    Auth->>Auth: bcrypt.compare(password, user.password)
    Auth-->>Login: Sets HTTP-only NextAuth JWT cookie
    Login->>Admin: Redirects to /dashboard
```

---

## Styling & Theme System

The app combines **Tailwind CSS** with **CSS Custom Properties** defined in `app/globals.css`:

- `app/layout.js` initializes `<html lang="en" data-theme="dark" suppressHydrationWarning>`.
- `components/ui/ThemeProvider.js` reads `localStorage.getItem('theme')` on mount and updates `data-theme` (`"dark"` or `"light"`).
- `components/ui/ThemeToggle.js` switches between dark and light themes and persists the choice in `localStorage`.
- `app/globals.css` defines `:root, [data-theme="dark"]` and `[data-theme="light"]` tokens (`--bg-primary`, `--card-bg`, `--text-primary`, `--accent`, etc.) plus light-mode overrides for Tailwind classes used in the dashboard.

---

## External Integrations

| Service | Purpose | Configuration |
|---|---|---|
| **Neon PostgreSQL** | Primary relational database | `DATABASE_URL` in `.env` / `.env.local` |
| **Cloudinary** | Image hosting for uploaded skill icons / media | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| **jsDelivr (Devicon CDN)** | Automatic technology logos in `Skills.js` | Hardcoded CDN URLs in `components/sections/Skills.js` |
| **Google Fonts** | `Sora` & `JetBrains Mono` typography | `@import` in `app/globals.css` |
| **Vercel** | Hosting & CI/CD auto-deploys from GitHub | Connected via Git repository |
