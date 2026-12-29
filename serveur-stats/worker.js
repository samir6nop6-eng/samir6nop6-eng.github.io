// Carnet de matchs : ne voit que des données déjà chiffrées par l'appli.
const OK=['https://samir6nop6-eng.github.io'];
const SQL='CREATE TABLE IF NOT EXISTS carnets(id TEXT PRIMARY KEY,d TEXT NOT NULL,v INTEGER NOT NULL,t INTEGER NOT NULL)';
let pret=false;
export default{async fetch(q,env){
  const o=q.headers.get('Origin')||'',H={'Access-Control-Allow-Origin':OK.includes(o)?o:OK[0],'Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  const j=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{...H,'Content-Type':'application/json'}});
  if(q.method==='OPTIONS')return new Response(null,{status:204,headers:{...H,'Access-Control-Allow-Methods':'GET,PUT','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
  const m=new URL(q.url).pathname.match(/^\/c\/([0-9a-f]{64})$/);if(!m)return j({e:'introuvable',service:'stats-match'},404);
  const lit=()=>env.DB.prepare('SELECT d,v FROM carnets WHERE id=?').bind(m[1]).first();
  try{
    if(!pret){await env.DB.prepare(SQL).run();pret=true}
    if(q.method==='GET'){const r=await lit();return r?j(r):j({e:'introuvable'},404)}
    if(q.method!=='PUT')return j({e:'methode'},405);
    const s=await q.text();if(s.length>400000)return j({e:'trop grand'},413);
    let b;try{b=JSON.parse(s)}catch{return j({e:'format'},400)}
    if(!b||typeof b.d!=='string'||!/^[A-Za-z0-9+/=]{20,}$/.test(b.d)||!Number.isInteger(b.base)||b.base<0)return j({e:'format'},400);
    const w=b.base?await env.DB.prepare('UPDATE carnets SET d=?,v=v+1,t=? WHERE id=? AND v=?').bind(b.d,Date.now(),m[1],b.base).run()
      :await env.DB.prepare('INSERT INTO carnets(id,d,v,t) SELECT ?,?,1,? WHERE (SELECT COUNT(*) FROM carnets)<100 ON CONFLICT(id) DO NOTHING').bind(m[1],b.d,Date.now()).run();
    if(w.meta.changes)return j({v:b.base+1});
    const r=await lit();return r?j(r,409):j({e:b.base?'introuvable':'complet'},b.base?404:507);
  }catch(e){return j({e:'serveur'},500)}
}};
