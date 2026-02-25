# Deployment Steps

## Option A: AWS / DigitalOcean VM
1. Provision VM + PostgreSQL (managed or self-hosted).
2. Configure environment variables from `backend/.env.example`.
3. Run backend with PM2/systemd.
4. Build frontend (`npm run build`) and serve via Nginx.
5. Terminate TLS with Let's Encrypt.

## Option B: Vercel + Render/Railway
1. Deploy frontend on Vercel with `VITE_API_BASE_URL`.
2. Deploy backend container/service on Render/Railway.
3. Attach managed PostgreSQL.
4. Set CORS origin to Vercel domain.

## Production Hardening
- Rotate JWT secret and DB credentials.
- Add rate limiting and audit logs.
- Add object storage for archived proposal PDFs.
- Add queue worker for async email/WhatsApp delivery.
