# Database Schema & Data Guide

The application uses **PostgreSQL** (hosted on Neon) managed through **Prisma ORM** (`prisma/schema.prisma`).

---

## Entity Overview (ER Diagram)

All six models are currently independent top-level tables (single-admin CMS design).

```mermaid
erDiagram
    User {
        Int id PK
        String email UK
        String password
        DateTime createdAt
    }

    Profile {
        Int id PK
        String name
        String title
        String bio
        String photo
        String email
        String phone
        String location
        String linkedin
        String github
        String facebook
        String resumeUrl
        DateTime createdAt
        DateTime updatedAt
    }

    Skill {
        Int id PK
        String name
        String category
        String icon
        Int level
        Int order
        DateTime createdAt
        DateTime updatedAt
    }

    Project {
        Int id PK
        String title
        String description
        String image
        String[] tags
        String liveUrl
        String githubUrl
        Boolean featured
        Int order
        DateTime createdAt
        DateTime updatedAt
    }

    Service {
        Int id PK
        String title
        String description
        String icon
        String[] points
        Int order
        DateTime createdAt
        DateTime updatedAt
    }

    Message {
        Int id PK
        String name
        String email
        String message
        Boolean read
        DateTime createdAt
    }
```

---

## Model Definitions

### 1. `User`
Stores admin login credentials for NextAuth CredentialsProvider.

| Field | Type | Attributes | Notes |
|---|---|---|---|
| `id` | `Int` | `@id @default(autoincrement())` | Primary key |
| `email` | `String` | `@unique` | Admin login email |
| `password` | `String` | Required | `bcryptjs` hash (12 rounds) |
| `createdAt` | `DateTime` | `@default(now())` | Creation timestamp |

---

### 2. `Profile`
Singleton table holding personal info, bio, photo, resume link, and social links. The API uses `findFirst()` and auto-creates a default record if none exists.

| Field | Type | Default | Notes |
|---|---|---|---|
| `id` | `Int` | `autoincrement()` | Primary key |
| `name` | `String` | `"Md Mamunur Rashid"` | Display name |
| `title` | `String` | `"Salesforce Admin & Developer \| Frontend Developer"` | Professional title |
| `bio` | `String` | Default bio paragraph | Displayed in About section |
| `photo` | `String` | `"/images/profile.png"` | Cloudinary URL or `/public` path |
| `email` | `String` | `"your@email.com"` | Public contact email |
| `phone` | `String` | `"+880 1234 567890"` | Public phone number |
| `location` | `String` | `"Dhaka, Bangladesh"` | Displayed in Contact & About |
| `linkedin` | `String` | LinkedIn profile URL | Social link |
| `github` | `String` | GitHub profile URL | Social link |
| `facebook` | `String` | Facebook profile URL | Social link |
| `resumeUrl` | `String` | `"#"` | Download/view resume link |
| `createdAt` | `DateTime` | `now()` | Created timestamp |
| `updatedAt` | `DateTime` | `@updatedAt` | Last updated timestamp |

---

### 3. `Skill`
Technical skills grouped by category and sorted by `order`.

| Field | Type | Default | Notes |
|---|---|---|---|
| `id` | `Int` | `autoincrement()` | Primary key |
| `name` | `String` | Required | e.g., `"React"`, `"LWC"`, `"Elementor"` |
| `category` | `String` | Required | `"Salesforce" \| "Frontend" \| "Backend" \| "Mobile & Desktop" \| "WordPress"` |
| `icon` | `String` | `""` | Cloudinary URL or devicon CDN URL |
| `level` | `Int` | `80` | Proficiency percentage (`0–100`) |
| `order` | `Int` | `0` | Display sort order (ascending) |
| `createdAt` | `DateTime` | `now()` | Created timestamp |
| `updatedAt` | `DateTime` | `@updatedAt` | Updated timestamp |

---

### 4. `Project`
Portfolio showcase projects. Featured projects render in large split cards; non-featured projects render in a compact 3-column grid.

| Field | Type | Default | Notes |
|---|---|---|---|
| `id` | `Int` | `autoincrement()` | Primary key |
| `title` | `String` | Required | Project title |
| `description` | `String` | Required | Summary of project & impact |
| `image` | `String` | `""` | Preview image URL (Cloudinary / allowed host) |
| `tags` | `String[]` | Required | PostgreSQL text array of tech tags |
| `liveUrl` | `String` | `""` | Live deployment URL |
| `githubUrl` | `String` | `""` | Source repository URL |
| `featured` | `Boolean` | `false` | Shows in Featured showcase when `true` |
| `order` | `Int` | `0` | Display sort order (ascending) |
| `createdAt` | `DateTime` | `now()` | Created timestamp |
| `updatedAt` | `DateTime` | `@updatedAt` | Updated timestamp |

---

### 5. `Service`
Services offered on the portfolio.

| Field | Type | Default | Notes |
|---|---|---|---|
| `id` | `Int` | `autoincrement()` | Primary key |
| `title` | `String` | Required | Service heading |
| `description` | `String` | Required | Service summary |
| `icon` | `String` | `"FaCode"` | Icon key (`FaCode`, `FaCloud`, `FaPalette`, `FaShoppingCart`, `FaServer`, `FaTools`) |
| `points` | `String[]` | Required | Bullet points list |
| `order` | `Int` | `0` | Display sort order (ascending) |
| `createdAt` | `DateTime` | `now()` | Created timestamp |
| `updatedAt` | `DateTime` | `@updatedAt` | Updated timestamp |

---

### 6. `Message`
Contact form submissions stored for admin review in `/dashboard/messages`.

| Field | Type | Default | Notes |
|---|---|---|---|
| `id` | `Int` | `autoincrement()` | Primary key |
| `name` | `String` | Required | Sender name |
| `email` | `String` | Required | Sender email |
| `message` | `String` | Required | Message body |
| `read` | `Boolean` | `false` | Unread badge & inbox indicator |
| `createdAt` | `DateTime` | `now()` | Submission timestamp |

---

## Database Commands

```bash
# Push schema changes to PostgreSQL (without migration history)
npm run db:push

# Generate Prisma Client after schema changes
npx prisma generate

# Seed starter data (Admin user, Profile, Skills, Projects, Services)
npm run db:seed

# Open visual Prisma Studio in browser
npm run db:studio
```

> **Note on `prisma/seed.js`:** Currently `User` and `Profile` use `upsert`, while `Skill`, `Project`, and `Service` use `create`. Running `npm run db:seed` multiple times on an already-seeded database will create duplicate skills, projects, and services. Always check or clear those tables before re-seeding, or convert them to idempotent `upsert` / `count` checks.
