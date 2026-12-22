# Deployment & Production Readiness Guide — E-Cell FCRIT

## 1. Architecture Summary
- **Frontend**: React 19 + Vite static SPA (`dist/`), code-splitting `/` and `/admin/*`.
- **Backend**: Express API (`server/src/server.js`) using Prisma + PostgreSQL and Cloudinary media storage.
- **Auth Transport**: `httpOnly` JWT cookies (`ecell_access`, `ecell_refresh`) + `ecell_csrf` double-submit header (`X-CSRF-Token`) + strict `Origin`/`Referer` allowlisting (`CORS_ORIGIN`).

---

## 2. Hosting Topology Options

### Option A (Recommended): Same-Origin Proxy via Vercel + Managed Node Host
1. Deploy `server/` on **Render**, **Railway**, or a VPS (`npm install && npm run db:generate && npm run db:deploy && npm start`).
2. Deploy root (`dist/`) on **Vercel** with [vercel.json](file:///c:/Users/bhoom/OneDrive/Desktop/ecell-website/vercel.json). Add an `/api/:path*` rewrite in `vercel.json` pointing to your live backend URL so cookies stay strictly first-party (`COOKIE_SAME_SITE=lax`).
3. Leave `VITE_API_BASE_URL` unset on Vercel so requests use relative `/api/...`.

### Option B: Separate Frontend & Backend Domains
1. Set `VITE_API_BASE_URL=https://api.yourdomain.com` when building the frontend.
2. In the backend production environment, set:
   - `NODE_ENV=production`
   - `CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com`
   - `COOKIE_SAME_SITE=none` (requires HTTPS so browsers accept `SameSite=None; Secure` cookies cross-origin).

---

## 3. Required Production Environment Variables (`server/.env`)
- `NODE_ENV=production`
- `PORT=5000` (or platform-assigned port)
- `CORS_ORIGIN=https://your-production-domain.com` (comma-separated, no trailing slashes)
- `COOKIE_SAME_SITE=lax` (or `none` for cross-origin HTTPS)
- `DATABASE_URL` — Pooled PostgreSQL URI (`sslmode=require`)
- `DIRECT_URL` — Direct PostgreSQL URI (`5432`) for `prisma migrate deploy`
- `JWT_ACCESS_SECRET` — Distinct 64-char hex secret
- `JWT_REFRESH_SECRET` — Distinct 64-char hex secret
- `JWT_ACCESS_TTL=15m`
- `JWT_REFRESH_TTL=7d`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

> Never commit `.env` files, database dumps, or secrets to Git. Never run `npm run seed:force` against production.

---

## 4. Database Migrations & Backups
- **Deploy migrations safely**: `cd server && npx prisma migrate deploy`
- **Backup before changes**: See [server/README.md](file:///c:/Users/bhoom/OneDrive/Desktop/ecell-website/server/README.md) for `pg_dump` / `pg_restore` commands.
- **Health endpoint**: Monitor `GET /api/health` (`ok: true`, `database: "connected"`, `cloudinary: "configured"`).
