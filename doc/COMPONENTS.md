# Frontend & Dashboard Component Guide

This document catalogs every UI component and page across the public portfolio and the admin dashboard.

---

## Public Portfolio Sections (`components/sections/`)

Rendered inside `app/(portfolio)/page.js` in the following vertical order:

| Order | Component | Props | Data Source | Description |
|---|---|---|---|---|
| 1 | `Navbar.js` | `profile` | Static links | Fixed glassmorphic navbar with section links, active underline animation, `ThemeToggle`, "Hire Me" CTA, and mobile drawer menu |
| 2 | `Hero.js` | `profile` | DB (`Profile`) + defaults | Full-viewport hero with typing animation (`TypeAnimation`), developer JSON code card, resume/work CTAs, social icons, and circular profile photo with floating badges |
| 3 | `About.js` | `profile` | DB (`Profile`) + static stats | Two-column layout with framed profile photo, floating tech icons, bio paragraphs, 4 metric cards (`3+`, `20+`, `15+`, `10+`), and status pills |
| 4 | `Experience.js` | None | **Hardcoded array** (`EXPERIENCES`) | Animated vertical career timeline with pulsing "CURRENT" nodes, role/company header, achievement grid, stack strip, and skill tags |
| 5 | `Skills.js` | `skills` | DB (`Skill[]`) + `DEFAULT_SKILLS` | Category filter pills (`All`, `Salesforce`, `Frontend`, `Backend`, `Mobile & Desktop`, `WordPress`), responsive skill card grid, automatic Devicon CDN lookup + dark/light icon inversion |
| 6 | `Services.js` | `services` | DB (`Service[]`) + `SERVICES` | Stacked service rows with icon box, tag badge, description, and hover-revealed bullet points |
| 7 | `Projects.js` | `projects` | DB (`Project[]`) + `DEFAULTS` | Splits projects into **Featured** (`FeaturedCard` 2-column showcase with image or code mockup) and **Others** (`SmallCard` 3-column grid with "See more" toggle) |
| 8 | `Contact.js` | `profile` | DB (`Profile`) + `POST /api/messages` | Contact info cards (`mailto:`, `tel:`, location), social links, and interactive message form with toast feedback |
| 9 | `Footer.js` | `profile` | DB (`Profile`) | 3-column footer with brand logo, anchor links, social icons, dynamic copyright year |

---

## Shared UI Components (`components/ui/` & `components/Providers.js`)

| Component | Purpose |
|---|---|
| `ThemeProvider.js` | Reads `localStorage.getItem('theme')` on client mount and sets `document.documentElement.dataset.theme` (`dark` or `light`) |
| `ThemeToggle.js` | Animated moon/sun toggle button with Framer Motion rotation transition |
| `CursorGlow.js` | Subtle radial cyan cursor-following glow (desktop only, `hidden md:block`) |
| `ScrollToTop.js` | Floating gradient button that appears after `window.scrollY > 400` and smoothly scrolls to top |
| `Providers.js` | Wraps the app in NextAuth's `<SessionProvider>` |

---

## Admin Dashboard (`app/dashboard/` & `components/dashboard/`)

Protected by `app/dashboard/layout.js` (server-side session check).

| Route / Component | Type | Capabilities |
|---|---|---|
| `components/dashboard/Sidebar.js` | Client | Fixed desktop sidebar (`260px`) with active route highlighting and "View Portfolio" link |
| `components/dashboard/Header.js` | Client | Top bar showing logged-in admin email, notification bell icon, and Logout button (`signOut`) |
| `/dashboard` (`page.js`) | Server | Summary cards (Projects, Skills, Services, Messages + unread badge), Quick Actions, Recent 5 Messages, Live Site link |
| `/dashboard/projects` | Client | List, Add, Edit, Delete projects via modal (title, description, image URL, comma-separated tags, live URL, GitHub URL, featured checkbox) |
| `/dashboard/skills` | Client | Search, filter by category, Add/Edit/Delete skills, **Cloudinary file upload** or direct icon URL, proficiency range slider (`10–100%`), sort order |
| `/dashboard/services` | Client | List, Add, Edit, Delete services with 6-icon picker (`FaCode`–`FaTools`), newline-separated bullet points, sort order |
| `/dashboard/messages` | Client | Inbox list with unread indicator, one-click "Mark as read", and Delete action |
| `/dashboard/profile` | Client | Live avatar preview + form for bio, name, title, contact details, social links, resume URL, and photo URL |
| `/dashboard/settings` | Client | Change Admin Email form + Change Password form (with visibility toggles, strength bar, match indicator, and auto sign-out) |
| `/login` (`app/login/page.js`) | Client | NextAuth Credentials login form |

---

## Styling Conventions

- **Mixed approach**: Some components (`Hero`, `About`, `Contact`, `Footer`, Dashboard) use Tailwind utility classes, while newer sections (`Navbar`, `Experience`, `Skills`, `Services`, `Projects`, `ScrollToTop`) use inline `style={{ ... }}` referencing CSS variables (`var(--card-bg)`, `var(--text-primary)`, etc.).
- **Recommendation for future projects**: Standardize on **Tailwind CSS mapped to CSS variables** (in `tailwind.config.js`) so responsive breakpoints (`sm:`, `md:`, `lg:`) and dark/light theming work cleanly without inline styles or `!important` overrides.
