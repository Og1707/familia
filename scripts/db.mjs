import {spawnSync} from 'node:child_process';
import {mkdir,writeFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
export async function query(sql,params=[],remote=false){
 if(remote){
 const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_DATABASE_ID:database,CLOUDFLARE_API_TOKEN:token}=process.env;
 if(!account||!database||!token)throw new Error('Configura las tres variables CLOUDFLARE_* en tu entorno privado.');
 const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}/query`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({sql,params})});
 const payload=await response.json();if(!response.ok||!payload.success)throw new Error('La operación remota falló. Revisa D1 y los permisos del token.');return payload.result[0].results;
 }
 // CLI SQL file stays private. All literal values are escaped; no shell interpolation.
 let i=0;const literal=value=>value===null?'NULL':typeof value==='number'?String(value):`'${String(value).replaceAll("'","''")}'`;
 const statement=sql.replace(/\?/g,()=>literal(params[i++]));if(i!==params.length)throw new Error('Parámetros inválidos');
 await mkdir('private',{recursive:true});const file=resolve('private',`query-${crypto.randomUUID()}.sql`);
 await writeFile(file,statement,{mode:0o600});
 try{const output=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--local','--config','backend/wrangler.toml','--file',file,'--json'],{encoding:'utf8',windowsHide:true});if(output.status!==0)throw new Error('D1 local rechazó la operación. Comprueba migraciones y restricciones.');const data=JSON.parse(output.stdout);return data[0].results;}finally{await unlink(file);}
}
