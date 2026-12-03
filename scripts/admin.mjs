import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {query} from './db.mjs';
import {derangement,hash,secret} from '../backend/src/services/crypto.js';
import {participantRow} from '../backend/src/services/participant.js';
import {listParticipants,privateReport,importPhotos} from './photo-admin.mjs';
const args=process.argv.slice(2),remote=args.includes('--remote');
const clean=args.filter(a=>!a.startsWith('--'));const [command,...values]=clean;
const q=(sql,params=[])=>query(sql,params,remote);
async function main(){
 if(remote&&!args.includes('--confirm-remote'))throw new Error('Operación remota: añade --confirm-remote tras verificar la cuenta y base de datos.');
 switch(command){
 case 'participants':{
 const people=await listParticipants(q);const file=await privateReport('participants',people);
 console.log(`${people.length} participantes. Listado privado con IDs y fotografías: ${file}`);break;
 }
 case 'import-photos':{
 try{const result=await importPhotos(q,values[0]);console.log(`${result.count} fotografías importadas y verificadas. Informe privado: ${result.reportPath}`);}
 catch(error){throw new Error(error.message.includes('informe privado')?error.message:'No se importaron todas las fotos. Revisa correspondencias únicas, una imagen por participante activo, formato, tamaño y permisos.');}break;
 }
 case 'import':{
 const names=(await readFile(values[0]||'Participantes.txt','utf8')).replace(/^\uFEFF/,'').split(/\r?\n/).map(s=>s.trim().replace(/^\d+[.)]\s*/, '').replace(/\.$/,'')).filter(Boolean);
 if(names.length<2||names.length>100||new Set(names).size!==names.length||names.some(n=>n.length>160))throw new Error('Listado inválido: 2–100 nombres únicos de hasta 160 caracteres.');
 const rows=await Promise.all(names.map(participantRow));
 await q(`INSERT INTO participants(id,full_name,display_name,photo_key,access_code_hash) SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]'),json_extract(value,'$[4]') FROM json_each(?) WHERE true ON CONFLICT(id) DO NOTHING`,[JSON.stringify(rows)]);console.log('Participantes importados sin sobrescribir existentes.');break;
 }
 case 'codes':{
 if(!args.includes('--confirm'))throw new Error('Rotar códigos invalida el acceso anterior. Añade --confirm.');
 const people=await q('SELECT id,full_name FROM participants WHERE is_active=1');const codes=[];
 // Save the delivery file before mutation so a lost response cannot lose the only copy.
 for(const p of people)codes.push({...p,code:secret()});
 await mkdir('private',{recursive:true});const file=`private/access-codes-${Date.now()}.txt`;
 await writeFile(file,codes.map(p=>`${p.full_name}\t${p.code}`).join('\n'),{mode:0o600});
 const hashes=await Promise.all(codes.map(async p=>({id:p.id,hash:await hash(p.code)})));
 await q(`UPDATE participants SET access_code_hash=(SELECT json_extract(value,'$.hash') FROM json_each(?) WHERE json_extract(value,'$.id')=participants.id) WHERE is_active=1`,[JSON.stringify(hashes)]);
 await q('DELETE FROM sessions');console.log(`Códigos guardados en ${file}. Entrega cada código privadamente; no compartas el archivo completo.`);break;
 }
 case 'new':{
 const year=Number(values[0]);if(!Number.isInteger(year)||year<2020||year>2200)throw new Error('Indica un año válido.');const id=crypto.randomUUID();await q('INSERT INTO draws(id,name,year) VALUES(?,?,?)',[id,`Navidad en familia ${year}`,year]);console.log(`Borrador creado: ${id}. Importe pendiente.`);break;
 }
 case 'amount':{
 const [id,value]=values;const amount=Number(value);if(!Number.isSafeInteger(amount)||amount<=0||amount>100000000)throw new Error('Importe entero COP entre 1 y 100000000.');const rows=await q("UPDATE draws SET minimum_gift_amount=? WHERE id=? AND status='draft' RETURNING id",[amount,id]);if(!rows.length)throw new Error('No existe ese borrador.');console.log('Importe configurado.');break;
 }
 case 'initialize':{
 if(!args.includes('--confirm'))throw new Error('Inicialización irreversible: añade --confirm.');const [id]=values;
 const [draw]=await q('SELECT status,minimum_gift_amount FROM draws WHERE id=?',[id]);if(!draw||draw.status!=='draft'||!draw.minimum_gift_amount)throw new Error('Configura primero el importe de un borrador.');
 const people=await q('SELECT id FROM participants WHERE is_active=1 ORDER BY id');const pairs=derangement(people.map(p=>p.id));
 // One INSERT + trigger is atomic on SQLite/D1, including the REST adapter.
 await q(`INSERT INTO assignments(id,draw_id,giver_id,receiver_id) SELECT json_extract(value,'$.id'),json_extract(value,'$.draw'),json_extract(value,'$.giver'),json_extract(value,'$.receiver') FROM json_each(?)`,[JSON.stringify(pairs.map(p=>({id:crypto.randomUUID(),draw:id,...p})))]);console.log(`Sorteo activado para ${pairs.length} participantes. Parejas privadas.`);break;
 }
 case 'progress':{
 const rows=await q('SELECT p.full_name,a.revealed_at FROM assignments a JOIN participants p ON p.id=a.giver_id WHERE a.draw_id=? ORDER BY p.full_name',[values[0]]);const count=rows.filter(r=>r.revealed_at).length;console.table(rows.map(r=>({nombre:r.full_name,estado:r.revealed_at?'Revelado':'Pendiente'})));console.log(`${count}/${rows.length} revelados · ${rows.length?Math.round(count/rows.length*100):0}%`);break;
 }
 case 'archive':{
 if(!args.includes('--confirm'))throw new Error('Archivar cierra las sesiones del sorteo. Añade --confirm.');await q("UPDATE draws SET status='archived' WHERE id=? AND status='active'",[values[0]]);console.log('Sorteo archivado; asignaciones conservadas.');break;
 }
 case 'list':console.table(await q('SELECT id,name,status,minimum_gift_amount FROM draws ORDER BY created_at'));break;
 case 'rename':{
 const [id,...name]=values;const full=name.join(' ').trim();if(!full||full.length>160)throw new Error('Nombre inválido.');await q('UPDATE participants SET full_name=?,display_name=? WHERE id=?',[full,full.split(' ')[0],id]);console.log('Nombre actualizado.');break;
 }
 case 'deactivate':await q('UPDATE participants SET is_active=0 WHERE id=?',[values[0]]);console.log('Participante desactivado.');break;
 default:console.log('Comandos: participants, import-photos [carpeta], import [archivo], codes --confirm, new AÑO, list, amount ID COP, initialize ID --confirm, progress ID, archive ID --confirm, rename ID NOMBRE, deactivate ID. Remoto: --remote --confirm-remote');
 }
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
