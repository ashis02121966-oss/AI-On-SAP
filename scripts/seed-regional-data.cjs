const fs=require('fs'),S=require('../public/domain.js'),R=require('../public/regional-data.js');
const source='TuTeck regional planning sample · not a live incident feed',rows=[];
const add=(table,id,data)=>rows.push({table,id,data});
const receiver={chennai:['Chennai','India','Bharat Industrial Supply'],mumbai:['Mumbai','India','Konkan Material Supply'],dubai:['Dubai','United Arab Emirates','Gulf Alternative Materials'],rotterdam:['Rotterdam','Netherlands','Rhine Industrial Supply'],houston:['Houston','United States','Gulf Coast Materials']};
const extraSites=[['Bandar Abbas','Iran',1200,1.3,65,72,45],['Novorossiysk','Russia',1900,1.45,64,75,44],['Doha','Qatar',2200,1.9,83,88,79],['Dammam','Saudi Arabia',2600,1.7,82,87,77],['Odesa','Ukraine',1400,1.2,58,65,40]].map(([name,country,capacity,storage,resilience,readiness,political])=>({name,country,capacity,storage,minDays:7,resilience,readiness,political}));
for(const [n,p] of R.purchaseOrders.entries()){
 const [city,country,alternate]=receiver[p.destination];
 for(const i of p.items){
  for(const side of ['A','B'])add('stg_supplier_quotations',p.id+'-'+i.id+'-'+side,{po:p.id,item:i.id,material:i.material,supplier:side==='A'?p.supplier:alternate+' · sample supplier',side,currency:'USD',unitPrice:side==='A'?i.unitPrice:Number((i.unitPrice*(1.02+(n%3)*.015)).toFixed(2)),unit:'tonne',incoterm:'EXW',quoteRef:'SAMPLE-QUOTE-'+p.id+'-'+i.id+'-'+side,originCity:side==='A'?p.sourceCity:city,originCountry:side==='A'?p.origin:country,dispatchPort:side==='A'?p.dispatchPort:city,namedPlace:(side==='A'?p.sourceCity:city)+' supplier facility',locationBasis:'Sample dispatch location linked to PO source'});
  add('stg_carrier_schedules',p.id+'-'+i.id,{po:p.id,item:i.id,carrier:'Regional Ocean Service · sample carrier',service:'Weekly planning service '+(n+1),scheduleDays:12+n%5*3,delayDays:i.delay,bookingStatus:'Planning only; not booked',route:p.sourceLocation+' → '+S.destinations[p.destination].name,dispatchPort:p.dispatchPort});
  add('stg_sanctions_screening',p.id+'-'+i.id,{po:p.id,item:i.id,outcome:['Iran','Russia'].includes(p.origin)?'review':'clear',screenedParties:[p.supplier],coverage:'Fictional sample screening result for this record; no actual jurisdiction, party or transaction clearance',reference:'SAMPLE-SCREEN-'+p.id+'-'+i.id,reviewReason:['Iran','Russia'].includes(p.origin)?'Illustrative enhanced-review workflow; verify current party, goods, route and jurisdiction rules':'Illustrative clear sample; actual provider screening is not connected'});
 }
 const legacy=S.warehouse({po:p.id,destination:p.destination,quantity:800,storageDays:30});
 const facilities=[...legacy.map(w=>({...w,transitDays:w.days,routeRate:w.base})),...extraSites.map((w,k)=>({...w,transitDays:w.country===p.origin?5+k:18+k*3+n%4,routeRate:45+k*11+n%5*3}))];
 for(const w of facilities){
  add('stg_warehouse_offers',p.id+'-'+w.name,{po:p.id,destination:p.destination,name:w.name,country:w.country,capacity:w.capacity,storage:w.storage,minDays:w.minDays,transitDays:w.transitDays,routeRate:w.routeRate,handlingRate:8+n%4,setup:500+n*25,currency:'USD',resilience:w.resilience,readiness:w.readiness,political:w.political,verification:'sample',offerRef:'SAMPLE-OFFER-'+p.id+'-'+w.name,origin:p.origin,routeBasis:'Illustrative dispatch-to-storage-to-receiving route'});
  add('stg_port_congestion',p.id+'-'+w.name,{po:p.id,name:w.name,waitDays:w.country===p.origin?5+n%6:1+n%4,congestion:'Sample route waiting-time assumption',routeScope:p.dispatchPort+' → '+w.name+' → '+city});
 }
 add('stg_route_conditions',p.regionalCondition.id,{...p.regionalCondition,po:p.id,origin:p.origin,sourceLocation:p.sourceLocation,destination:p.destination,dispatchPort:p.dispatchPort,asOf:'2026-11-09',evidenceType:'sample'});
}
// All jurisdiction and financing values below are illustrative, not statutory or insurer quotations.
for(const [country,dutyRate,taxRate,recoverableFraction,insuranceRate,annualFinanceRate] of [['Iran',10,10,.5,1.2,22],['Russia',7,20,.8,1.1,18],['Qatar',5,0,0,.4,8],['Saudi Arabia',5,15,1,.45,9],['Ukraine',5,20,.8,1.35,20]]){
 for(const m of S.materials)add('stg_tariffs_taxes','REGIONAL-'+country+'-'+m.id,{country,material:m.id,classification:'SAMPLE-'+m.id,dutyRate,taxRate,recoverableFraction,regime:'Illustrative standard import',basis:'customs value plus duty',notice:'Sample rates only; verify applicable law and goods classification'});
 add('stg_insurance_financing','REGIONAL-'+country,{country,insuranceRate,insuredMultiplier:1.1,annualFinanceRate,dayBasis:365,notice:'Sample insurance and financing assumptions, not current market offers'});
}
const dataset={source,purchaseOrders:R.purchaseOrders,rows};
if(require.main===module){if(!process.argv.includes('--apply')){fs.writeFileSync('db/regional-seed.json',JSON.stringify(dataset,null,2)+'\n');console.log(JSON.stringify({purchaseOrders:R.purchaseOrders.length,items:R.purchaseOrders.reduce((n,p)=>n+p.items.length,0),stagingRows:rows.length}));}else{const {neon}=require('@neondatabase/serverless'),sql=neon(process.env.DATABASE_URL);(async()=>{
 const migration=fs.readFileSync('db/005_po_source_location.sql','utf8').split('\n').filter(x=>!x.trim().startsWith('--')).join('\n').split(';').map(x=>x.trim()).filter(Boolean);
 for(const statement of migration)await sql.query(statement);
 await sql.transaction(R.purchaseOrders.map(p=>sql`INSERT INTO purchase_orders(id,supplier,origin,source_location,destination,order_date) VALUES (${p.id},${p.supplier},${p.origin},${p.sourceLocation},${p.destination},${p.date}) ON CONFLICT(id) DO NOTHING`));
 await sql.transaction(R.purchaseOrders.flatMap(p=>p.items.map(i=>sql`INSERT INTO purchase_order_items(po_id,item_id,material_id,quantity,received,unit_price,required_date,delay_days) VALUES (${p.id},${i.id},${i.material},${i.quantity},${i.received},${i.unitPrice},${i.due},${i.delay}) ON CONFLICT(po_id,item_id) DO NOTHING`)));
 for(let offset=0;offset<rows.length;offset+=80)await sql.transaction(rows.slice(offset,offset+80).map(r=>sql.query(`INSERT INTO ${r.table}(id,data,is_mock,source,observed_at,valid_until) VALUES ($1,$2::jsonb,true,$3,now(),now()+interval '365 days') ON CONFLICT(id) DO NOTHING`,[r.id,JSON.stringify(r.data),source])));
 console.log(JSON.stringify({applied:true,purchaseOrders:R.purchaseOrders.length,items:R.purchaseOrders.reduce((n,p)=>n+p.items.length,0),stagingRows:rows.length}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});}}
module.exports=dataset;
