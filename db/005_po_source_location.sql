-- PO-owned dispatch location. Additive migration; existing source values are preserved.
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS source_location text;
UPDATE purchase_orders SET source_location = CASE id
  WHEN 'PO-450001' THEN 'Dubai, United Arab Emirates'
  WHEN 'PO-450002' THEN 'Port Klang, Malaysia'
  WHEN 'PO-450003' THEN 'Singapore, Singapore'
  ELSE origin END
WHERE source_location IS NULL OR btrim(source_location)='';
-- Future route/incident APIs can replace these explicitly identified sample conditions.
CREATE TABLE IF NOT EXISTS stg_route_conditions (LIKE stg_supplier_quotations INCLUDING ALL);
