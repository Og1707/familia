import sharp from 'sharp';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {query} from './db.mjs';
const args=process.argv.slice(2),remote=args.includes('--remote');
export async function optimizePhoto(input){
 if((await stat(input)).size>20000000)throw new Error('Máximo 20 MB de entrada.');
 const source=await readFile(input);const image=sharp(source,{limitInputPixels:40000000});const metadata=await image.metadata();if(!['jpeg','png','webp','heif'].includes(metadata.format))throw new Error('Formato no admitido. Usa JPEG, PNG o WebP.');
 let output;for(const quality of [78,65,50,35]){output=await sharp(source,{limitInputPixels:40000000}).rotate().resize(480,600,{fit:'cover'}).webp({quality}).toBuffer();if(output.length<=45000)break;}if(output.length>45000)throw new Error('La imagen supera 45 KB; utiliza una imagen menos compleja.');
 return output;
}
export async function storePhoto(participantId,photoKey,output,{q=query,outputDir='assets-private/participants'}={}){
 if(!/^[a-zA-Z0-9_-]+\.webp$/.test(photoKey))throw new Error('Clave fotográfica inválida.');
 const metadata=await sharp(output).metadata();
 if(output.length>45000||metadata.format!=='webp'||metadata.width!==480||metadata.height!==600)throw new Error('Foto optimizada inválida.');
 await mkdir(outputDir,{recursive:true});await writeFile(resolve(outputDir,photoKey),output,{mode:0o600});
 // Trusted hex is capped at 90 KB of SQL, below D1's 100 KB statement limit.
 await q(`INSERT INTO photos(participant_id,data,mime) VALUES(?,X'${output.toString('hex')}','image/webp') ON CONFLICT(participant_id) DO UPDATE SET data=excluded.data,mime=excluded.mime`,[participantId]);
 const [stored]=await q('SELECT hex(data) AS hex,mime FROM photos WHERE participant_id=?',[participantId]);
 if(stored?.hex.toLowerCase()!==output.toString('hex')||stored.mime!=='image/webp')throw new Error('No se pudo verificar la foto almacenada.');
 return {bytes:output.length,width:480,height:600,mime:'image/webp',verified:true};
}
async function main(){
 if(remote&&!args.includes('--confirm-remote'))throw new Error('Añade --confirm-remote para cargar una foto en D1 remoto.');
 const [participantId,input]=args.filter(a=>!a.startsWith('--'));if(!participantId||!input)throw new Error('Uso: node scripts/photos.mjs ID ruta-imagen [--remote --confirm-remote]');
 const [p]=await query('SELECT photo_key FROM participants WHERE id=?',[participantId],remote);if(!p)throw new Error('Participante inexistente.');
 await storePhoto(participantId,p.photo_key,await optimizePhoto(input),{q:(sql,params)=>query(sql,params,remote)});
 console.log('Foto optimizada sin metadatos y verificada en la base privada.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(()=>{console.error('No se pudo importar la foto. Revisa archivo, ID, límites y permisos.');process.exitCode=1;});
