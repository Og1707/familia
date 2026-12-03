import {it,expect} from 'vitest';
import {participantRow} from '../backend/src/services/participant.js';

it('homónimos conservan identidad estable y claves fotográficas diferentes',async()=>{
 const a=await participantRow('Persona Ejemplo Uno');
 const b=await participantRow('Persona Ejemplo Dos');
 const repeat=await participantRow('Persona Ejemplo Uno');
 expect(a[2]).toBe(b[2]);
 expect(a[0]).not.toBe(b[0]);
 expect(a[3]).not.toBe(b[3]);
 expect(a.slice(0,4)).toEqual(repeat.slice(0,4));
 expect(a[3]).toMatch(/^[a-f0-9]{24}\.webp$/);
 expect(a[4]).not.toBe(repeat[4]);
});
