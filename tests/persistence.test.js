import {it,expect} from 'vitest';
import {Miniflare} from 'miniflare';
import {build} from 'esbuild';
import {resolve} from 'node:path';
import {fixture} from './helpers.js';
it('CP-023: conserva el resultado al reemplazar la instancia del Worker',async()=>{
 const persist=resolve('private','test-persistence',crypto.randomUUID());const first=await fixture({d1Persist:persist});
 await first.db.prepare("UPDATE assignments SET revealed_at=CURRENT_TIMESTAMP WHERE giver_id='p0'").run();
 const before=await first.db.prepare("SELECT receiver_id,revealed_at FROM assignments WHERE giver_id='p0'").first();await first.mf.dispose();
 const bundle=await build({entryPoints:['backend/src/index.js'],bundle:true,format:'esm',write:false,platform:'browser'});
 const replacement=new Miniflare({modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-01-01',d1Databases:{DB:'test-database'},d1Persist:persist});
 try{const db=await replacement.getD1Database('DB');expect(await db.prepare("SELECT receiver_id,revealed_at FROM assignments WHERE giver_id='p0'").first()).toEqual(before);}finally{await replacement.dispose();}
});
