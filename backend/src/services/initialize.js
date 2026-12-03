import {derangement} from './crypto.js';
export async function initialize(db,drawId) {
 const draw=await db.prepare('SELECT * FROM draws WHERE id=?').bind(drawId).first();
 if(!draw || draw.status!=='draft' || !draw.minimum_gift_amount) throw new Error('Configure el importe de un sorteo en borrador.');
 const {results}=await db.prepare('SELECT id FROM participants WHERE is_active=1 ORDER BY id').all();
 const pairs=derangement(results.map(p=>p.id));
 // D1 batch is one transaction. Activation trigger validates the complete set.
 await db.batch(pairs.map(p=>db.prepare('INSERT INTO assignments(id,draw_id,giver_id,receiver_id) VALUES(?,?,?,?)').bind(crypto.randomUUID(),drawId,p.giver,p.receiver)));
 return {participants:pairs.length};
}
