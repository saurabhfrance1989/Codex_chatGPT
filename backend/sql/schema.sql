CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'sales')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  discom TEXT NOT NULL,
  monthly_bill_amount NUMERIC(12,2) NOT NULL,
  sanction_load_kw NUMERIC(6,2) NOT NULL,
  connection_type TEXT NOT NULL CHECK (connection_type IN ('residential', 'commercial')),
  roof_type TEXT NOT NULL CHECK (roof_type IN ('rcc', 'tin', 'ground')),
  shadow_free_area_sqft NUMERIC(10,2) NOT NULL,
  roof_direction TEXT NOT NULL,
  tilt_angle NUMERIC(5,2) NOT NULL,
  floors INT NOT NULL,
  power_cut_hours NUMERIC(4,2) NOT NULL,
  google_map_link TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pricing_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  panels_per_watt NUMERIC(8,2) NOT NULL,
  inverter_per_watt NUMERIC(8,2) NOT NULL,
  structure_per_watt NUMERIC(8,2) NOT NULL,
  wiring_per_watt NUMERIC(8,2) NOT NULL,
  installation_per_watt NUMERIC(8,2) NOT NULL,
  net_metering_flat NUMERIC(12,2) NOT NULL,
  misc_flat NUMERIC(12,2) NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE subsidy_slabs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  min_kw NUMERIC(5,2) NOT NULL,
  max_kw NUMERIC(5,2) NOT NULL,
  subsidy_amount NUMERIC(12,2) NOT NULL,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to DATE
);

CREATE TABLE proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID NOT NULL REFERENCES leads(id),
  sales_user_id UUID NOT NULL REFERENCES users(id),
  proposal_code TEXT UNIQUE NOT NULL,
  plant_size_kw NUMERIC(6,2) NOT NULL,
  panel_count INT NOT NULL,
  inverter_capacity_kw NUMERIC(6,2) NOT NULL,
  roof_utilization_pct NUMERIC(6,2) NOT NULL,
  project_cost NUMERIC(12,2) NOT NULL,
  subsidy_amount NUMERIC(12,2) NOT NULL,
  net_payable NUMERIC(12,2) NOT NULL,
  emi_monthly NUMERIC(12,2) NOT NULL,
  annual_generation_kwh NUMERIC(12,2) NOT NULL,
  payback_year NUMERIC(6,2),
  roi_pct NUMERIC(8,2),
  total_savings_25y NUMERIC(14,2),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE proposal_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  company_profile TEXT NOT NULL,
  warranty_details TEXT NOT NULL,
  terms_conditions TEXT NOT NULL,
  installation_timeline TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leads_created_by ON leads(created_by);
CREATE INDEX idx_proposals_sales_user ON proposals(sales_user_id);
CREATE INDEX idx_proposals_lead ON proposals(lead_id);
