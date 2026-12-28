# TuTeck Supply Intelligence

SAP Fiori-inspired functional demonstration for procurement, destination landed costs, finished product quotes, Make-to-Order risks and warehouse comparison.

## Run
Serve `dist/` with any static HTTP server. No build or external dependencies are required. Run domain checks with `node tests/domain.test.cjs`.

## Implemented
- Four material profiles, three destination cost profiles, four planning horizons and editable stress factors.
- Shared deterministic scenario calculations across procurement and finished-product pricing.
- Country/market-ready origin and destination context, cost component normalization, fixed demo quote assumptions.
- Contextual enquiry engine handling supported pricing, margin, risk, warehouse and what-if intents.
- Three order risk scenarios, alternate route calculations and residual delay visibility.
- Warehouse comparisons with quantity/capacity filtering and route plus storage totals.
- Browser-local saved scenarios, immutable proposal snapshots, local review states and activity history.
- JSON review export and responsive keyboard-accessible interface.

## Demonstration boundaries
This is not a live SAP integration or a generative AI backend. Inputs are synthetic. Forecasts are deterministic projections; intervals are illustrative. Browser-local records are not enterprise approval or audit controls. No spending, messages, warehouse reservations or SAP writes occur.

## Production integration work
Connect customer-approved SAP APIs and licensed point-in-time benchmark, freight, currency and event sources. Replace the deterministic enquiry and forecast layer with authorized model tools and validated predictive services. Add enterprise authentication, server-side authorization, durable database records, segregated approvals, source reconciliation and idempotent controlled writeback. Implement real country/HS-specific tariff and cost rules, market mapping, capacity and route feeds before operational use.

## Data model
Calculation code: `dist/domain.js`. Interface and enquiry workflows: `dist/app.js`. No credentials or third-party network calls are embedded.

## Role login demonstration
The app now starts with a branded login screen listing 11 clickable demo accounts under the form. Clicking a credential card fills role, user ID and password. All demo accounts use `Demo@123`. Sessions use sessionStorage and support sign-out. Navigation, landing pages, proposal authorship and review actions vary by role. Self-review is blocked. These browser-side controls are explicitly illustrative and are not enterprise authentication, backend access enforcement or SSO. The existing private Sites access gate is unchanged. Run `node tests/roles.test.cjs` to validate role configuration.

## PostgreSQL persistence
The owner-private Site uses a same-origin Worker API and Neon's HTTP driver. DATABASE_URL is a hosted secret; never place it in public/ or source. All demo role accounts share the owner's workspace and remain illustrative, not production role authentication.

Source assets are in public/. Build with `npm run build` and validate with `node scripts/validate-artifact.mjs`. Schema and synthetic seeds are in db/. Initial project: lively-night-50606695, database supply_intelligence, default demo branch, AWS Singapore. Existing rows are preserved by seeds. Active workspace snapshots use optimistic revision checks; recommendation/scenario/activity rows are retained as historical records when the active workspace is cleared. Browser-local records are imported on first successful connection only if the database workspace is empty. Connection failures retain a browser recovery copy and show an explicit status. Concurrent updates require reloading; no silent overwrites.

## External integration staging (mock commercial inputs)
Eight persistent PostgreSQL tables use a stable envelope: id (primary key), data (JSONB), is_mock, source, observed_at, valid_until. These deliberately are not session TEMP tables. Definitions are in db/002_staging.sql; scripts/seed-staging.cjs generates repeatable synthetic inserts with ON CONFLICT DO NOTHING.

| Dataset | Table | JSON scope |
|---|---|---|
| Supplier quotations | stg_supplier_quotations | po, item, side A/B, material, supplier, currency, unitPrice, unit tonne, incoterm, quoteRef |
| Commodities | stg_commodity_prices | material, benchmark, grade, currency, price, trendPct, unit |
| Carrier schedules | stg_carrier_schedules | po, item, carrier, service, scheduleDays, delayDays, bookingStatus, route |
| Port congestion | stg_port_congestion | po, name (warehouse), waitDays, routeScope |
| Tariffs and taxes | stg_tariffs_taxes | country, material, classification, dutyRate, taxRate, recoverableFraction 0–1, regime, basis |
| Sanctions screening | stg_sanctions_screening | po, item, outcome clear/review, screenedParties, coverage, reference |
| Warehouse offers | stg_warehouse_offers | po, destination, name, country, capacity tonnes, storage /tonne/day, minDays, transitDays, routeRate /tonne, handlingRate /tonne, setup, currency, resilience/readiness/political 0–100, verification, offerRef |
| Insurance and finance | stg_insurance_financing | country, insuranceRate percent, insuredMultiplier, annualFinanceRate percent, dayBasis |

When APIs become available, a trusted server-side importer must validate units, grade/HS mapping, origin, Incoterms, currency, bounds, jurisdiction, effective dates and provider evidence; upsert data using bound parameters, set is_mock=false, record provider/source and timestamps. Marking a row non-mock is not itself legal clearance or provider verification. The current application filters expired rows. All 150 initial rows are synthetic and labelled mock. Expired/missing quotation, carrier, port, screening, offer or cost rows block warehouse eligibility. Existing procurement chart forecasts remain deterministic scenarios; no trained AI model is deployed.

Warehouse total cash cost excludes goods purchase principal but includes route, storage, handling, setup, warehouse and onward duties, recoverable and nonrecoverable taxes, insurance and financing. The same jurisdiction is charged once. Customs value is goods + transport + insurance; tax basis customs + duty. Financing principal includes goods plus all cash costs and uses storage+transit days. Economic cost removes recoverable tax (mock eligibility, no refund-delay model). This simplified standard-import treatment is unsuitable for real bonded/re-export/preference/drawback cases until replaced with approved rules.

Public feeds are cached in public_feed_cache. ECB EUR reference FX rates refresh on demand after six hours and expire for use after four days from observation; they are not executable bank quotes. NWS alerts refresh after fifteen minutes and cover the Houston point only, not global route weather. Both feeds show observed/fetched timestamps and live/stale/error status. Last good payloads are retained on fetch failure and never treated as fresh when status is error. Fixed HTTPS endpoints, bounded reads, timeouts and a database refresh lock limit requests. No API secrets are sent to the browser. UI refresh and page load trigger refresh when stale; no background schedule is configured.

### Regional sample data and PO source locations

`db/005_po_source_location.sql` adds `purchase_orders.source_location` and persistent route-condition staging. `scripts/seed-regional-data.cjs --apply` runs this migration and inserts 18 fictional purchase orders, 54 items and 799 supporting staging records. It is additive and idempotent; it does not replace existing saved scenarios, proposals or provider records. Use an isolated Neon branch first, with `DATABASE_URL` supplied by the environment. Re-running does not refresh/overwrite existing rows.

The regional dataset covers three source cities each in Iran, Russia, United Arab Emirates, Qatar, Saudi Arabia and Ukraine. Shared Source Location is read-only PO context. Route conditions propose explicit what-if overlays; they are not live incidents. All jurisdiction, insurance, financing and screening values are illustrative. Review outcomes deliberately exercise the warehouse exclusion path. External APIs are still required for actual incident and screening evidence.
