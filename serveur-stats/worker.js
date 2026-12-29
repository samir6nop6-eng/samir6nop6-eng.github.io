// Appli derrière un lien privé, et carnet de matchs. La base ne contient que des données déjà chiffrées par l'appli.
// Seule l'empreinte du lien est ici : le lien lui-même n'est écrit nulle part dans ce dépôt.
const LIEN='8a1041653fd9d110e098f2d7242f4df76d28b86e5f7ef4d195b809d22935dac5';
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const OK=['https://samir6nop6-eng.github.io'];
const SQL='CREATE TABLE IF NOT EXISTS carnets(id TEXT PRIMARY KEY,d TEXT NOT NULL,v INTEGER NOT NULL,t INTEGER NOT NULL)';
let pret=false;
export default{async fetch(q,env){
  const o=q.headers.get('Origin')||'',H={'Access-Control-Allow-Origin':OK.includes(o)?o:OK[0],'Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  const j=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{...H,'Content-Type':'application/json'}});
  if(q.method==='OPTIONS')return new Response(null,{status:204,headers:{...H,'Access-Control-Allow-Methods':'GET,PUT','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
  const u=new URL(q.url),a=u.pathname.match(/^\/([2-9A-HJ-NP-Z]{20})(\/.*)?$/);
  if(a&&(q.method==='GET'||q.method==='HEAD')&&await sha('naim-lien:'+a[1])===LIEN){
    if(!a[2])return new Response(null,{status:302,headers:{Location:'/'+a[1]+'/','Referrer-Policy':'no-referrer'}});
    const r=await env.ASSETS.fetch(new Request(u.origin+a[2],{headers:q.headers})),h=new Headers(r.headers);h.set('X-Robots-Tag','noindex, nofollow');h.set('Referrer-Policy','no-referrer');h.set('X-Content-Type-Options','nosniff');h.set('X-Frame-Options','DENY');
    return new Response(r.body,{status:r.status,headers:h})}
  if(u.pathname==='/etat')try{await env.DB.prepare(SQL).run();return j({ok:true,carnets:(await env.DB.prepare('SELECT COUNT(*) n FROM carnets').first()).n})}catch(e){return j({ok:false},500)}
  const m=u.pathname.match(/^\/c\/([0-9a-f]{64})$/);if(!m)return j({e:'introuvable',service:'stats-match'},404);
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
