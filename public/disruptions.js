(function(root){
'use strict';
const templates=[
{id:'war',name:'War / geopolitical escalation',description:'Simulate route restrictions, higher commodity costs and reduced supply.',commodityPct:12,freightPct:25,delayDays:14,supplyPct:20,storageDays:14,mitigation:'Review sanctions and route safety; qualify alternative suppliers and routes before committing.'},
{id:'pandemic',name:'Pandemic / health emergency',description:'Simulate reduced workforce availability and transport capacity.',commodityPct:5,freightPct:15,delayDays:21,supplyPct:30,storageDays:21,mitigation:'Check supplier continuity plans, split orders and review critical-item safety stock.'},
{id:'strike',name:'Strike / industrial action',description:'Simulate interrupted production, loading or transport.',commodityPct:2,freightPct:10,delayDays:7,supplyPct:15,storageDays:7,mitigation:'Confirm the affected facility and dates; compare alternate ports or carriers.'},
{id:'shutdown',name:'Supplier shutdown',description:'Simulate a temporary loss of production capacity at the selected supplier.',commodityPct:8,freightPct:5,delayDays:28,supplyPct:60,storageDays:14,mitigation:'Validate remaining stock; qualify an alternate supplier and plan partial deliveries.'},
{id:'port',name:'Port congestion',description:'Simulate additional waiting time and freight pressure at a receiving port.',commodityPct:0,freightPct:12,delayDays:8,supplyPct:0,storageDays:8,mitigation:'Check berthing windows and demurrage; compare alternate gateways and nearby storage.'},
{id:'carrier',name:'Carrier delays',description:'Simulate missed sailings, blank sailings or constrained carrier capacity.',commodityPct:0,freightPct:10,delayDays:5,supplyPct:0,storageDays:5,mitigation:'Reconfirm schedules and available capacity; evaluate alternate sailings or split shipments.'},
{id:'weather',name:'Severe weather',description:'Simulate weather-related route, port and facility disruption.',commodityPct:0,freightPct:8,delayDays:4,supplyPct:5,storageDays:4,mitigation:'Review official alerts and operating notices; protect stock and confirm alternate access.'}
].map(x=>({...x,source:'Sample planning assumptions v1',evidenceType:'sample',version:1}));
let catalog=templates;
function load(rows){catalog=Array.isArray(rows)&&rows.length?rows.map(r=>({...r.data,id:r.id,source:r.source,evidenceType:r.isMock?'sample':'provider',observedAt:r.observedAt})):templates;}
function list(){return catalog;}
function create(id,po,item,scope='po'){const t=catalog.find(x=>x.id===id);if(!t)return null;return {...JSON.parse(JSON.stringify(t)),scope,po:po.id,item:item.id,origin:po.origin,destination:po.destination,supplier:po.supplier,delayMode:'additional'};}
const limits={commodityPct:[0,100],freightPct:[0,200],delayDays:[0,180],supplyPct:[0,100],storageDays:[0,180]};
function number(x,key){const [lo,hi]=limits[key];return Math.max(lo,Math.min(hi,Number.isFinite(Number(x))?Number(x):0));}
function severity(s){const explicit=Number(s.disruptionSeverity);if(s.disruptionSeverity!==undefined&&Number.isFinite(explicit))return Math.max(0,Math.min(3,explicit));if(s.selectedSavedId&&!s.isLiveDraft)return 1;return ({base:1,adverse:1.5,favorable:.5,custom:1})[s.scenario]??1;}
function impact(s,po,item){const matching=(s.disruptions||[]).filter(e=>{
if(!e||!templates.some(t=>t.id===e.id))return false;
switch(e.scope){case 'all':return true;case 'origin':return !!e.origin&&e.origin===po.origin;case 'destination':return !!e.destination&&e.destination===po.destination;case 'supplier':return !!e.supplier&&e.supplier===po.supplier;case 'item':return e.po===po.id&&e.item===item.id;case 'po':return e.po===po.id;default:return false;}});
const scale=severity(s);const out={severity:scale,active:matching.length>0,events:matching,commodityPct:0,freightPct:0,delayDays:0,delayFloor:0,supplyPct:0,storageDays:0};
for(const e of matching){for(const key of ['commodityPct','freightPct','supplyPct','storageDays'])out[key]=Math.max(out[key],number(e[key],key));const key=e.delayMode==='floor'?'delayFloor':'delayDays';out[key]=Math.max(out[key],number(e.delayDays,'delayDays'));}
for(const key of ['commodityPct','freightPct','supplyPct','storageDays','delayDays'])out[key]=number(out[key]*scale,key);out.delayDays=Math.ceil(out.delayDays);out.storageDays=Math.ceil(out.storageDays);
// Recorded delay remains unchanged. Adverse case adds an explicit planning buffer above it.
out.delayBufferDays=Math.min(180,Math.ceil(out.delayFloor*Math.max(0,scale-1)));out.delayDays+=out.delayBufferDays;out.storageDays+=out.delayBufferDays;
return out;}
const api={severity,templates,list,load,create,impact,limits};root.Disruptions=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
