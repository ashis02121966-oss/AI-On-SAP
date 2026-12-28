import fs from 'node:fs';
import { createRequire } from 'node:module';
import postgres from 'postgres';
import { databaseUrl } from './database-url.mjs';
const require=createRequire(import.meta.url);
const regional=require('./seed-regional-data.cjs');
const domain=require('../public/domain.js');
const sql=postgres(databaseUrl(),{max:1,connect_timeout:5,onnotice:()=>{}});
try{
  for(const file of ['db/seed-statements.json','db/staging-statements.json']){
    const statements=JSON.parse(fs.readFileSync(file,'utf8'));
    for(let statement of statements){
      statement=statement.replace('INSERT INTO purchase_orders VALUES (','INSERT INTO purchase_orders(id,supplier,origin,destination,order_date) VALUES (');
      await sql.unsafe(statement);
    }
    console.log(`Applied ${file}`);
  }
  for(const file of ['db/003_disruption_events.sql','db/004_supplier_locations.sql','db/005_po_source_location.sql']){
    const source=fs.readFileSync(file,'utf8').split('\n').filter(line=>!line.trim().startsWith('--')).join('\n');
    for(const statement of source.split(/;(?=\r?\n|$)/).map(x=>x.trim()).filter(Boolean)) await sql.unsafe(statement);
    console.log(`Applied ${file}`);
  }
  for(const p of domain.purchaseOrders){
    await sql`INSERT INTO purchase_orders(id,supplier,origin,source_location,destination,order_date) VALUES (${p.id},${p.supplier},${p.origin},${p.sourceLocation},${p.destination},${p.date}) ON CONFLICT(id) DO NOTHING`;
    for(const i of p.items) await sql`INSERT INTO purchase_order_items(po_id,item_id,material_id,quantity,received,unit_price,required_date,delay_days) VALUES (${p.id},${i.id},${i.material},${i.quantity},${i.received},${i.unitPrice},${i.due},${i.delay}) ON CONFLICT(po_id,item_id) DO NOTHING`;
  }
  for(const r of regional.rows) await sql.unsafe(`INSERT INTO ${r.table}(id,data,is_mock,source,observed_at,valid_until) VALUES ($1,$2::jsonb,true,$3,now(),now()+interval '365 days') ON CONFLICT(id) DO NOTHING`,[r.id,r.data,regional.source]);
  console.log(JSON.stringify({demoPurchaseOrders:domain.purchaseOrders.length,regionalStagingRows:regional.rows.length}));
}finally{await sql.end();}
