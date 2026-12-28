# Hourly geopolitical monitoring updater

Site project: appgprj_6aeb1cc837e0819184128fdc029e0fdd
Neon project: lively-night-50606695
Production branch: br-young-meadow-aojuj2ai
Database: supply_intelligence

Retrieve this Site's latest source using the Sites source workflow and existing connected Sites access. Preserve public access. This job refreshes data only: do not edit or publish source, alter purchase orders, scenarios, quantities, or numerical forecasts.

Use Node 22+ and install locked dependencies with npm ci if missing. Obtain the production branch database connection using the connected Neon tools. Keep credentials private in process memory or ignored temporary environment configuration; never print them, put them in arguments, commit them, or include them in reports. Run scripts/refresh-geopolitics.mjs with DATABASE_URL supplied privately to the process environment. Do not use --force in scheduled runs. The runner shares the application collector, hourly cooldown and database lock.

Sources are fixed GOV.UK FCDO Content API country advisories and BBC regional RSS. Source definitions live in worker/geopolitics.js. The collector persists source snapshots to public_feed_cache with geo- IDs and uses public_feed_refresh_lock. It preserves last good evidence on failure, records the failure, expires successful retrievals after four hours, and excludes failed/stale sources from current assessment. Never substitute sample data or invent conflict events. Travel advice is not evidence of supplier closure, available stock or legal clearance.

Read back geo- cache rows after running and verify last_attempt, fetched_at, expires_at and error. Report source or write failures and incomplete coverage. Successful refreshes need no routine narrative. If connected source/database access is unavailable, report the failure instead of claiming refresh succeeded. Do not change Site access or ask users to sign in through a browser during unattended runs.
