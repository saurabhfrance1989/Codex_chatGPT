# Environment Setup Guide

## Prerequisites
- Node.js 20+
- PostgreSQL 14+
- npm 10+

## Backend setup
1. `cd backend && npm install`
2. Create `.env` from `.env.example`
3. Initialize DB schema
4. `npm run dev`

## Frontend setup
1. `cd frontend && npm install`
2. Optional: add `.env` with `VITE_API_BASE_URL`
3. `npm run dev`

## Seed first admin user
Use SQL insert with bcrypt hash for password, role=`admin`.
