-- Enrich sample quotations only. Existing location fields and provider rows are preserved.
WITH locations(po,side,city,country,port,alternate_name) AS (VALUES
('PO-450001','A','Dubai','United Arab Emirates','Jebel Ali',NULL),
('PO-450001','B','Chennai','India','Chennai','Bharat Industrial Supply · sample supplier'),
('PO-450002','A','Port Klang','Malaysia','Port Klang',NULL),
('PO-450002','B','Rotterdam','Netherlands','Rotterdam','Rhine Industrial Supply · sample supplier'),
('PO-450003','A','Singapore','Singapore','Singapore',NULL),
('PO-450003','B','Houston','United States','Houston','Gulf Coast Materials · sample supplier'))
UPDATE stg_supplier_quotations q SET data=q.data || jsonb_build_object(
'originCity',coalesce(q.data->>'originCity',l.city),
'originCountry',coalesce(q.data->>'originCountry',l.country),
'dispatchPort',coalesce(q.data->>'dispatchPort',l.port),
'namedPlace',coalesce(q.data->>'namedPlace',l.city||' supplier facility'),
'locationBasis',coalesce(q.data->>'locationBasis','Sample dispatch location for sourcing comparison'),
'supplier',CASE WHEN q.data->>'supplier'='Alternate mock supplier' AND l.alternate_name IS NOT NULL THEN l.alternate_name ELSE q.data->>'supplier' END)
FROM locations l WHERE q.is_mock AND q.data->>'po'=l.po AND q.data->>'side'=l.side;
