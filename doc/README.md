# Portfolio Project Documentation

Welcome to the complete technical documentation for **Md Mamunur Rashid — Personal Portfolio & Admin CMS** (`mamun-portfolio`).

This `doc/` directory is structured both as the **single source of truth** for this portfolio website and as a **reusable documentation template** you can copy and adapt for your other full-stack projects (such as **Hisab Box**, **POS**, and **CastVault**).

---

## Documentation Index

| Document | Description |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture, folder structure, data flow, server/client boundaries, and theming |
| [DATABASE.md](./DATABASE.md) | Prisma schema, ER diagram, model definitions, seeding, and database workflows |
| [API.md](./API.md) | Complete REST API reference with auth rules, payloads, responses, and status codes |
| [COMPONENTS.md](./COMPONENTS.md) | Public portfolio sections, UI utilities, and Admin Dashboard pages |
| [SECURITY_AND_AUDIT.md](./SECURITY_AND_AUDIT.md) | Full security & code quality audit, current gaps, and reusable security checklist |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Local setup, environment variables, Neon/Cloudinary/Vercel deployment, and troubleshooting |

---

## Project Overview

A full-stack personal portfolio and lightweight CMS built with **Next.js 14 (App Router)**, **Prisma**, **PostgreSQL (Neon)**, **NextAuth.js**, **Tailwind CSS**, **Framer Motion**, and **Cloudinary**.

### Core Capabilities

- **Public Portfolio (`/`)**: Animated single-page portfolio with Hero, About, Work Experience, Filterable Skills, Services, Featured & Other Projects, Contact Form, Dark/Light Theme toggle, Cursor Glow, and Scroll-to-Top button.
- **Protected Admin Dashboard (`/dashboard`)**: Authenticated CMS to manage Projects, Skills (with Cloudinary icon uploads), Services, Contact Messages, Profile details, and Admin Credentials.
- **Unified Full-Stack Repo**: Frontend UI, Server Components, REST API routes, and ORM live in a single Next.js project deployable directly to Vercel.

---

## Tech Stack Summary

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router, JSX) | `14.2.29` |
| UI Library | React / React DOM | `^18` |
| Styling | Tailwind CSS + CSS Custom Properties | `^3.4.17` |
| Animations | Framer Motion + `react-type-animation` | `^11.3.8` / `^3.2.0` |
| Database | PostgreSQL (hosted on Neon) | — |
| ORM | Prisma Client & CLI | `^5.22.0` |
| Authentication | NextAuth.js (Credentials + JWT) | `^4.24.11` |
| Password Hashing | `bcryptjs` (12 salt rounds) | `^2.4.3` |
| Image Hosting | Cloudinary (`cloudinary` v2 SDK) | `^2.6.1` |
| Icons & Toasts | `react-icons`, `react-hot-toast` | `^5.2.1` / `^2.4.1` |
| Deployment | Vercel | — |

---

## Reusing This `doc/` Structure in Other Projects

To standardize documentation across your other projects (e.g., **Hisab Box**, **POS**, **CastVault**):

1. Copy the entire `doc/` folder into the target repository root.
2. Update `doc/README.md` with the project name, stack, and goals.
3. Replace the schema and ER diagram in `doc/DATABASE.md` with that project's tables/collections.
4. Document all endpoints in `doc/API.md` (grouping by domain: auth, billing, inventory, etc.).
5. Document UI modules/routes in `doc/COMPONENTS.md`.
6. Run through the **Reusable Pre-Production Checklist** inside `doc/SECURITY_AND_AUDIT.md` before every deployment.
