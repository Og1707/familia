import {Miniflare} from 'miniflare';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {hash} from '../backend/src/services/crypto.js';
import {initialize} from '../backend/src/services/initialize.js';
export const testCode='0123456789abcdef0123456789abcdef0123456789abcdef';
export async function fixture(options={}){
 const bundled=await build({entryPoints:['backend/src/index.js'],bundle:true,format:'esm',write:false,platform:'browser'});
 const mf=new Miniflare({modules:true,script:bundled.outputFiles[0].text,compatibilityDate:'2026-01-01',d1Databases:{DB:'test-database'},bindings:{ALLOWED_ORIGIN:'http://localhost:5173'},...options});
 const db=await mf.getD1Database('DB');
 for(const file of (await readdir('backend/migrations')).sort()){const sql=await readFile(resolve('backend/migrations',file),'utf8');await db.exec(sql.replace(/--[^\n]*/g,'').replace(/\n/g,' '));}
 for(let i=0;i<6;i++)await db.prepare('INSERT INTO participants(id,full_name,display_name,photo_key,access_code_hash) VALUES(?,?,?,?,?)').bind(`p${i}`,`Persona Prueba ${i}`,`Persona ${i}`,`p${i}.webp`,await hash(testCode)).run();
 await db.prepare("INSERT INTO draws(id,name,year,minimum_gift_amount) VALUES('draw','Prueba',2026,50000)").run();await initialize(db,'draw');
 return {mf,db};
}
