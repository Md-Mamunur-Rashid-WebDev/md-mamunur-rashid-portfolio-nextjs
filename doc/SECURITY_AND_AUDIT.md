# Security & Code Quality Audit Report

This report documents the code review, security hardening applied to `md-mamunur-rashid-portfolio`, remaining backlog items, and a **Reusable Pre-Production Checklist** for your other projects (**Hisab Box**, **POS**, **CastVault**, etc.).

> **Status Update**: All critical/high security findings, static cache invalidation, mobile responsiveness fixes, SEO (`robots.js`, `sitemap.js`, OpenGraph), error pages (`not-found.js`, `error.js`), and ESLint configuration listed below have been **implemented and verified** (`npm run lint` + `npm run build`). Remaining future enhancements: moving `Experience.js` into Prisma/Dashboard, adding automated tests, and migrating Google Fonts to `next/font/google`.

---

## 1. Critical & High-Priority Security Findings

### [CRITICAL] Default Admin Credentials Exposed on Public Login Page
- **Location**: `app/login/page.js` (lines 86–89) & `prisma/seed.js` (lines 11–20)
- **Issue**: `/login` publicly displays `admin@portfolio.com / admin123` to every visitor on the internet. If deployed without immediately changing credentials, anyone can take over the admin panel.
- **Fix**:
  1. Remove the default credentials box from `app/login/page.js`.
  2. In `prisma/seed.js`, read `ADMIN_EMAIL` and `ADMIN_PASSWORD` from environment variables instead of hardcoding `admin123`.

### [HIGH] Mass Assignment & Missing Input Validation on API Routes
- **Locations**:
  - `app/api/profile/route.js` (`PUT` passes raw `body` to `prisma.profile.update`)
  - `app/api/projects/[id]/route.js` (`PUT` passes raw `body` to `prisma.project.update`)
  - `app/api/skills/route.js` (`POST`) & `app/api/skills/[id]/route.js` (`PUT`)
  - `app/api/services/route.js` (`POST`) & `app/api/services/[id]/route.js` (`PUT`)
- **Issue**: Raw `await request.json()` is passed directly into Prisma `create`/`update`. In fact, `app/dashboard/projects/page.js` (line 30) and `services/page.js` (line 39) spread the entire DB object (`id`, `createdAt`, `updatedAt`) into `form` and send it back on `PUT`!
- **Fix**: Validate and whitelist allowed fields on every route using **Zod** (or explicit destructuring) and strip `id`, `createdAt`, `updatedAt`.

### [HIGH] No Rate Limiting or Spam Protection on Contact Form & Login
- **Locations**: `app/api/messages/route.js` (`POST`), `lib/auth.js` (`authorize`)
- **Issue**:
  - `POST /api/messages` is public with no rate limit, no email format check, no payload length limit, and no honeypot/CAPTCHA. A bot can flood your Neon PostgreSQL free tier in seconds.
  - `/api/auth/callback/credentials` has no brute-force / login attempt throttling.
- **Fix**:
  - Add max-length & email regex/Zod validation on `POST /api/messages` (e.g., `name <= 100`, `message <= 2000`).
  - Add a hidden honeypot field or Cloudflare Turnstile, plus IP rate limiting (e.g., Upstash Ratelimit or Vercel WAF).

### [HIGH] Email Change Does Not Require Current Password
- **Location**: `app/api/auth/update-credentials/route.js` (lines 27–46)
- **Issue**: Changing the admin email only checks `session`, without verifying `currentPassword`. If a session cookie or unlocked browser is hijacked, an attacker can silently change the admin email.
- **Fix**: Require and verify `currentPassword` via `bcrypt.compare` before updating the email.

### [MEDIUM] Unvalidated Image Uploads in `/api/upload`
- **Location**: `app/api/upload/route.js`
- **Issue**: Does not verify MIME type (`data:image/(png|jpeg|webp|svg+xml);base64,...`) or maximum payload size before forwarding to Cloudinary. Also, uploading raw SVGs without sanitization can introduce stored XSS if opened directly.
- **Fix**: Validate allowed MIME types (prefer PNG/JPG/WebP, or sanitize SVGs) and enforce a max size (e.g., 2 MB) server-side.

