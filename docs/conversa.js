/* Conversa da Carol no WhatsApp: textos fixos e revisados, sem IA.
   O mesmo arquivo serve à simulação (index.html) e à automação de teste (WhatsApp oficial).
   Limites do WhatsApp respeitados aqui: até 3 botões por mensagem, até 20 letras por botão, contando "1. ". */
(function (raiz) {
const AV = {
corrego: {n: 'Mata na beira do córrego', prazo: '15 de março', img: 'corrego',
 ini: 'Parece que falta mata na beira do córrego do seu sítio. Calma, não é multa. O prazo é 15 de março.',
 expl: 'O sistema comparou o cadastro com a imagem de satélite. Na foto, o risco azul é o córrego. Parece que falta mata na beira dele.',
 p: [['Vou perder terra?', 'O sítio continua sendo seu. O que pode mudar é o uso de uma faixa na beira do córrego. No sistema, eu mostro o tamanho antes da sua resposta.'],
     ['É multa?', 'Este aviso não é multa. O órgão ambiental quer saber se o cadastro está certo. O importante é responder até 15 de março.']],
 q: 'Antes de julho de 2008, já tinha roça ou pasto na beira do córrego?',
 r: {sim: ['Já tinha', 'já tinha roça ou pasto ali antes de 2008', 'ver o mapa e confirmar'], nao: ['Não tinha', 'não tinha roça nem pasto ali antes de 2008', 'ver o mapa e confirmar'], naosei: ['Não lembro']}},
divisa: {n: 'Divisa com o vizinho', prazo: '30 de abril', img: 'divisa',
 ini: 'No cadastro, um pedaço do seu sítio ficou em cima do sítio do vizinho. Pode ser só um erro no desenho. O prazo é 30 de abril.',
 expl: 'Cada sítio tem um desenho no cadastro. Na foto, a parte laranja é onde o seu desenho e o do vizinho se encontram.',
 p: [['Perdi terra?', 'Este aviso não diz isso. Ele fala só do desenho no cadastro, que não decide quem é o dono da terra.'],
     ['E o vizinho?', 'Se der, conversem sobre onde passa a cerca, porque os dois desenhos precisam combinar. Se não tiver acordo, um técnico pode ajudar.']],
 q: 'Na foto, a linha branca é a sua divisa no cadastro. Ela está no lugar certo?', qimg: 'divisa',
 r: {sim: ['Está certa', 'a linha branca está certa', 'tirar uma foto da cerca'], nao: ['Está errada', 'a linha branca está errada', 'mostrar no mapa onde fica a cerca'], naosei: ['Não sei']}},
documento: {n: 'Documento do sítio', prazo: '10 de maio',
 ini: 'Falta no cadastro um papel que mostre a sua ligação com o sítio. O prazo é 10 de maio.',
 expl: 'O papel mostra quem é dono ou quem cuida do sítio. Pode ser a escritura, a matrícula ou um contrato.',
 p: [['Não tenho papel', 'Não tem problema. Um técnico ou o sindicato pode dizer qual papel serve no seu caso.'],
     ['Mando foto aqui?', 'Não mande foto de documento pelo WhatsApp. No sistema, eu mostro o lugar certo para colocar a foto.']],
 q: 'Tem escritura, matrícula ou contrato do sítio?',
 r: {sim: ['Tenho', 'já tem o papel do sítio', 'tirar a foto do papel'], nao: ['Não tenho'], naosei: ['Não sei']}}};
const ORDEM = Object.keys(AV), CONTA = ['Um', 'Dois', 'Três'];
const ROT = {aqui: 'Continuar aqui', sis: 'Abrir no sistema', seguro: 'É de verdade?', faz: 'O que eu faço?', depois: 'Respondo depois', ajuda: 'Quero ajuda',
 pode: 'Pode mostrar', agoranao: 'Agora não', como: 'Ver como está', outro: 'Outro aviso', ja: 'Já respondi', comecar: 'Pode começar', recusar: 'Não quero', saber: 'Saber mais'};
// Uma mensagem. "id" é o nome da gravação; "tempo" existe só na simulação e mostra o que chegaria dias depois.
const tela = (no, av, x = {}) => {
 const a = AV[av], real = x.real, m = (id, t, ops = [], mais = {}) => ({id, av, t, ops: ops.map(o => Array.isArray(o) ? o : [o, ROT[o]]), ...mais});
 switch (no) {
 case 'oi': return m('oi', 'Oi! Aqui é a Carol, do CAR. Chegou um aviso do seu sítio. Eu nunca peço senha nem pagamento.');
 case 'ini': return m(av + '-ini', a.ini + ' Quer continuar aqui ou no sistema?', ['aqui', 'sis', 'seguro']);
 case 'seguro': return real ? m('seguro-teste', 'Faz bem em conferir. Isto é um teste, com um sítio de exemplo. Não é mensagem do governo. Eu nunca peço senha, código nem pagamento.', ['aqui', 'sis', 'ajuda'])
  : m('seguro', 'Faz bem em conferir. O mesmo aviso está no aplicativo Meu Imóvel Rural. Eu nunca peço senha, código nem pagamento. Na dúvida, não toque em link: abra o aplicativo.', ['aqui', 'sis', 'ajuda']);
 case 'aqui': return m(av + '-expl', a.expl + ' Quer perguntar ou já resolver?', [['p0', a.p[0][0]], ['p1', a.p[1][0]], 'faz'], {img: a.img});
 case 'p0': case 'p1': {const i = +no[1]; return m(`${av}-${no}`, a.p[i][1], [['p' + (1 - i), a.p[1 - i][0]], 'faz', 'ajuda'])}
 case 'faz': return m(av + '-pergunta', 'É só uma pergunta aqui. O resto fica no sistema. ' + a.q, ['sim', 'nao', 'naosei'].map(k => [k, a.r[k][0]]), {img: a.qimg});
 case 'anotei': return m(`${av}-anotei-${x.r}`, `Anotei: ${a.r[x.r][1]}. Nada foi enviado ainda. Agora falta ${a.r[x.r][2]}, no sistema. Eu continuo de onde paramos.`, ['sis', 'depois', 'ajuda']);
 case 'depois': return real ? m('depois-teste', 'Sem problema. Neste teste, não chega lembrete. Para voltar, é só me escrever.', ['sis', 'como', 'outro'])
  : m(av + '-depois', `Sem problema. O prazo é ${a.prazo}. Eu mando um lembrete aqui uma semana antes.`, ['sis', 'como', 'outro'], {tempo: 'lembrete'});
 case 'lembrete': return m(av + '-lembrete', `Falta uma semana para responder o aviso: ${a.n.charAt(0).toLowerCase() + a.n.slice(1)}. O prazo é ${a.prazo}.`, ['sis', 'ajuda', 'como']);
 case 'ajuda': return real ? m('ajuda-teste', 'Um técnico ou o sindicato pode ajudar. Neste teste, ninguém é chamado de verdade. Na versão final, eu poderia mostrar este aviso para eles?', ['pode', 'agoranao'])
  : m('ajuda', 'Um técnico ou o sindicato pode ajudar. Posso mostrar este aviso para eles?', ['pode', 'agoranao']);
 case 'pode': return real ? m('pediu-teste', 'Combinado. Na versão final, o pedido iria para um técnico. Neste teste, nada foi enviado.', ['como', 'outro'])
  : m('pediu', 'Pronto, o pedido de ajuda foi feito. Eu aviso aqui quando alguém puder atender.', ['como', 'outro'], {tempo: 'tecnico'});
 case 'agoranao': return m('calma', 'Tudo bem. O que quer fazer agora?', ['faz', 'sis', 'como']);
 case 'soeste': return m('soeste', 'Os outros avisos já foram vistos. Só falta este.', ['faz', 'sis', 'ajuda']);
 case 'como': {const f = x.fase || 'responder', fim = f === 'respondido' || f === 'resolvido';
  return m('como-' + f, {responder: 'Este aviso está no passo dois de quatro. Falta a sua resposta.', ajuda: 'Este aviso está no passo dois de quatro. Está esperando ajuda.', guardado: 'A sua resposta está guardada no celular. Ela vai quando a internet voltar.',
   respondido: 'Este aviso está no passo três de quatro. Agora o órgão ambiental confere.', resolvido: 'Este aviso está no passo quatro de quatro. Está resolvido.'}[f], fim || f === 'guardado' ? ['outro'] : f === 'ajuda' ? ['sis', 'outro'] : ['sis', 'ajuda', 'outro'], {fase: f, tempo: real ? '' : f === 'respondido' ? 'resolvido' : f === 'ajuda' ? 'tecnico' : ''})}
 case 'recebi': return real ? m('recebi-teste', 'Que bom! Na versão final, o órgão ambiental recebe a resposta e confere. Neste teste, nada foi enviado.', ['como', 'outro'])
  : m('recebi', 'Recebi a sua resposta. Agora o órgão ambiental confere. Eu aviso aqui quando tiver novidade.', ['como', 'outro'], {tempo: 'resolvido'});
 case 'resolvido': return m('resolvido', 'Tenho novidade. O órgão ambiental conferiu, e está tudo certo. Este aviso está resolvido.', ['outro', 'como']);
 case 'tecnico': return m('tecnico', 'Tenho novidade. Um técnico viu o seu aviso e vai entrar em contato.', ['como', 'outro']);
 case 'nada': return m('nada', 'Muito bem! Não tem mais aviso para responder. Se chegar outro, eu aviso aqui.', ['como']);
 // Só na automação de teste
 case 'teste': return m('teste', 'Oi! Eu sou a Carol. Isto é um teste, com um sítio de exemplo. Não é mensagem do governo. Eu guardo só os botões tocados, sem o nome, por 30 dias. Posso começar?', ['comecar', 'recusar', 'saber']);
 case 'saber': return m('saber', 'Quem faz o teste é a Daiane, para o projeto InovaCAR. A conversa passa pelo WhatsApp, que é da Meta. Para apagar o que ficou guardado, escreva: apagar.', ['comecar', 'recusar']);
 case 'recusar': return m('recusou', 'Tudo bem, não guardei nada. Se mudar de ideia, é só me escrever.');
 case 'apagado': return m('apagado', 'Pronto, apaguei o que estava guardado. Se quiser voltar, é só me escrever.');
 case 'link': return m('link', 'Este link abre o sistema de teste, no mesmo ponto. Ele não pede CPF nem senha.');
 case 'volte': return m('volte', 'Quando terminar lá, volte aqui e toque no número um.', ['ja', 'ajuda']);
 case 'naoentendi': return m('naoentendi', 'Eu ainda não entendo mensagem escrita nem áudio. Toque em um dos botões, por favor.');
 }};
const fase = f => !f ? 'responder' : f.startsWith('guardado') ? 'guardado' : f;
/* Um passo da conversa. st = {av, resp:{}, feitos:{}}; "acao" é o botão tocado.
   Devolve as mensagens e, quando for o caso, sai:'sis' para abrir o sistema no mesmo ponto. */
const passo = (st, acao, op = {}) => {
 const real = !!op.real, av = st.av, x = {real, fase: fase(st.feitos[av])}, um = (no, y = {}) => ({msgs: [tela(no, st.av, {...x, ...y})]});
 if (acao === 'sis') return {msgs: real ? [tela('link', av, x), tela('volte', av, x)] : [], sai: 'sis'};
 if (acao === 'sim' || acao === 'nao' || acao === 'naosei') {if (!AV[av].r[acao][1]) return um('ajuda'); st.resp[av] = acao; return um('anotei', {r: acao})}
 if (acao === 'pode') {st.feitos[av] = 'ajuda'; return um('pode')}
 if (acao === 'ja') {st.feitos[av] = 'respondido'; return um('recebi')}
 if (acao === 'resolvido') {st.feitos[av] = 'resolvido'; return um('resolvido')}
 if (acao === 'comecar') return um('ini');
 if (acao === 'outro') {const i = ORDEM.indexOf(av), fila = [...ORDEM.slice(i + 1), ...ORDEM.slice(0, i)].filter(k => !st.feitos[k]);
  if (fila.length) {st.av = fila[0]; return um('ini')} return um(st.feitos[av] ? 'nada' : 'soeste')}
 return um(acao)};
// Fala completa de uma mensagem: o texto e depois os botões, na ordem.
const fala = m => m.t + m.ops.map((o, i) => ` ${CONTA[i]}, ${o[1].charAt(0).toLowerCase() + o[1].slice(1)}${/[?]$/.test(o[1]) ? '' : '.'}`).join('');
// Todas as mensagens possíveis, para o roteiro de gravação e para os testes.
const todas = () => {const L = [], v = new Set(), por = m => {if (m && !v.has(m.id)) {v.add(m.id); L.push(m)}};
 por(tela('oi', 'corrego'));
 ORDEM.forEach(av => {['ini', 'aqui', 'p0', 'p1', 'faz'].forEach(n => por(tela(n, av))); ['sim', 'nao'].forEach(r => AV[av].r[r][1] && por(tela('anotei', av, {r}))); ['depois', 'lembrete'].forEach(n => por(tela(n, av)))});
 ['seguro', 'ajuda', 'pode', 'agoranao', 'soeste'].forEach(n => por(tela(n, 'corrego')));
 ['responder', 'ajuda', 'guardado', 'respondido', 'resolvido'].forEach(f => por(tela('como', 'corrego', {fase: f})));
 ['recebi', 'resolvido', 'tecnico', 'nada'].forEach(n => por(tela(n, 'corrego')));
 const normais = L.length;
 ['teste', 'saber', 'recusar', 'apagado', 'link', 'volte', 'naoentendi', 'seguro', 'depois', 'ajuda', 'pode', 'recebi'].forEach(n => por(tela(n, 'corrego', {real: true})));
 return {L, normais}};
// Número da gravação de cada mensagem (arquivo voz/001.mp3) e quais já foram gravadas.
const NUM = {}; todas().L.forEach((m, i) => NUM[m.id] = i + 1);
const GRAVADAS = [];
const arquivo = id => 'voz/' + String(NUM[id]).padStart(3, '0') + '.mp3';
raiz.CONVERSA = {NUM, GRAVADAS, arquivo, AV, ORDEM, CONTA, tela, passo, fala, todas, fase};
})(globalThis);
