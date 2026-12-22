# Deployment Guide — Render (Frontend + Backend)

## 1. Architecture Summary
- **Frontend (`ecell-fcrit-web`)**: React + Vite static SPA built to `./dist` (`/` public website and `/admin` dashboard).
- **Backend (`ecell-fcrit-api`)**: Express API (`server/src/server.js`) using Prisma + Supabase PostgreSQL and Cloudinary media storage.
- **Blueprint Support**: [render.yaml](file:///c:/Users/bhoom/OneDrive/Desktop/ecell-website/render.yaml) defines both services and the required SPA rewrite (`/* -> /index.html`).

---

## 2. Backend Service on Render (`server/`)
- **Type**: Web Service (`Node`)
- **Root Directory**: `server`
- **Build Command**: `npm install --include=dev && npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Required Environment Variables**:
  - `NODE_ENV=production`
  - `CORS_ORIGIN=https://<your-frontend>.onrender.com` (comma-separated if adding custom domain, no trailing slashes)
  - `COOKIE_SAME_SITE=none` (for separate `*.onrender.com` frontend/backend domains; use `lax` if proxying `/api/*` on the same domain)
  - `DATABASE_URL` and `DIRECT_URL` (PostgreSQL URIs)
  - `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (distinct 64-char hex strings)
  - `JWT_ACCESS_TTL=15m`, `JWT_REFRESH_TTL=7d`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  - *Note*: Render automatically injects `PORT`; do not hardcode `PORT`.

---

## 3. Frontend Static Site on Render (repo root)
- **Type**: Static Site
- **Root Directory**: *(leave blank / repo root)*
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`
- **Redirects/Rewrites (Required for `/admin` & `/admin/*`)**:
  - **Source**: `/*`
  - **Destination**: `/index.html`
  - **Action**: `Rewrite`
- **Frontend Environment Variable**:
  - `VITE_API_BASE_URL=https://<your-backend>.onrender.com` *(no trailing slash; trigger a fresh Render deploy if updated, since Vite bakes `VITE_*` variables at build time)*
  - **Optional Same-Origin Proxy Alternative**: If you add a Render Rewrite rule on the Static Site (`Source: /api/*`, `Destination: https://<your-backend>.onrender.com/api/*`, `Action: Rewrite`), leave `VITE_API_BASE_URL` unset and use `COOKIE_SAME_SITE=lax` on the backend so auth cookies remain strictly first-party even in browsers blocking third-party cookies.

---

## 4. Database Migrations & Backups
- Your Supabase database schema and content are already migrated (`0001_init`, `0002_add_partner_logo`). `npm start` does **not** run migrations or seeds automatically.
- For future schema changes, run `cd server && npx prisma migrate deploy` after backing up (`pg_dump`); never run `npm run seed:force` against production.