### [MEDIUM] Missing HTTP Security Headers
- **Location**: `next.config.js`
- **Issue**: No `headers()` configuration for `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, or `Strict-Transport-Security`.
- **Fix**: Add a `headers()` block in `next.config.js` with standard security headers.

---

## 2. Functional Bugs & Architectural Gaps

### 1. Public Home Page Static Caching Bug (Very Important!)
- **Location**: `app/(portfolio)/page.js`
- **Issue**: `HomePage` queries Prisma directly, but does **not** set `export const dynamic = 'force-dynamic'` or `export const revalidate = 60`, and none of the dashboard mutation APIs call `revalidatePath('/')`. In production on Vercel, Next.js 14 may statically cache `/` at build time — meaning dashboard edits won't appear live until a full redeploy!
- **Fix**: Call `revalidatePath('/')` inside every `POST`/`PUT`/`DELETE` API route (projects, skills, services, profile) **or** export `export const revalidate = 60` in `app/(portfolio)/page.js`.

### 2. Mobile Responsiveness Issues
- **`components/sections/Services.js` (line 52)**: Hardcoded `gridTemplateColumns: '64px 1fr auto'` and `minWidth: 200` causes horizontal overflow on mobile. Also `opacity: isHov ? 1 : 0` hides bullet points on touch screens (no hover state).
- **`components/sections/Projects.js` (line 56)**: `FeaturedCard` uses inline `gridTemplateColumns: '1fr 1fr'`, forcing a cramped 2-column split on phones instead of stacking vertically.
- **`components/dashboard/Sidebar.js` (line 20)**: Uses `hidden md:flex` with no mobile drawer or bottom navigation — admin dashboard navigation is completely inaccessible on mobile devices.

### 3. `prisma/seed.js` Is Not Idempotent
- **Location**: `prisma/seed.js` (lines 78–80, 114–116, 165–167)
- **Issue**: Running `npm run db:seed` more than once duplicates all Skills, Projects, and Services.
- **Fix**: Check `count() === 0` before inserting or use `upsert` with unique keys.

### 4. Missing `parseInt(params.id)` Validation
- **Locations**: `app/api/projects/[id]/route.js`, `skills/[id]/route.js`, `services/[id]/route.js`, `messages/[id]/route.js`
- **Issue**: Non-numeric IDs produce `NaN`, causing Prisma to throw a `500` error instead of returning `400 Bad Request`.
- **Fix**: Check `const id = Number(params.id); if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })`.

### 5. Incomplete / Missing Features & Polish
- **Experience Section Not Dynamic**: `components/sections/Experience.js` is hardcoded, even though the README states Experience is managed from the dashboard.
- **No Image Upload in Projects & Profile Dashboard**: `/api/upload` exists and works in `dashboard/skills`, but `dashboard/projects` and `dashboard/profile` only offer raw URL text inputs.
- **Dead Notification Bell**: `components/dashboard/Header.js` renders a `<FiBell />` button with no `onClick` handler or unread count badge.
- **ESLint Not Configured**: Running `npm run lint` prompts interactively because `.eslintrc.json` is missing.
- **SEO & Metadata Gaps**: Missing `openGraph`, `twitter` cards, `metadataBase`, `app/robots.js`, `app/sitemap.js`, and custom `app/not-found.js` / `app/error.js`.
- **Font Loading**: `app/globals.css` loads Google Fonts via CSS `@import` (render-blocking) instead of `next/font/google`, and `tailwind.config.js` references `--font-sora`, `--font-jetbrains`, `--font-clash` variables that are never defined.
- **URL Safety**: External URLs (`liveUrl`, `githubUrl`, `resumeUrl`) saved from the dashboard aren't validated to start with `https://` or `http://` (blocking `javascript:` URLs).
- **Testing**: No unit, API, or E2E tests exist yet.

---

## 3. Reusable Pre-Production Security & Quality Checklist (For All Your Projects)

Use this checklist before shipping **Hisab Box**, **POS**, **CastVault**, or any future Next.js/Node.js project:

- [ ] **No hardcoded secrets or default passwords** in UI, seed scripts, or git history
- [ ] **Server-side input validation** (Zod / Joi) on every `POST`, `PUT`, `PATCH` route
- [ ] **Field whitelisting** (never pass raw `req.json()` directly to Prisma/Mongoose)
- [ ] **Auth & Authorization** checked on every protected API route and server action (not just UI hiding)
- [ ] **Role / Ownership checks** (for multi-user apps like POS/Hisab Box: verify `record.userId === session.user.id` or `tenantId`)
- [ ] **Rate limiting** on login, signup, OTP, and public form endpoints
- [ ] **File upload validation** (MIME type whitelist, max byte size, safe storage)
- [ ] **HTTP Security Headers** configured in `next.config.js` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`)
- [ ] **Cache revalidation** (`revalidatePath` / `revalidateTag`) configured after DB mutations
- [ ] **Idempotent seed scripts** & proper Prisma migrations (`prisma migrate deploy` in production)
- [ ] **Responsive audit** at `375px` (mobile), `768px` (tablet), and `1280px` (desktop)
- [ ] **SEO & Error Boundaries**: `sitemap.js`, `robots.js`, OpenGraph tags, `not-found.js`, `error.js`
- [ ] **Lint & Build passing**: `npm run lint` and `npm run build` pass with zero errors
