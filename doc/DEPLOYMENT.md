# Setup, Environment & Deployment Guide

This guide covers local development, environment variables, database setup, Cloudinary configuration, and Vercel production deployment.

---

## 1. Prerequisites

- **Node.js** `18.17+` (LTS recommended)
- **npm** `9+`
- A free **Neon** PostgreSQL account (`https://neon.tech`)
- A free **Cloudinary** account (`https://cloudinary.com`)
- A **Vercel** account (`https://vercel.com`) for deployment

---

## 2. Environment Variables

Create **both** `.env` (read by Prisma CLI) and `.env.local` (read by Next.js runtime) in the project root. Never commit either file to Git.

```env
# PostgreSQL Connection String (Neon)
DATABASE_URL="postgresql://<user>:<password>@<host>/<db>?sslmode=require"

# NextAuth Configuration
# Generate secret: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
NEXTAUTH_SECRET="your-32-byte-base64-secret"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary Media Storage
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

---

## 3. Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Push Prisma schema to Neon PostgreSQL
npm run db:push

# 3. Generate Prisma Client
npx prisma generate

# 4. Seed initial data (run once on a fresh database)
npm run db:seed

# 5. Start development server
npm run dev
```

- Public portfolio: `http://localhost:3000`
- Admin login: `http://localhost:3000/login`
- Admin dashboard: `http://localhost:3000/dashboard`

---

## 4. Available npm Scripts

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `next dev` | Start local development server |
| `npm run build` | `prisma generate && next build` | Generate Prisma client and build for production |
| `npm run start` | `next start` | Serve production build locally |
| `npm run lint` | `next lint` | Run ESLint checks (requires `.eslintrc.json`) |
| `npm run db:push` | `prisma db push` | Sync `prisma/schema.prisma` to database |
| `npm run db:studio` | `prisma studio` | Open visual database editor |
| `npm run db:seed` | `node prisma/seed.js` | Seed initial admin, profile, skills, projects, services |

---

## 5. Production Deployment (Vercel)

1. Push your repository to GitHub (`main` branch).
2. Import the repository in **Vercel** (`Add New Project`).
3. Configure all 6 Environment Variables in **Project Settings → Environment Variables**:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET` (use a fresh production secret)
   - `NEXTAUTH_URL` (set to your exact production URL, e.g., `https://your-domain.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
4. Deploy. Vercel runs `npm run build` (`prisma generate && next build`) automatically on every push.
5. **First-Time Production Security Step**: Log in to `/login` immediately after seeding and go to `/dashboard/settings` to change the admin email and password to strong production values.

---

## 6. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Cannot find module '@prisma/client'` | Prisma client not generated | Run `npx prisma generate` |
| `Environment variable not found: DATABASE_URL` | Missing `.env` for Prisma CLI | Ensure both `.env` and `.env.local` exist with `DATABASE_URL` |
| `next/image` hostname error | Image host not whitelisted | Add the domain to `images.remotePatterns` in `next.config.js` |
| Dashboard updates don't appear on `/` in production | Static prerender cache | Add `revalidatePath('/')` in mutation API routes or `export const revalidate = 60` in `app/(portfolio)/page.js` |
| Duplicate skills/projects after re-seeding | `seed.js` uses `create()` | Avoid running `db:seed` twice, or update `seed.js` to check existing records first |
