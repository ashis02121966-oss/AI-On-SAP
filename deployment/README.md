# TuTeck server monitoring
Requires Linux with systemd, Node 24+, outbound HTTPS to GOV.UK, BBC RSS and Neon, and the existing production DATABASE_URL supplied by an administrator. No new paid data provider is required.

Place this repository at /opt/tuteck-supply-intelligence and install locked dependencies with npm ci. Create an unprivileged tuteck service account with read access to that directory. Store DATABASE_URL in /etc/tuteck/geopolitics.env, owned by root and mode 600. If an approved outbound proxy is required, put HTTPS_PROXY there too. Never place database credentials in frontend assets or source control.

Copy the service and timer files into /etc/systemd/system, then run systemctl daemon-reload and systemctl enable --now tuteck-geopolitics.timer. Exercise systemctl start tuteck-geopolitics.service and inspect journalctl -u tuteck-geopolitics.service. Verify geo- rows in public_feed_cache: fetched_at, expires_at, last_attempt and error. A zero exit with partial source errors still requires review; the JSON output reports each source.

The timer checks eligibility every 15 minutes. Healthy sources refresh hourly; failed sources retry after 15 minutes, with one bounded retry during collection. It changes only monitoring cache and refresh locks. It never updates purchase orders, quantities or scenario assumptions. Pause with systemctl stop tuteck-geopolitics.timer. These files are prepared, not installed on a TuTeck server.
