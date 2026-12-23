import { getStore } from '@netlify/blobs';
import { recebe } from '../lib/carol.mjs';
const V = ['WA_TOKEN', 'WA_PHONE_ID', 'WA_VERIFY_TOKEN', 'WA_APP_SECRET', 'WA_VERSAO'];
export default async req => recebe({ req, store: getStore({ name: 'carol-teste', consistency: 'strong' }), env: { ...Object.fromEntries(V.map(k => [k, Netlify.env.get(k)])), SITE: Netlify.env.get('URL') } });
export const config = { path: '/whatsapp' };
