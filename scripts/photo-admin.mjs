import {readdir,mkdir,writeFile} from 'node:fs/promises';
import {parse,join} from 'node:path';
import {optimizePhoto,storePhoto} from './photos.mjs';

const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const listParticipants=q=>q(`SELECT p.id,p.full_name,p.display_name,p.photo_key,p.is_active,
 CASE WHEN f.participant_id IS NULL THEN 'pendiente' ELSE 'almacenada' END AS photo_status,
 length(f.data) AS photo_bytes,f.mime AS photo_mime
 FROM participants p LEFT JOIN photos f ON f.participant_id=p.id ORDER BY p.full_name`);

export function matchPhotos(people,files){
 const active=people.filter(p=>p.is_active===1),used=new Set();
 const plan=files.map(file=>{
  const stem=normalize(parse(file).name);
  const matches=active.filter(p=>[p.id,p.full_name,p.display_name,parse(p.photo_key||'').name].some(v=>normalize(v)===stem));
  if(matches.length!==1||used.has(matches[0]?.id))throw new Error('Fotografía sin correspondencia única o duplicada. Usa el ID como nombre de archivo.');
  const person=matches[0];used.add(person.id);
  if(!/^[a-zA-Z0-9_-]+\.webp$/.test(person.photo_key))throw new Error('Clave fotográfica inválida.');
  return {person,file};
 });
 if(!active.length||used.size!==active.length)throw new Error('Se requiere exactamente una fotografía por participante activo.');
 return plan;
}
export async function privateReport(kind,data){
 await mkdir('private',{recursive:true});
 const file=`private/${kind}-${crypto.randomUUID()}.json`;
 await writeFile(file,JSON.stringify(data,null,2),{mode:0o600,flag:'wx'});return file;
}
export async function importPhotos(q,directory='assets-private/participants/originales',options={}){
 const entries=await readdir(directory,{withFileTypes:true});
 const files=entries.filter(e=>e.isFile()&&/\.(png|jpe?g|webp|hei[cf])$/i.test(e.name)).map(e=>e.name);
 const plan=matchPhotos(await listParticipants(q),files);
 // Complete matching and decoding before the first database write.
 for(const item of plan)item.output=await optimizePhoto(join(directory,item.file));
 const report=plan.map(({person,file})=>({id:person.id,name:person.full_name,file,status:'pendiente'}));
 const reportPath=await privateReport('photo-import',report);
 for(let i=0;i<plan.length;i++){
  try{
   const {person,output}=plan[i];
   Object.assign(report[i],await storePhoto(person.id,person.photo_key,output,{q,...options}),{status:'verificada'});
  }catch{
   report[i].status='error';await writeFile(reportPath,JSON.stringify(report,null,2));
   throw new Error(`Importación interrumpida; revisa el informe privado ${reportPath}. Puedes repetirla sin cambiar otros datos.`);
  }
  await writeFile(reportPath,JSON.stringify(report,null,2));
 }
 return {count:plan.length,reportPath};
}
