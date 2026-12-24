'use strict';
/* Personagens selecionáveis e ranking entre eles.
   Para incluir outro: acrescente um item com id próprio e desenhe a aparência
   dele com Boneco.criar(), como em js/eddy.js e js/leko.js. O recorde é guardado por id
   (inclua o id também em api/ranking.js). */

const PERSONAGENS = [
  { id: 'eddy', nome: 'Eddy', lugar: 'Praia do Ariramba', boneco: Eddy },
  { id: 'leko', nome: 'Leko', lugar: 'Praia do Ariramba', boneco: Leko },
  { id: 'jana', nome: 'Jana', lugar: 'Praia do Ariramba', boneco: Jana },
  { id: 'gabi', nome: 'Gabi', lugar: 'Praia do Ariramba', boneco: Gabi },
  { id: 'cesar', nome: 'César', lugar: 'Praia do Ariramba', boneco: Cesar },
  { id: 'felipe', nome: 'Felipe', lugar: 'Praia do Ariramba', boneco: Felipe },
  { id: 'caio', nome: 'Caio', lugar: 'Praia do Ariramba', boneco: Caio },
  { id: 'joel', nome: 'Joel', lugar: 'Praia do Ariramba', boneco: Joel }
];
const VAGAS = 8, COLUNAS = 4;      // casas na grade; as que sobram aparecem como "Em breve"

/* Um recorde por personagem. Hospedado, o recorde vale para todos os jogadores (api/ranking.js);
   aberto direto do arquivo ou sem conexão, vale o que está guardado neste aparelho. */
const Ranking = (() => {
  const MEU = 'eddy-ariramba.ranking', GERAL = 'eddy-ariramba.geral';
  const NA_REDE = /^https?:$/.test(location.protocol), ENDERECO = 'api/ranking';
  const memoria = {};                 // usada se o navegador não deixar gravar
  let estado = 'local';               // local | online | offline
  let ocupado = false, denovo = false, aviso = () => {};

  const valido = m => Number.isSafeInteger(m) && m > 0 ? m : 0;
  // Relê sempre: outra aba pode ter gravado. A versão antiga guardava uma lista por personagem: vale o maior.
  function ler(chave) {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(chave)); } catch (e) { /* sem armazenamento ou dado corrompido */ }
    const o = {};
    for (const { id } of PERSONAGENS) o[id] = Math.max(valido((memoria[chave] || {})[id]), ...[].concat(s && s[id]).map(valido));
    return o;
  }
  function gravar(chave, dados) {
    try { localStorage.setItem(chave, JSON.stringify(dados)); delete memoria[chave]; } catch (e) { memoria[chave] = dados; }
  }

  const de = id => Math.max(ler(MEU)[id] || 0, NA_REDE ? ler(GERAL)[id] || 0 : 0);

  /* Personagens do que foi mais longe ao que foi menos: { id, nome, metros, pos }.
     Empatados dividem a posição; quem ainda não correu fica com pos 0. */
  function tabela() {
    const l = PERSONAGENS.map(p => ({ id: p.id, nome: p.nome, metros: de(p.id) })).sort((a, b) => b.metros - a.metros);
    for (const p of l) p.pos = p.metros ? 1 + l.filter(q => q.metros > p.metros).length : 0;
    return l;
  }

  /* Guarda a distância se for recorde do personagem e diz se foi. */
  function registrar(id, metros) {
    const recorde = valido(metros) > de(id), meu = ler(MEU);
    if (recorde) { meu[id] = metros; gravar(MEU, meu); }
    sincronizar();
    return recorde;
  }

  async function pedir(corpo) {
    const corte = new AbortController(), prazo = setTimeout(() => corte.abort(), 8000);
    try {
      const r = await fetch(ENDERECO, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), signal: corte.signal }
        : { cache: 'no-store', signal: corte.signal });
      if (!r.ok) throw new Error(r.status);
      const dados = await r.json();
      gravar(GERAL, dados);
      return dados;
    } finally { clearTimeout(prazo); }
  }

  /* Busca o ranking geral e envia o que este aparelho tiver de melhor, inclusive recordes feitos sem conexão. */
  async function sincronizar() {
    if (!NA_REDE) return;
    if (ocupado) { denovo = true; return; }
    ocupado = true;
    try {
      let geral = await pedir();
      const meu = ler(MEU);
      for (const id in meu) if (meu[id] > valido(geral[id])) geral = await pedir({ id, metros: meu[id] });
      estado = 'online';
    } catch (e) { estado = 'offline'; }
    ocupado = false;
    aviso();
    if (denovo) { denovo = false; sincronizar(); }
  }
  addEventListener('online', sincronizar);

  return { de, tabela, registrar, sincronizar, get estado() { return estado; }, set aoMudar(f) { aviso = f; } };
})();
