import {describe,it,expect} from 'vitest';
import {derangement,secret,hash} from '../backend/src/services/crypto.js';
describe('Motor criptográfico',()=>{
 for(const size of [2,3,6,10,30,100])it(`CP-011/012/013: ${size} participantes, 300 repeticiones`,()=>{const ids=Array.from({length:size},(_,i)=>String(i));for(let k=0;k<300;k++){const pairs=derangement(ids);expect(new Set(pairs.map(p=>p.receiver)).size).toBe(size);expect(pairs.every(p=>p.giver!==p.receiver)).toBe(true);expect(pairs.map(p=>p.giver)).toEqual(ids);}});
 it('rechaza grupos imposibles',()=>{expect(()=>derangement(['a'])).toThrow();expect(()=>derangement(['a','a'])).toThrow();});
 it('secretos aleatorios de 192 bits y hash SHA-256',async()=>{expect(secret()).toMatch(/^[a-f0-9]{48}$/);expect(secret()).not.toBe(secret());expect(await hash('test')).toHaveLength(64);});
});
