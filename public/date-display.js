// Presentation only: canonical ISO values remain unchanged in storage, APIs and calculations.
(function(root){
const zone='Asia/Kolkata';
const dateFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'2-digit',month:'2-digit',year:'numeric'});
const timeFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function calendar(value){const match=typeof value==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);if(!match)return null;const [,y,m,d]=match,date=new Date(Date.UTC(Number(y),Number(m)-1,Number(d)));return date.getUTCFullYear()===Number(y)&&date.getUTCMonth()===Number(m)-1&&date.getUTCDate()===Number(d)?`${d}/${m}/${y}`:null;}
function instant(value){if(value===null||value===undefined||value==='')return null;const date=value instanceof Date?value:new Date(value);return Number.isFinite(date.getTime())?date:null;}
function date(value,fallback='Unavailable'){if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value))return calendar(value)||fallback;const parsed=instant(value);return parsed?dateFormatter.format(parsed):fallback;}
function dateTime(value,fallback='Unavailable'){if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value))return calendar(value)||fallback;const parsed=instant(value);return parsed?dateFormatter.format(parsed)+' · '+timeFormatter.format(parsed)+' IST':fallback;}
function text(value){return String(value).replace(/(^|[\s("':>])(\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2}))?)(?=$|[\s)"',;.<])/g,(whole,prefix,token)=>prefix+(token.includes('T')?dateTime(token,token):date(token,token)));}
function present(value){if(Array.isArray(value))return value.map(present);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,v])=>[key,present(v)]));if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value))return value.includes('T')?dateTime(value,value):date(value,value);return value;}
const api={date,dateTime,text,present};root.DateDisplay=api;root.displayDate=date;root.displayDateTime=dateTime;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
