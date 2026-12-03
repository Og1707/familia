import {hash,secret} from './crypto.js';

// Stable identity also gives new participants distinct private photo keys.
// Existing records are preserved by the importer's ON CONFLICT(id) DO NOTHING.
export async function participantRow(fullName) {
 const id=(await hash(fullName)).slice(0,24);
 return [id,fullName,fullName.split(' ')[0],`${id}.webp`,await hash(secret())];
}
