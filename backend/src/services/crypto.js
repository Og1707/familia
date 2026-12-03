export async function hash(value) {
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
}
export function secret() { return Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join(''); }
export function randomInt(max) {
 const ceiling= Math.floor(4294967296/max)*max; let value;
 do { value=crypto.getRandomValues(new Uint32Array(1))[0]; } while(value>=ceiling);
 return value%max;
}
export function derangement(ids) {
 if(ids.length<2 || ids.length>100 || new Set(ids).size!==ids.length) throw new Error('Se requieren entre 2 y 100 participantes únicos.');
 let receivers;
 do { receivers=[...ids]; for(let i=receivers.length-1;i>0;i--){const j=randomInt(i+1);[receivers[i],receivers[j]]=[receivers[j],receivers[i]];} } while(receivers.some((id,i)=>id===ids[i]));
 return ids.map((giver,i)=>({giver,receiver:receivers[i]}));
}
