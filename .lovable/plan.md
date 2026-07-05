## Overview

Turn the portfolio into a fully editable site backed by Lovable Cloud (Postgres + Auth + Storage). All content the visitor sees will be readable from the database with your current hardcoded content kept as a fallback so nothing ever looks empty. An admin-only dashboard at `/admin` will let you edit everything.

Given the scale, I'll ship in **3 phases**. Each phase is fully working end-to-end before the next starts.

---

## Phase 1 — Foundation + Core CMS

**Backend (Lovable Cloud)**
- Enable Cloud
- Auth: email/password + Google sign-in, with a `user_roles` table + `has_role()` function so only your account gets `admin`
- Tables: `profile` (about/social), `skills`, `projects`, `certifications`, `education`, `experience`, `messages`, `settings` (theme, SEO, resume URL)
- Storage buckets: `avatars`, `projects`, `certifications`, `resume` (public read, admin-only write via RLS)
- Seed all tables with your current portfolio content

**Public site**
- Each section (Hero, About, Skills, Projects, Certifications, Education, Experience) fetches from Supabase via TanStack Query
- If a query returns empty/errors, falls back to the existing hardcoded arrays
- Contact form writes to `messages` table

**Admin dashboard (`/admin`)**
- Protected under `_authenticated/admin` layout with role check (redirects non-admins)
- Sidebar nav: Overview, About, Skills, Projects, Certifications, Education, Experience, Messages, Resume, Appearance, Settings
- Overview cards showing counts
- Full CRUD for: About/Profile, Skills (with categories + drag-reorder), Projects (with images, tech tags, featured toggle, drag-reorder), Certifications, Education, Experience
- Messages inbox: list, mark read/unread, delete
- Resume upload/replace/preview
- Toast notifications, delete confirmations, form validation (zod)

---

## Phase 2 — Appearance, Settings, Analytics

- Appearance tab: primary color picker (writes CSS var), light/dark toggle stored per-user, hero background choice
- Settings: SEO (site title, meta description, favicon URL), change password
- Analytics table + tracking: page visits, project views, resume downloads, contact submissions
- Dashboard analytics cards + simple charts

---

## Phase 3 — Polish

- Search + tech filter on public projects grid
- Pagination on messages
- Auto-save drafts (localStorage) for long forms
- Image optimization pass
- Loading skeletons everywhere
- Final responsive audit on admin dashboard

---

## Technical notes

- Stack stays: TanStack Start, React, TS, Tailwind, Framer Motion, shadcn
- Data layer: TanStack Query + Supabase client
- Drag-and-drop: `@dnd-kit/core`
- Forms: `react-hook-form` + `zod`
- Admin routes live under `src/routes/_authenticated/admin/*` — the managed auth gate handles sign-in; a small role-check `beforeLoad` on the admin layout handles admin-only access

---

## What I need from you before starting Phase 1

1. **Admin email** — the email you'll sign up with (that account gets `admin` role auto-assigned on first signup; everyone else defaults to `user`)
2. Confirm I should **enable Lovable Cloud** now

Once you confirm, I'll enable Cloud, run migrations + seed, and build Phase 1. Phase 1 alone is a large build (~30-40 files) so expect it to take a few turns to complete cleanly.