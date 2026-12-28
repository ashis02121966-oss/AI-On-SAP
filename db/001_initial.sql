CREATE TABLE IF NOT EXISTS materials (id text PRIMARY KEY, data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS purchase_orders (id text PRIMARY KEY, supplier text NOT NULL, origin text NOT NULL, destination text NOT NULL, order_date date NOT NULL);
CREATE TABLE IF NOT EXISTS purchase_order_items (po_id text NOT NULL REFERENCES purchase_orders(id), item_id text NOT NULL, material_id text NOT NULL REFERENCES materials(id), quantity numeric NOT NULL CHECK(quantity>0), received numeric NOT NULL CHECK(received>=0 AND received<=quantity), unit_price numeric NOT NULL CHECK(unit_price>=0), required_date date NOT NULL, delay_days integer NOT NULL CHECK(delay_days>=0), PRIMARY KEY(po_id,item_id));
CREATE TABLE IF NOT EXISTS warehouse_candidates (id text PRIMARY KEY, data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS workspace_state (id text PRIMARY KEY, version integer NOT NULL DEFAULT 0, scenario jsonb NOT NULL DEFAULT '{}', updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS saved_scenarios (id text NOT NULL, workspace_id text NOT NULL REFERENCES workspace_state(id), data jsonb NOT NULL, PRIMARY KEY(workspace_id,id));
CREATE TABLE IF NOT EXISTS recommendations (id text NOT NULL, workspace_id text NOT NULL REFERENCES workspace_state(id), po_id text, item_id text, data jsonb NOT NULL, PRIMARY KEY(workspace_id,id));
CREATE TABLE IF NOT EXISTS activity_history (id text NOT NULL, workspace_id text NOT NULL REFERENCES workspace_state(id), data jsonb NOT NULL, PRIMARY KEY(workspace_id,id));
INSERT INTO workspace_state(id) VALUES ('owner-demo') ON CONFLICT DO NOTHING;
