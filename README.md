# E-Cell FCRIT Website

Official website for the Entrepreneurship Cell (E-Cell), Fr. C. Rodrigues Institute of Technology (FCRIT), Vashi.

## Tech Stack

- **Frontend**: React, Vite, React Router, Lucide Icons
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL, Prisma ORM
- **Media Storage**: Cloudinary

## Local Setup

### Prerequisites
- Node.js (v18+) and npm
- PostgreSQL database
- Cloudinary account

### 1. Install Dependencies
```bash
npm install
cd server
npm install
cd ..
```

### 2. Configure Environment
Copy the template files and fill in your local values:
```bash
cp .env.example .env
cp server/.env.example server/.env
```

### 3. Database Setup
```bash
cd server
npm run db:generate
npm run db:deploy
npm run seed
```

### 4. Run Locally
```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
npm run dev
```

## Scripts

- **Frontend (root)**: `npm run dev`, `npm run build`, `npm run preview`
- **Backend (`server/`)**: `npm run dev`, `npm start`, `npm run db:deploy`, `npm run check`
