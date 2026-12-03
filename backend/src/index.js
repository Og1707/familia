import {hash,secret} from './services/crypto.js';
class HttpError extends Error { constructor(status,message){super(message);this.status=status;} }
const fail=(status,message)=>{throw new HttpError(status,message);};
const json=data=>Response.json({data});
async function body(request){
 if(!request.headers.get('content-type')?.includes('application/json')) fail(415,'Se requiere JSON.');
 const text=await request.text(); if(text.length>2048) fail(413,'Solicitud demasiado grande.');
 try{return JSON.parse(text);}catch{fail(400,'JSON inválido.');}
}
async function authenticate(request,db){
 const token=request.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{48})$/)?.[1];
 if(!token) fail(401,'Identifícate para continuar.');
 const session=await db.prepare(`SELECT s.*,p.full_name,p.display_name FROM sessions s JOIN participants p ON p.id=s.participant_id JOIN draws d ON d.id=s.draw_id WHERE token_hash=? AND expires_at>? AND d.status='active'`).bind(await hash(token),Date.now()).first();
 if(!session) fail(401,'Tu sesión terminó. Vuelve a identificarte.'); return session;
}
async function result(db,s){
 const row=await db.prepare(`SELECT p.id,p.full_name,p.display_name,p.photo_key,d.minimum_gift_amount,d.currency,a.revealed_at FROM assignments a JOIN participants p ON p.id=a.receiver_id JOIN draws d ON d.id=a.draw_id WHERE a.draw_id=? AND a.giver_id=? AND a.revealed_at IS NOT NULL`).bind(s.draw_id,s.participant_id).first();
 if(!row) fail(409,'Tu sorpresa todavía no ha sido revelada.'); return row;
}
async function route(request,env){
 const db=env.DB; const {pathname,search}=new URL(request.url); const method=request.method;
 if(search) fail(400,'No se admiten parámetros en esta ruta.');
 if(method==='GET'&&pathname==='/api/health'){await db.prepare('SELECT 1').first();return json({status:'ok'});}
 if(method==='GET'&&pathname==='/api/participants'){
 const draw=await db.prepare("SELECT id,name,year FROM draws WHERE status='active'").first();
 if(!draw)return json({participants:[],ready:false});
 return json({ready:true,draw,participants:(await db.prepare('SELECT p.id,p.full_name,p.display_name FROM participants p JOIN assignments a ON a.giver_id=p.id WHERE a.draw_id=? ORDER BY p.full_name').bind(draw.id).all()).results});
 }
 if(method==='POST'&&pathname==='/api/auth/login'){
 const input=await body(request);
 if(!input || typeof input.participantId!=='string'||input.participantId.length>80||typeof input.code!=='string'||input.code.length>100)fail(400,'Datos de acceso inválidos.');
 const now=Date.now(),windowEnd=now+900000;
 const keys=[await hash('ip:'+ (request.headers.get('CF-Connecting-IP')||'local')),await hash('participant:'+input.participantId)];
 const limits=await db.batch(keys.map(key=>db.prepare('INSERT INTO login_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END,expires_at=CASE WHEN expires_at<=? THEN ? ELSE expires_at END RETURNING attempts').bind(key,windowEnd,now,now,windowEnd)));
 if(limits[0].results[0].attempts>30||limits[1].results[0].attempts>10)fail(429,'Demasiados intentos. Espera 15 minutos.');
 const p=await db.prepare(`SELECT p.*,d.id AS draw_id FROM participants p JOIN assignments a ON a.giver_id=p.id JOIN draws d ON d.id=a.draw_id WHERE p.id=? AND d.status='active'`).bind(input.participantId).first();
 const supplied=await hash(input.code.trim());
 if(!p||p.access_code_hash!==supplied)fail(401,'Nombre o código incorrecto.');
 const token=secret();
 await db.batch([db.prepare('DELETE FROM sessions WHERE expires_at<=?').bind(now),db.prepare('DELETE FROM login_limits WHERE expires_at<=?').bind(now),db.prepare('INSERT INTO sessions(id,participant_id,draw_id,token_hash,expires_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),p.id,p.draw_id,await hash(token),now+3600000)]);
 return json({token,expiresAt:now+3600000,participant:{id:p.id,full_name:p.full_name,display_name:p.display_name}});
 }
 const s=await authenticate(request,db);
 if(method==='POST'&&pathname==='/api/auth/logout'){await db.prepare('DELETE FROM sessions WHERE id=?').bind(s.id).run();return json({loggedOut:true});}
 if(method==='GET'&&pathname==='/api/session')return json({participant:{id:s.participant_id,full_name:s.full_name,display_name:s.display_name},expiresAt:s.expires_at});
 if(method==='GET'&&pathname==='/api/draw/status'){
 const a=await db.prepare('SELECT revealed_at FROM assignments WHERE draw_id=? AND giver_id=?').bind(s.draw_id,s.participant_id).first();return json({revealed:!!a?.revealed_at});
 }
 if(method==='GET'&&pathname==='/api/draw/eligible')return json({participants:(await db.prepare(`SELECT p.id,p.full_name,p.display_name FROM participants p JOIN assignments own ON own.giver_id=p.id AND own.draw_id=? WHERE p.id<>? AND NOT EXISTS(SELECT 1 FROM assignments a WHERE a.draw_id=? AND a.receiver_id=p.id AND a.revealed_at IS NOT NULL) ORDER BY p.full_name`).bind(s.draw_id,s.participant_id,s.draw_id).all()).results});
 if(method==='POST'&&pathname==='/api/draw/spin'){
 // Identity and precomputed receiver never come from the request body.
 await db.prepare('UPDATE assignments SET revealed_at=COALESCE(revealed_at,CURRENT_TIMESTAMP) WHERE draw_id=? AND giver_id=?').bind(s.draw_id,s.participant_id).run();return json(await result(db,s));
 }
 if(method==='GET'&&pathname==='/api/draw/result')return json(await result(db,s));
 if(method==='GET'&&pathname==='/api/draw/result/photo'){
 const r=await result(db,s);const photo=await db.prepare('SELECT data,mime FROM photos WHERE participant_id=?').bind(r.id).first();
 if(!photo)fail(404,'Fotografía pendiente.');return new Response(new Uint8Array(photo.data),{headers:{'Content-Type':photo.mime}});
 }
 fail(404,'Ruta no encontrada.');
}
export default {async fetch(request,env){
 const origin=request.headers.get('Origin');const allowed=origin===env.ALLOWED_ORIGIN;
 let response;
 try{
 if(origin&&!allowed)fail(403,'Origen no autorizado.');
 if(request.method==='OPTIONS')response=new Response(null,{status:204});else response=await route(request,env);
 }catch(error){response=Response.json({error:{message:error.status?error.message:'No pudimos completar la solicitud.'}},{status:error.status||500});}
 const headers=new Headers(response.headers);headers.set('Cache-Control','no-store');headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','no-referrer');headers.set('Vary','Origin');
 if(allowed){headers.set('Access-Control-Allow-Origin',origin);headers.set('Access-Control-Allow-Headers','Authorization, Content-Type');headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');}
 return new Response(response.body,{status:response.status,headers});
}};
