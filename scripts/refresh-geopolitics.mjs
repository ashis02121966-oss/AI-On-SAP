// Shared unattended updater. Credentials are supplied only through the environment.
import {build} from 'esbuild';
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required');
const result=await build({stdin:{contents:"import {neon} from '@neondatabase/serverless';import {refreshGeopolitics} from './worker/geopolitics.js';export async function run(url,force){return refreshGeopolitics(neon(url),{force});}",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node',target:'node22'});
const {run}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const snapshot=await run(process.env.DATABASE_URL,process.argv.includes('--force'));
console.log(JSON.stringify({lastAttempt:snapshot.lastAttempt,liveSources:snapshot.liveSources,totalSources:snapshot.totalSources,sources:snapshot.sources.map(s=>({id:s.id,status:s.status,records:s.records.length,error:s.error})),persisted:true}));
if(!snapshot.liveSources)process.exitCode=1;
