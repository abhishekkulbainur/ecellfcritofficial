# E-Cell Backend (`server/`)

Express.js + PostgreSQL (Prisma) + Cloudinary backend for the E-Cell website and Admin Dashboard.

## Phase 1 Setup

1. **Install backend dependencies**:
   ```bash
   cd server
   npm install
   ```

2. **Create `server/.env`**:
   ```bash
   cp .env.example .env
   ```
   Fill in:
   - `DATABASE_URL`: Runtime PostgreSQL connection string (pooled connection string on Neon/Supabase, or standard URI).
   - `DIRECT_URL`: Direct non-pooled PostgreSQL URI (`5432`) required by `prisma migrate`.
   - `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: Generate two distinct 64-char hex secrets:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD`: Initial `super_admin` login credentials.
   - `CLOUDINARY_*`: Required before Phase 3 media uploads.

3. **Apply the initial Prisma migration**:
   ```bash
   npm run db:generate
   npm run db:deploy
   ```

4. **Seed initial content from `src/data/ecellData.js`**:
   ```bash
   npm run seed
   ```
   - Imports `SiteSettings`, `Initiatives`, `Events`, `Departments`, `TeamMembers`, `Startups`, `SponsorPartnerGroups`, `SponsorPartners`, `GalleryItems`, and `RecruitmentRoles` into PostgreSQL inside a single transaction.
   - Creates the first `super_admin` if none exists.
   - `npm run seed:force` resets content tables back to `ecellData.js` while leaving `AdminUser`, `AuditLog`, registrations, enquiries, and applications protected.

5. **Start the server and verify health**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5000/api/health` — expected response:
   `{ "ok": true, "database": "connected", ... }`

---

## Managed PostgreSQL Hosting Options

| Provider | Free / Starter Tier | Migration Notes |
|---|---|---|
| **Neon** (Recommended) | Serverless Postgres, branching for staging | Set `DATABASE_URL` to the `-pooler` URI and `DIRECT_URL` to the unpooled URI. |
| **Supabase** | Managed Postgres + built-in daily backups on Pro | Set `DATABASE_URL` to Transaction Pooler (`6543`) and `DIRECT_URL` to Session/Direct (`5432`). |
| **Railway / Render** | Simple container + Postgres co-hosting | Single standard Postgres URI works for both `DATABASE_URL` and `DIRECT_URL`. |

---

## Database Migrations, Backup & Recovery

### Running Schema Migrations Safely Across Committees
- **Production / shared environments**: Always apply checked-in migrations using `npx prisma migrate deploy` (never `prisma db push`, which can drop data).
- **Adding schema changes in future years**:
  1. Take a `pg_dump` backup first.
  2. Edit `server/prisma/schema.prisma`.
  3. Generate a named migration locally: `npx prisma migrate dev --name describe_change`.
  4. Commit both `schema.prisma` and `prisma/migrations/...` so the next E-Cell committee gets a complete history.

### Creating Backups (`pg_dump`)
Install PostgreSQL client tools (`pg_dump` / `pg_restore`) and run against `DIRECT_URL`:
```bash
# Custom-format compressed backup (recommended; supports selective table restore)
pg_dump "$DIRECT_URL" --format=custom --no-owner --no-privileges -f ecell-backup-$(date +%F).dump

# Plain SQL backup (human-readable for long-term committee archives)
pg_dump "$DIRECT_URL" --no-owner --no-privileges -f ecell-backup-$(date +%F).sql
```
- Also enable **Point-in-Time Recovery (PITR)** / automated snapshots on your managed Postgres provider.
- Store `.dump` / `.sql` files in secure college/E-Cell cloud storage — never commit backups or `.env` files to Git.

### Restoring From Backup (`pg_restore`)
Always test restoration on a staging database/branch before touching production:
```bash
# Restore into an empty target database
pg_restore --dbname="$STAGING_DIRECT_URL" --clean --if-exists --no-owner --no-privileges ecell-backup-YYYY-MM-DD.dump

# Or restore a plain SQL dump
psql "$STAGING_DIRECT_URL" -f ecell-backup-YYYY-MM-DD.sql
```

### Cloudinary Media Safety
- Never delete a Cloudinary asset without checking `countMediaReferences(publicId)` in `server/src/utils/mediaReferences.js`, preventing broken posters, logos, or gallery items if an asset is shared across tables.
- Enable **Cloudinary Auto-Backup** in production for recovery from accidental deletions.
