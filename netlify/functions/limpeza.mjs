// Todo dia, às 3h de Brasília (6h UTC), apaga o que passou de 30 dias.
import { getStore } from '@netlify/blobs';
import { limpa_velhos } from '../lib/carol.mjs';
export default async () => { console.log('apagados', await limpa_velhos(getStore({ name: 'carol-teste', consistency: 'strong' }))); };
export const config = { schedule: '0 6 * * *' };
