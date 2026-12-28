import fs from 'node:fs';import assert from 'node:assert/strict';import {neon} from '@neondatabase/serverless';
const m=await import('data:text/javascript;base64,'+fs.readFileSync('worker/market-forecast.js').toString('base64'));
const input=await new Promise(resolve=>{let s='';process.stdin.on('data',c=>s+=c);process.stdin.on('end',()=>resolve(s.trim()))});const sql=neon(input);
await m.refreshMarket(sql);const result=await m.readMarket(sql,30);for(const s of result.series){console.log(s.id,s.available,s.asOf,s.base,s.reason||'',s.metrics?.testCount);assert.ok(s.available,s.id+' actual history unavailable');assert.ok(s.p10<=s.p50&&s.p50<=s.p90);assert.ok(s.metrics.testCount>=12);assert.ok(s.effectiveMonths>=s.requestedMonths);}
for(const d of [60,90,180]){const r=await m.readMarket(sql,d);assert.ok(r.series.every(s=>s.available));}
assert.throws(()=>m.parseHistory('date,x\n2020-01-01,NaN','copper'));
console.log('All actual sources persisted; horizons, bounds and holdouts verified.');
