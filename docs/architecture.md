# System Architecture

## 1. API Layer
Express routes split by domain (`auth`, `proposals`, `admin`) with middleware for JWT auth and role authorization.

## 2. Domain/Service Layer
- `calculationEngine.js` handles plant sizing, costing, subsidy, EMI, and savings calculations.
- `pdfService.js` generates proposal PDFs from computed payloads.

## 3. Persistence Layer
PostgreSQL with normalized tables for:
- Leads and proposal artifacts
- Pricing/subsidy configuration
- Proposal template data
- User/role control

## 4. Frontend Layer
React SPA with:
- Lead wizard (data collection)
- Proposal preview (technical/financial snapshot + graph)
- Admin panel shell for master configuration

## 5. Security
- JWT bearer token auth
- Role-gated admin endpoints
- Helmet + CORS + request body limits
- Zod input validation for proposal generation endpoints
