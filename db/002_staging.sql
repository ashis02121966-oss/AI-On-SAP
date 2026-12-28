-- Persistent integration staging: not session-scoped PostgreSQL TEMP tables.
CREATE TABLE IF NOT EXISTS stg_supplier_quotations (id text PRIMARY KEY, data jsonb NOT NULL, is_mock boolean NOT NULL DEFAULT true, source text NOT NULL, observed_at timestamptz NOT NULL, valid_until timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS stg_commodity_prices (LIKE stg_supplier_quotations INCLUDING ALL);
CREATE TABLE IF NOT EXISTS stg_carrier_schedules (LIKE stg_supplier_quotations INCLUDING ALL);
CREATE TABLE IF NOT EXISTS stg_port_congestion (LIKE stg_supplier_quotations INCLUDING ALL);
CREATE TABLE IF NOT EXISTS stg_tariffs_taxes (LIKE stg_supplier_quotations INCLUDING ALL);
CREATE TABLE IF NOT EXISTS stg_sanctions_screening (LIKE stg_supplier_quotations INCLUDING ALL);
CREATE TABLE IF NOT EXISTS stg_warehouse_offers (LIKE stg_supplier_quotations INCLUDING ALL);
CREATE TABLE IF NOT EXISTS stg_insurance_financing (LIKE stg_supplier_quotations INCLUDING ALL);
CREATE TABLE IF NOT EXISTS public_feed_cache (id text PRIMARY KEY, data jsonb, fetched_at timestamptz, expires_at timestamptz, error text, last_attempt timestamptz);
CREATE TABLE IF NOT EXISTS public_feed_refresh_lock (id text PRIMARY KEY, locked_until timestamptz NOT NULL);
