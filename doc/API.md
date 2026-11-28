# REST API Reference

All API endpoints live under `app/api/` as Next.js App Router Route Handlers.

- **Authentication**: Protected endpoints validate the NextAuth JWT session via `getServerSession(authOptions)`. Unauthenticated requests return `401 Unauthorized`.
- **Content-Type**: All request and response bodies use `application/json`.

---

## Endpoint Summary

| Endpoint | Methods | Auth Required | Purpose |
|---|---|---|---|
| `/api/auth/[...nextauth]` | `GET`, `POST` | Public | NextAuth sign-in, sign-out, session, CSRF |
| `/api/auth/update-credentials` | `POST` | Admin | Change admin email or password |
| `/api/profile` | `GET` / `PUT` | Public (`GET`), Admin (`PUT`) | Read or update portfolio profile |
| `/api/projects` | `GET` / `POST` | Public (`GET`), Admin (`POST`) | List all projects or create a project |
| `/api/projects/[id]` | `GET` / `PUT` / `DELETE` | Public (`GET`), Admin (`PUT`, `DELETE`) | Read, update, or delete one project |
| `/api/skills` | `GET` / `POST` | Public (`GET`), Admin (`POST`) | List all skills or create a skill |
| `/api/skills/[id]` | `PUT` / `DELETE` | Admin | Update or delete a skill |
| `/api/services` | `GET` / `POST` | Public (`GET`), Admin (`POST`) | List all services or create a service |
| `/api/services/[id]` | `PUT` / `DELETE` | Admin | Update or delete a service |
| `/api/messages` | `GET` / `POST` | Admin (`GET`), Public (`POST`) | List contact messages or submit contact form |
| `/api/messages/[id]` | `PUT` / `DELETE` | Admin | Mark message as read or delete message |
| `/api/upload` | `POST` | Admin | Upload base64 image to Cloudinary |

---

## Detailed Endpoints

### 1. Authentication

#### `POST /api/auth/update-credentials` (Admin)
Updates the logged-in admin's email or password.

- **Change Email Payload**:
```json
{
  "type": "email",
  "newEmail": "newadmin@example.com"
}
```
- **Change Password Payload**:
```json
{
  "type": "password",
  "currentPassword": "old-password",
  "newPassword": "new-strong-password"
}
```
- **Responses**:
  - `200 OK`: `{ "message": "Email updated successfully" }` or `{ "message": "Password updated successfully" }`
  - `400 Bad Request`: Invalid email, email in use, missing fields, password `< 8` chars, or wrong current password
  - `401 Unauthorized`: Not logged in
  - `404 Not Found`: User record missing

---

### 2. Profile

#### `GET /api/profile` (Public)
Returns the first `Profile` row. Automatically creates a default row if the table is empty.
- **Response `200 OK`**: `Profile` JSON object.

#### `PUT /api/profile` (Admin)
Updates the existing `Profile` row (or creates one if missing).
- **Request Body**: Partial or full `Profile` fields (`name`, `title`, `bio`, `photo`, `email`, `phone`, `location`, `linkedin`, `github`, `facebook`, `resumeUrl`).
- **Response `200 OK`**: Updated `Profile` JSON object.

---

### 3. Projects

#### `GET /api/projects` (Public)
Returns all projects sorted by `order ASC`.

#### `POST /api/projects` (Admin)
Creates a new project.
```json
{
  "title": "Hisab Box",
  "description": "Smart business accounting and expense tracker.",
  "image": "https://res.cloudinary.com/...",
  "tags": ["Next.js", "PostgreSQL", "Prisma", "Tailwind"],
  "liveUrl": "https://hisabbox.example.com",
  "githubUrl": "https://github.com/...",
  "featured": true,
  "order": 1
}
```
- **Response `201 Created`**: Created `Project` object.

#### `GET /api/projects/[id]` (Public)
Returns a single project by numeric `id`, or `404 Not Found`.

#### `PUT /api/projects/[id]` (Admin)
Updates a project by numeric `id`.
- **Response `200 OK`**: Updated `Project` object.

#### `DELETE /api/projects/[id]` (Admin)
Deletes a project by numeric `id`.
- **Response `200 OK`**: `{ "message": "Deleted successfully" }`.

---

### 4. Skills

#### `GET /api/skills` (Public)
Returns all skills sorted by `category ASC, order ASC`.

#### `POST /api/skills` (Admin)
Creates a new skill.
```json
{
  "name": "Next.js",
  "category": "Frontend",
  "level": 85,
  "order": 1,
  "icon": "https://res.cloudinary.com/..."
}
```
- **Response `201 Created`**: Created `Skill` object.

#### `PUT /api/skills/[id]` (Admin)
Updates an existing skill by `id`.

#### `DELETE /api/skills/[id]` (Admin)
Deletes a skill by `id`. Returns `{ "message": "Deleted" }`.

---

### 5. Services

#### `GET /api/services` (Public)
Returns all services sorted by `order ASC`.

#### `POST /api/services` (Admin)
Creates a new service.
```json
{
  "title": "Web Development",
  "description": "Custom full-stack web apps.",
  "icon": "FaCode",
  "points": ["Responsive Design", "SEO Friendly"],
  "order": 1
}
```
- **Response `201 Created`**: Created `Service` object.

#### `PUT /api/services/[id]` (Admin)
Updates a service by `id`.

#### `DELETE /api/services/[id]` (Admin)
Deletes a service by `id`.

---

### 6. Messages

#### `GET /api/messages` (Admin)
Returns all contact messages sorted by `createdAt DESC`.

#### `POST /api/messages` (Public)
Submits a new contact message from the public Contact form.
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "message": "Interested in working together on a Salesforce project."
}
```
- **Responses**:
  - `201 Created`: Created `Message` object
  - `400 Bad Request`: Missing `name`, `email`, or `message`

#### `PUT /api/messages/[id]` (Admin)
Marks the message as read (`read: true`).

#### `DELETE /api/messages/[id]` (Admin)
Deletes a message by `id`.

---

### 7. Media Upload

#### `POST /api/upload` (Admin)
Uploads a Base64-encoded image string to Cloudinary (default folder: `portfolio`).
```json
{
  "image": "data:image/png;base64,iVBORw0KGgo..."
}
```
- **Response `200 OK`**:
```json
{
  "url": "https://res.cloudinary.com/<cloud>/image/upload/.../file.png"
}
```
- **Error Responses**: `400` if `image` is missing, `401` if unauthorized, `500` if Cloudinary upload fails.
