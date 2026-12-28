export function databaseUrl(env=process.env){
  if(env.DATABASE_URL)return env.DATABASE_URL;
  const user=env.PGUSER||env.POSTGRES_USER,password=env.PGPASSWORD??env.POSTGRES_PASSWORD,database=env.PGDATABASE||env.POSTGRES_DB,host=env.PGHOST||'127.0.0.1',port=Number(env.PGPORT||5432);
  if(!user||password===undefined||!database)throw new Error('Set DATABASE_URL or PostgreSQL PGUSER, PGPASSWORD and PGDATABASE.');
  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(database)}`;
}
