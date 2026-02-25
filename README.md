# Solar Proposal Generator SaaS (EPC Edition)

Backend-first implementation for generating branded solar proposals from customer bill and rooftop details.

## Architecture (high level)

- **Backend:** Node.js + Express REST API with JWT auth, role-based admin APIs, calculation engine, and PDF generation.
- **Database:** PostgreSQL schema for users, leads, pricing, subsidy slabs, settings, templates, and proposals.
- **Frontend:** React + Vite app scaffold (can be wired to the APIs).

## Repository Structure

- `backend/` Express APIs and business engines
- `backend/sql/schema.sql` Postgres schema
- `frontend/` UI scaffold
- `docs/` architecture, environment, and deployment guides

## Quick Start

### 1) Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 2) Database

```bash
psql "$DATABASE_URL" -f backend/sql/schema.sql
```

## Core Backend Endpoints

### Auth
- `POST /api/auth/login`

### Proposal APIs (JWT required)
- `POST /api/proposals`
- `GET /api/proposals/:id`
- `POST /api/proposals/pdf`

### Admin APIs (Admin JWT required)
- `GET /api/admin/pricing-profiles`
- `POST /api/admin/pricing-profiles`
- `GET /api/admin/subsidy-slabs`
- `POST /api/admin/subsidy-slabs`
- `GET /api/admin/sizing-formula`
- `PUT /api/admin/sizing-formula`

## Calculation Notes

- Plant size formula: `monthlyBill ÷ plant_size_formula_factor`.
- Default formula factor is `120`; can be updated by admin using `app_settings`.
- Annual generation: `plantSize × 1400`.
