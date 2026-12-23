// Automação de teste da Carol no WhatsApp oficial (Cloud API da Meta).
// Só textos fixos de conversa.js. Sem IA. Sem nome, número ou texto da pessoa guardado ou registrado.
import { createHmac, timingSafeEqual } from 'node:crypto';
import '../../docs/conversa.js';
const C = globalThis.CONVERSA;
const RODAPE = 'Teste com sítio de exemplo. Não é do governo.';
export const DIAS = 30;

export const assinaturaOk = (corpo, cabecalho, segredo) => {
  if (!segredo || !cabecalho?.startsWith('sha256=')) return false;
  const a = Buffer.from(cabecalho.slice(7), 'hex'), b = createHmac('sha256', segredo).update(corpo).digest();
  return a.length === b.length && timingSafeEqual(a, b);
};
// A pessoa é guardada por um código que não mostra o número.
export const codigo = (numero, segredo) => createHmac('sha256', segredo + '|carol').update(numero).digest('hex').slice(0, 40);
const limpa = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

export const corpos = (m, para, site, resp) => {
  const base = { messaging_product: 'whatsapp', recipient_type: 'individual', to: para }, L = [];
  if (C.GRAVADAS.includes(C.NUM[m.id])) L.push({ ...base, type: 'audio', audio: { link: site + '/' + C.arquivo(m.id) } });
  if (m.id === 'link') {
    const r = resp?.[m.av];
    L.push({ ...base, type: 'interactive', interactive: { type: 'cta_url', body: { text: m.t }, footer: { text: RODAPE }, action: { name: 'cta_url', parameters: { display_text: 'Abrir no sistema', url: `${site}/#zap-${m.av}${r ? '-' + r : ''}` } } } });
  } else if (m.ops.length) {
    L.push({ ...base, type: 'interactive', interactive: { type: 'button', ...(m.img ? { header: { type: 'image', image: { link: `${site}/img/${m.img}.jpg` } } } : {}), body: { text: m.t }, footer: { text: RODAPE },
      action: { buttons: m.ops.map(([id, t], i) => ({ type: 'reply', reply: { id: `z:${m.av}:${id}`, title: `${i + 1}. ${t}` } })) } } });
  } else L.push({ ...base, type: 'text', text: { body: m.t } });
  return L;
};

// Decide a resposta. Devolve as mensagens e o que guardar (undefined = nada muda, null = apagar).
export const decide = (msg, st) => {
  const t = (n, av = 'corrego', x = {}) => C.tela(n, av, { real: true, ...x });
  if (msg.type === 'reaction' || msg.type === 'system') return { msgs: [] };
  let av, acao;
  const id = msg.interactive?.button_reply?.id?.match(/^z:(corrego|divisa|documento):([a-z0-9]+)$/);
  if (id) [, av, acao] = id;
  else if (msg.type === 'text') {
    const w = limpa(msg.text?.body || '');
    if (/^(apagar|apaga|parar|sair)$/.test(w)) return { msgs: [t('apagado')], guarda: null };
    const ops = st?.ult ? st.ult.ops : [['comecar', 'pode começar'], ['recusar', 'não quero'], ['saber', 'saber mais']];
    const i = ops.findIndex(([, r], i) => w === String(i + 1) || w === limpa(C.CONTA[i]) || w === limpa(r));
    if (i >= 0) { av = st?.ult?.av || 'corrego'; acao = ops[i][0]; }
  }
  if (acao === 'recusar') return { msgs: [t('recusar')], guarda: st ? null : undefined };
  if (acao === 'saber') return { msgs: [t('saber')] };
  if (!st) { // Antes do "Pode começar", nada é guardado.
    if (acao !== 'comecar') return { msgs: [t('teste')] };
    st = { av: 'corrego', resp: {}, feitos: {} }; av = 'corrego';
  }
  st = structuredClone(st);
  if (!acao) return { msgs: [t('naoentendi'), ...(st.ult ? [st.ult] : [])], guarda: st };
  st.av = av;
  const R = C.passo(st, acao, { real: true });
  if (R.msgs.some(m => !m)) return { msgs: [t('naoentendi'), ...(st.ult ? [st.ult] : [])] };
  const u = R.msgs.at(-1); if (u.ops.length) st.ult = u;
  return { msgs: R.msgs, guarda: st };
};

export const recebe = async ({ req, env, store, envia = fetch, agora = Date.now() }) => {
  const u = new URL(req.url);
  if (req.method === 'GET') { // Conferência da Meta ao ligar o endereço.
    const ok = env.WA_VERIFY_TOKEN && u.searchParams.get('hub.mode') === 'subscribe' && u.searchParams.get('hub.verify_token') === env.WA_VERIFY_TOKEN;
    return new Response(ok ? u.searchParams.get('hub.challenge') || '' : 'não autorizado', { status: ok ? 200 : 403, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  if (req.method !== 'POST') return new Response('', { status: 405 });
  const corpo = await req.text();
  if (!assinaturaOk(corpo, req.headers.get('x-hub-signature-256'), env.WA_APP_SECRET)) return new Response('', { status: 401 });
  if (!env.WA_TOKEN || !env.WA_PHONE_ID) { console.error('Faltam as chaves do WhatsApp'); return new Response('', { status: 200 }); }
  let dados; try { dados = JSON.parse(corpo); } catch { return new Response('', { status: 400 }); }
  const site = (env.SITE || u.origin).replace(/\/$/, '');
  for (const e of dados.entry || []) for (const c of e.changes || []) {
    if (c.field !== 'messages' || c.value?.metadata?.phone_number_id !== env.WA_PHONE_ID) continue;
    for (const msg of c.value.messages || []) {
      const k = codigo(msg.from, env.WA_APP_SECRET), st = await store.get(k, { type: 'json' });
      if (st?.lidas?.includes(msg.id)) continue; // A Meta pode mandar a mesma mensagem duas vezes.
      const R = decide(msg, st);
      if (R.guarda === null) await store.delete(k);
      else if (R.guarda) await store.setJSON(k, { ...R.guarda, lidas: [...(st?.lidas || []), msg.id].slice(-10), em: agora }, { metadata: { em: agora } });
      for (const m of R.msgs) for (const b of corpos(m, msg.from, site, R.guarda?.resp || st?.resp)) {
        const r = await envia(`https://graph.facebook.com/${env.WA_VERSAO || 'v26.0'}/${env.WA_PHONE_ID}/messages`, { method: 'POST', headers: { authorization: `Bearer ${env.WA_TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(b) });
        if (!r.ok) { const j = await r.json().catch(() => ({})); console.error('WhatsApp recusou', r.status, j.error?.code, b.type); }
      }
    }
  }
  return new Response('', { status: 200 });
};

export const limpa_velhos = async (store, agora = Date.now()) => {
  const { blobs } = await store.list(); let n = 0;
  for (const { key } of blobs) { const m = await store.getMetadata(key); if (!m || agora - (m.metadata?.em || 0) > DIAS * 864e5) { await store.delete(key); n++; } }
  return n;
};
