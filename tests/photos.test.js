import {it,expect} from 'vitest';
import {mkdtemp,mkdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import sharp from 'sharp';
import {fixture} from './helpers.js';
import {matchPhotos,importPhotos,listParticipants} from '../scripts/photo-admin.mjs';

it('rechaza correspondencias ambiguas, duplicadas o incompletas sin inferir identidades',()=>{
 const people=[{id:'a',full_name:'Persona Uno',display_name:'Persona',photo_key:'a.webp',is_active:1},{id:'b',full_name:'Persona Dos',display_name:'Persona',photo_key:'b.webp',is_active:1}];
 expect(()=>matchPhotos(people,['persona.png','b.png'])).toThrow();
 expect(()=>matchPhotos(people,['a.png','a.jpg','b.png'])).toThrow();
 expect(()=>matchPhotos(people,['a.png'])).toThrow();
 expect(()=>matchPhotos(people,['desconocida.png','b.png'])).toThrow();
 expect(matchPhotos(people,['a.png','b.png']).map(x=>x.person.id)).toEqual(['a','b']);
});

it('importa seis imágenes por ID, verifica bytes en D1 y conserva el resto de tablas',async()=>{
 const {mf,db}=await fixture();
 try{
  await mkdir('private',{recursive:true});const dir=await mkdtemp('private/photo-test-');
  const q=async(sql,params=[])=>{const statement=db.prepare(sql);return (await (params.length?statement.bind(...params):statement).all()).results;};
  const snapshot=async()=>Promise.all(['participants','draws','assignments','sessions','login_limits'].map(table=>q(`SELECT * FROM ${table} ORDER BY 1`)));
  const before=await snapshot();
  for(let i=0;i<6;i++)await sharp({create:{width:20,height:30,channels:3,background:{r:i*35,g:80,b:50}}}).png().toFile(join(dir,`p${i}.png`));
  const original=await readFile(join(dir,'p5.png'));
  await writeFile(join(dir,'p5.png'),'invalid image');
  await expect(importPhotos(q,dir,{outputDir:join(dir,'optimized')})).rejects.toThrow();
  expect(await q('SELECT * FROM photos')).toHaveLength(0);
  await writeFile(join(dir,'p5.png'),original);
  const result=await importPhotos(q,dir,{outputDir:join(dir,'optimized')});expect(result.count).toBe(6);
  expect((await listParticipants(q)).every(p=>p.photo_status==='almacenada'&&p.photo_bytes<=45000)).toBe(true);
  for(let i=0;i<6;i++){
   const bytes=await readFile(join(dir,'optimized',`p${i}.webp`));
   const metadata=await sharp(bytes).metadata();expect([metadata.width,metadata.height,metadata.format]).toEqual([480,600,'webp']);expect(metadata.exif).toBeUndefined();
  }
  const photos=await q('SELECT participant_id,hex(data) AS hex FROM photos ORDER BY participant_id');
  await importPhotos(q,dir,{outputDir:join(dir,'optimized')});
  expect(await q('SELECT participant_id,hex(data) AS hex FROM photos ORDER BY participant_id')).toEqual(photos);
  expect(await snapshot()).toEqual(before);
 }finally{await mf.dispose();}
});
