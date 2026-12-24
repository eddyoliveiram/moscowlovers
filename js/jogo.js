'use strict';
/* Laço principal, estados da partida, entrada e interface. */

const Jogo = (() => {
  const $ = id => document.getElementById(id);
  const el = { jogo: $('jogo'), tela: $('tela'), placar: $('placar'), dica: $('dica'), fim: $('fim'), fimTexto: $('fim-texto'),
    contagem: $('contagem'), girar: $('girar'), painel: $('painel'), btnSom: $('btn-som'), fechar: $('fechar'), mudo: $('mudo'),
    selecao: $('selecao'), grade: $('grade'), lutador: $('lutador'), nome: $('sel-nome'), lugar: $('sel-lugar'), confirmar: $('confirmar'),
    recordes: $('recordes'), fimRanking: $('fim-ranking'), fimSelo: $('fim-selo'), trocar: $('trocar'),
    recNota: $('rec-nota') };
  const c = el.tela.getContext('2d', { alpha: false });
  const numero = new Intl.NumberFormat('pt-BR');

  // Tela lógica
  const v = { W: 1280, H: 720, G: 568, ex: 256, k: 1 };

  // Partida
  const j = {
    estado: 'selecao',      // selecao | escolhido | espera | entrada | correndo | fim
    pista: null, dist: 0, y: 0, noAr: false, tSalto: 0, y0: 0,
    tEstado: 0, distFase: 0, ultimoPasso: 0, metros: 0, fim: null, tPouso: 9, relogio: 0, cortina: 0, tremor: 0,
    fator: 1, ritmo: 1, efeito: null, tEfeito: 0,      // velocidade, câmera lenta e item em ação: 'coco' ou 'acai'
    mortal: false, tMortal: 9      // segundo salto já usado neste voo e tempo desde que começou
  };
  let atual = 0, boneco = PERSONAGENS[0].boneco;    // casa sob o cursor e personagem em jogo
  let clima = Clima.em(0), ultimoTrovao = -1;
  let particulas = [], festa = [], guaras = null;
  let poseAtual = null, transicao = null;

  // Pausas
  const pausa = { painel: false, retrato: false, oculta: false, toque: false, contagem: 0 };
  const pausado = () => pausa.painel || pausa.retrato || pausa.oculta || pausa.toque || pausa.contagem > 0;
  const emPartida = () => j.estado === 'entrada' || j.estado === 'correndo';

  /* ---------- Seleção de personagem ---------- */
  // Um recorde por personagem, do que foi mais longe ao que foi menos.
  // Com id (fim da corrida), mostra só os três primeiros e quem acabou de correr.
  function escreverRanking(lista, id, novo) {
    lista.replaceChildren(...Ranking.tabela().filter((p, i) => !id || p.id === id || (i < 3 && p.pos)).map(p => {
      const li = document.createElement('li'), pos = document.createElement('b'), nome = document.createElement('strong'), m = document.createElement('span');
      pos.textContent = p.pos ? `${p.pos}º` : '–'; nome.textContent = p.nome; m.textContent = p.metros ? `${numero.format(p.metros)} m` : '—';
      li.classList.toggle('primeiro', p.pos === 1); li.classList.toggle('novo', !!novo && p.id === id);
      li.append(pos, ' ', nome, ' ', m); return li;
    }));
  }

  function atualizarRanking() {
    if (!el.selecao.hidden) {
      escreverRanking(el.recordes);
      el.recNota.textContent = { local: 'Neste aparelho', online: 'Entre todos os jogadores', offline: 'Sem conexão com o ranking geral' }[Ranking.estado];
      const lideres = Ranking.tabela().filter(p => p.pos === 1).map(p => p.id);    // retrato dourado para quem foi mais longe
      [...el.grade.children].forEach((b, i) => b.classList.toggle('lider', !!PERSONAGENS[i] && lideres.includes(PERSONAGENS[i].id)));
    }
    if (j.estado === 'fim') {
      const id = PERSONAGENS[atual].id;
      if (j.metros < Ranking.de(id)) j.fim.novo = j.fim.recorde = false;     // alguém já tinha ido mais longe em outro aparelho
      el.fimSelo.hidden = !j.fim.novo; el.fimSelo.textContent = j.fim.geral ? 'Novo recorde geral!' : 'Novo recorde!';
      escreverRanking(el.fimRanking, id, j.fim.novo);
    }
  }
  Ranking.aoMudar = atualizarRanking;

  function montarSelecao() {
    el.grade.style.setProperty('--colunas', COLUNAS);
    for (let i = 0; i < VAGAS; i++) {
      const p = PERSONAGENS[i], b = document.createElement('button');
      b.type = 'button'; b.className = p ? 'casa' : 'casa vaga';
      b.setAttribute('aria-label', p ? p.nome : 'Em breve');
      if (p) {
        const t = document.createElement('canvas'); t.width = t.height = 224;
        const pintar = () => p.boneco.retrato(t.getContext('2d', { willReadFrequently: true }), 224);
        t.addEventListener('contextrestored', pintar); pintar(); b.append(t);
      } else b.append('?');
      // No toque e no mouse, o primeiro clique aponta e o segundo confirma.
      b.addEventListener('click', () => { Som.ativar(); if (i === atual) confirmar(); else apontar(i, true); });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) apontar(i, true); });
      el.grade.append(b);
    }
    el.confirmar.addEventListener('click', () => { Som.ativar(); confirmar(); });
    el.trocar.addEventListener('click', () => { Som.ativar(); abrirSelecao(); });
  }

  function apontar(i, som) {
    if (j.estado !== 'selecao') return;
    if (som && i !== atual) Som.tocar('cursor');
    atual = i;
    const p = PERSONAGENS[i];
    [...el.grade.children].forEach((b, k) => { b.classList.toggle('atual', k === i); b.setAttribute('aria-pressed', k === i); });
    el.nome.textContent = p ? p.nome : '???'; el.lugar.textContent = p ? p.lugar : 'Em breve';
    el.selecao.classList.toggle('vazio', !p); el.confirmar.disabled = !p;
  }

  function abrirSelecao() {
    if (j.estado !== 'fim' && j.estado !== 'selecao') return;
    Object.assign(j, { estado: 'selecao', dist: 0, y: 0, noAr: false, tEstado: 0, fim: null, cortina: 0, tremor: 0 });
    particulas = []; festa = []; guaras = null; transicao = null; poseAtual = null;
    Clima.sortear(); novaPista(); Som.clima(false);
    el.fim.hidden = el.trocar.hidden = el.placar.hidden = el.dica.hidden = true;
    el.selecao.className = ''; el.selecao.hidden = false;
    atualizarRanking(); Ranking.sincronizar();
    apontar(atual);
  }

  function confirmar() {
    if (j.estado !== 'selecao' || pausado()) return;
    const p = PERSONAGENS[atual];
    if (!p) {
      Som.tocar('negado');
      const b = el.grade.children[atual]; b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega');
      return;
    }
    boneco = p.boneco; j.estado = 'escolhido'; j.tEstado = 0;
    el.selecao.classList.add('escolhido'); Som.tocar('escolha');
  }

  // A pista aparece vazia; o próximo comando faz o personagem entrar.
  function irParaPista() {
    j.estado = 'espera'; j.tEstado = 0; j.cortina = 1;
    if (el.selecao.contains(document.activeElement)) document.activeElement.blur();
    el.selecao.hidden = true;
    el.dica.textContent = toque() ? 'Toque para começar · toque de novo no ar: mortal!' : 'Clique ou Espaço para começar · de novo no ar: mortal!'; el.dica.hidden = false;
  }

  function desenharLutador() {
    const t = el.lutador, w = t.clientWidth, h = t.clientHeight, p = PERSONAGENS[atual];
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (t.width !== pw || t.height !== ph) { t.width = pw; t.height = ph; }
    const x = t.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, pw, ph);
    if (!p) return;
    const venceu = j.estado === 'escolhido', k = Math.min(ph / 192, pw / 132);
    x.translate(pw * 0.5, ph - 12 * k); x.scale(k, k);
    x.fillStyle = 'rgba(30,10,20,.4)'; x.beginPath(); x.ellipse(0, 1, 46, 6.5, 0, 0, 7); x.fill();
    p.boneco.desenhar(x, 0, 0, venceu ? p.boneco.poseVitoria(j.tEstado) : p.boneco.poseGuarda(j.relogio),
      { rosto: venceu ? 'feliz' : 'normal', t: j.relogio, piscar: !venceu && (j.relogio + 1) % 3.4 < 0.11, balanco: 0.02 * Math.sin(j.relogio * 5.2) });
  }

  /* ---------- Partida ---------- */
  function novaPista() {
    const semente = (Math.random() * 4294967296) >>> 0;
    // o primeiro perigo nasce sempre fora da tela
    j.pista = new Pista(semente, Math.max(CFG.LARGADA, v.W - v.ex + 120));
    j.pista.garantir(3000);
  }

  function comecar(reinicio) {
    if (reinicio) Clima.sortear();      // a primeira corrida mantém a paisagem vista na seleção
    novaPista();
    Object.assign(j, { estado: 'entrada', dist: 0, y: 0, noAr: true, tSalto: 0, y0: 0, tEstado: 0, distFase: 0, ultimoPasso: 0,
      metros: 0, fim: null, tPouso: 9, cortina: reinicio ? 1 : 0, tremor: 0, mortal: false, tMortal: 9, fator: 1, ritmo: 1, efeito: null, tEfeito: 0 });
    particulas = []; festa = []; guaras = null; transicao = null; poseAtual = null;
    el.dica.hidden = true; el.fim.hidden = true; el.trocar.hidden = true; el.placar.hidden = false;
    escreverPlacar(); el.placar.className = '';
    Som.clima(false); Som.tocar('pulo');
  }

  /* ---------- Itens ---------- */
  // Conta o tempo do item e leva velocidade e ritmo ao valor certo aos poucos. Devolve o dt da simulação.
  function aplicarEfeito(dt) {
    if (j.efeito && (j.tEfeito -= dt) <= 0) { Som.tocar('acabou'); j.efeito = null; }
    const chega = (v, alvo, passo) => v < alvo ? Math.min(alvo, v + passo) : Math.max(alvo, v - passo);
    j.fator = chega(j.fator, j.efeito === 'coco' ? CFG.COCO_VEL : 1, 0.9 * dt);
    j.ritmo = chega(j.ritmo, j.efeito === 'acai' ? CFG.ACAI_RITMO : 1, 0.8 * dt);
    return dt * j.ritmo;
  }
  function pegar(item) {
    item.pego = true; j.efeito = item.tipo; j.tEfeito = item.tipo === 'coco' ? CFG.COCO_TEMPO : CFG.ACAI_TEMPO;
    const cores = item.tipo === 'coco' ? ['#f4fff0', '#8fdc5a', '#c9f4ff'] : ['#6b2a80', '#a95cc2', '#ffd36b'];
    for (let i = 0; i < 22; i++) { const a = Math.random() * 6.3, s = 60 + Math.random() * 190;
      particulas.push({ x: item.x, y: item.y, vx: Math.cos(a) * s + 170, vy: Math.sin(a) * s + 60, r: 2.4 + Math.random() * 3.4, t: 0, vida: 0.4 + Math.random() * 0.35, cor: cores[i % 3], g: 420, cresce: -3 }); }
    Som.tocar(item.tipo);
  }
  // Com a energia do coco, o primeiro obstáculo se desfaz e a energia acaba ali.
  function quebrar(p) {
    p.morto = j.relogio; j.efeito = null; j.tremor = 0.5; Som.tocar('quebra');
    const cores = p.tipo === 'pedra' ? ['#8f8a86', '#5f5a58', '#c4bdb6'] : p.tipo === 'inseto' ? ['#a6e04a', '#5fa52c', '#e8ff9a'] : ['#c98145', '#8f4f28', '#f0c080'];
    for (let i = 0; i < 34; i++) particulas.push({ x: p.x + (Math.random() - 0.5) * p.w, y: p.nivel + Math.random() * p.h, vx: 120 + Math.random() * 420, vy: 60 + Math.random() * 330, r: 3 + Math.random() * 6, t: 0, vida: 0.5 + Math.random() * 0.4, cor: cores[i % 3], g: 900, cresce: -4 });
  }

  // Aura e riscos em volta do personagem; piscam no último segundo.
  function desenharEfeito(x, y, t) {
    if (!j.efeito || j.estado !== 'correndo') return;
    const coco = j.efeito === 'coco', fim = j.tEfeito < 1 ? 0.35 + 0.65 * Math.abs(Math.cos(j.tEfeito * 12)) : 1, cy = y - 72;
    const g = c.createRadialGradient(x, cy, 20, x, cy, 104), cor = coco ? '190,255,150' : '190,110,230';
    g.addColorStop(0, `rgba(${cor},${0.62 * fim})`); g.addColorStop(0.55, `rgba(${cor},${0.3 * fim})`); g.addColorStop(1, `rgba(${cor},0)`);
    c.fillStyle = g; c.fillRect(x - 104, cy - 104, 208, 208);
    c.lineCap = 'round';
    if (coco) for (let i = 0; i < 7; i++) { // vento passando
      const u = (t * 2.6 + i * 0.377) % 1, yy = y - 18 - i * 19, l = 34 + 22 * (i % 3);
      c.strokeStyle = `rgba(255,255,255,${0.8 * Math.sin(u * Math.PI) * fim})`; c.lineWidth = 3.4 - (i % 2); c.beginPath(); c.moveTo(x - 24 - u * 110, yy); c.lineTo(x - 24 - u * 110 - l, yy); c.stroke();
    } else for (let i = 0; i < 6; i++) { // bolhas preguiçosas
      const u = (t * 0.45 + i / 6) % 1; c.strokeStyle = `rgba(240,205,255,${0.85 * Math.sin(u * Math.PI) * fim})`; c.lineWidth = 2.2; c.beginPath(); c.arc(x + 58 * Math.sin(i * 2.4 + u * 2), y - 10 - u * 150, 4 + (i % 3) * 2.4, 0, 7); c.stroke();
    }
  }

  // Impulso no ar: um trecho da mesma parábola do salto, então a gravidade não muda.
  function impulso(altura) { j.tSalto = CFG.SALTO_TEMPO / 2 * (1 - Math.sqrt(altura / CFG.SALTO_ALTURA)); j.y0 = j.y - arcoSalto(j.tSalto); }

  // Segundo salto, uma vez por voo: mortal carpado.
  function mortal() {
    if (j.mortal) return;
    j.mortal = true; j.tMortal = 0; impulso(CFG.MORTAL_ALTURA); mudarPose(0.05);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2;
      particulas.push({ x: j.dist + Math.cos(a) * 16, y: j.y + 8 + Math.sin(a) * 5, vx: Math.cos(a) * 130 + 60, vy: Math.sin(a) * 42 - 40, r: 3.4, t: 0, vida: 0.34, cor: i % 3 ? '#fffdf2' : '#ffe08a', g: 40, cresce: 5 }); }
    Som.tocar('mortal');
  }
  function pular() {
    if (j.noAr) return mortal();
    j.noAr = true; j.mortal = false; j.tSalto = 0; j.y0 = j.pista.altura(j.dist); j.y = j.y0;
    mudarPose(0.1); poeira(j.dist - 10, j.y, 7, 1);
    Som.tocar('pulo');
  }

  function aterrissar() {
    j.noAr = false; j.tPouso = 0; j.distFase = j.dist; j.ultimoPasso = 0; j.y = j.pista.altura(j.dist);
    mudarPose(0.07); poeira(j.dist, j.y, 11, 1.3);
    Som.tocar('pouso');
  }

  // Caiu em cima do inseto: ele estoura achatado no chão e Eddy quica de leve, sem perder velocidade.
  const QUIQUE = 36;
  const girando = () => j.mortal && j.tMortal < CFG.MORTAL_GIRO;
  function esmagar(p) {
    p.morto = j.relogio; Som.tocar('esmaga');
    // o quique é o topo da mesma parábola do salto: mesma gravidade, só que mais baixo
    impulso(QUIQUE); if (!girando()) j.mortal = false;       // pisar no inseto devolve o mortal
    mudarPose(0.08);
    const cores = p.variante % 2 ? ['#e4572e', '#ffb04a', '#7d1f14'] : ['#a6e04a', '#5fa52c', '#e8ff9a'];
    for (let i = 0; i < 20; i++) { const a = Math.PI * Math.random(), s = 70 + Math.random() * 190;
      particulas.push({ x: p.x + (Math.random() - 0.5) * 30, y: p.nivel + 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2 + Math.random() * 3.6, t: 0, vida: 0.35 + Math.random() * 0.35, cor: cores[i % 3], g: 720, cresce: -2 }); }
  }
  function terminar(tipo, perigo) {
    const p = j.pista, x = j.dist;
    j.estado = 'fim'; j.tEstado = 0;
    if (tipo === 'batida') {
      const frente = x > perigo.x + 8;                 // caiu sobre a parte de trás: rola para a frente
      const alvo = frente ? perigo.x1 + 56 : Math.min(x - 34, perigo.x0 - 62);
      j.fim = { tipo, x0: x, x1: alvo, y0: j.y, y1: p.altura(alvo), frente, caiu: false };
      j.tremor = 1; faiscas(frente ? x : perigo.x0, j.y + 48);
      Som.tocar('impacto');
    } else {
      const vy = j.noAr ? 4 * CFG.SALTO_ALTURA / CFG.SALTO_TEMPO * (1 - 2 * j.tSalto / CFG.SALTO_TEMPO) : 0;
      const alvo = limitar(x + 60, perigo.x0 + 40, perigo.x1 - 42);
      j.fim = { tipo, x0: x, x1: alvo, y0: j.y, y1: perigo.nivel - CFG.BURACO_FUNDO, vy: Math.min(0, vy), perigo, caiu: false, tCaiu: 0 };
      Som.tocar('queda');
    }
    if (girando()) { const g = boneco.poseMortal(boneco.poseSalto(0.5), j.tMortal / CFG.MORTAL_GIRO).giro; j.fim.giro = g > Math.PI ? g - Math.PI * 2 : g; }
    j.noAr = false; j.mortal = false;
    mudarPose(0.06);
    el.fimTexto.textContent = `Fim de corrida · ${numero.format(j.metros)} m`;
    const id = PERSONAGENS[atual].id, tinha = Ranking.de(id) > 0, outros = Math.max(0, ...Ranking.tabela().filter(p => p.id !== id).map(p => p.metros));
    j.fim.novo = Ranking.registrar(id, j.metros);
    j.fim.recorde = j.fim.novo && tinha; j.fim.geral = outros > 0 && j.metros > outros;
    atualizarRanking();
    Som.clima(true);
  }

  // Um passo fixo de simulação.
  function passo(dt) {
    if (j.estado === 'correndo') dt = aplicarEfeito(dt);
    j.tEstado += dt; j.tPouso += dt; j.tMortal += dt;
    if (j.estado === 'escolhido') { if (j.tEstado > 1.15) irParaPista(); }
    else if (j.estado === 'entrada') {
      j.tSalto += dt; j.y = Math.max(0, arcoSalto(j.tSalto));
      if (j.tSalto >= CFG.SALTO_TEMPO) { j.estado = 'correndo'; j.tEstado = 0; aterrissar(); }
    } else if (j.estado === 'correndo') {
      const p = j.pista;
      j.dist += CFG.VEL * j.fator * dt;
      const chao = p.altura(j.dist), buraco = p.buracoEm(j.dist);
      if (j.noAr) {
        j.tSalto += dt; j.y = j.y0 + arcoSalto(j.tSalto);
        if (j.tSalto > CFG.SALTO_TEMPO / 2 && j.y <= chao) {
          if (buraco) return fecharMetros(), terminar('buraco', buraco);
          aterrissar();
        }
      } else {
        j.y = chao;
        if (buraco) return fecharMetros(), terminar('buraco', buraco);
        const n = Math.floor((j.dist - j.distFase) / boneco.PASSADA * 2);
        if (n !== j.ultimoPasso) { j.ultimoPasso = n; Som.tocar('passo'); poeira(j.dist + 16, j.y, 3, 0.6); }
      }
      fecharMetros();
      const item = p.itemEm(j.dist, j.y); if (item) pegar(item);
      const bateu = p.colisao(j.dist, j.y);
      if (bateu && j.noAr && j.tSalto > CFG.SALTO_TEMPO / 2 && p.pisou(bateu, j.y)) esmagar(bateu);
      else if (bateu && j.efeito === 'coco') quebrar(bateu);
      else if (bateu) return terminar('batida', bateu);
    } else if (j.estado === 'fim') {
      const f = j.fim, t = j.tEstado;
      if (f.tipo === 'batida' && !f.caiu && t > 0.48) { f.caiu = true; poeira(f.x1, f.y1, 14, 1.4); Som.tocar('pouso'); }
      if (f.tipo === 'buraco' && !f.caiu && alturaQueda(t) <= f.y1) { f.caiu = true; f.tCaiu = t; j.tremor = 0.8; respingo(f.x1, f.y1); mudarPose(0.05); Som.tocar('fundo'); }
      if (t > 0.6 && el.fim.hidden) { el.fim.hidden = el.trocar.hidden = false; if (f.recorde) Som.tocar('festa'); }
    }
  }
  const alturaQueda = t => j.fim.y0 + j.fim.vy * t - 1000 * t * t;

  function fecharMetros() {
    const m = Math.floor(j.dist / CFG.UN_POR_M);
    if (m === j.metros) return;
    j.metros = m; escreverPlacar();
    if (m % 1000 === 0) comemorar(true); else if (m % 100 === 0) comemorar(false);
  }

  function escreverPlacar() { el.placar.firstElementChild.textContent = `${numero.format(j.metros)} m`; }

  function comemorar(grande) {
    el.placar.className = ''; void el.placar.offsetWidth;   // reinicia a animação
    el.placar.className = grande ? 'mil' : 'cem';
    Som.tocar(grande ? 'festa' : 'marca');
    if (!grande) return;
    guaras = { t: 0 };
    const cores = ['#e8433a', '#ffd34d', '#fff6dc', '#2fa7a0', '#ff8f3f', '#7fbf4a'];
    for (let i = 0; i < 150; i++) {
      const lado = i % 2 ? 1 : -1;
      festa.push({ x: v.W / 2 + lado * (60 + Math.random() * 60), y: 70, vx: lado * (60 + Math.random() * 520), vy: -120 - Math.random() * 260,
        g: Math.random() * 6, w: 5 + Math.random() * 7, cor: cores[i % 6], t: -Math.random() * 0.9, vida: 2.4 + Math.random() * 1.2 });
    }
  }

  /* ---------- Partículas ---------- */
  function poeira(x, y, n, f) {
    for (let i = 0; i < n; i++) particulas.push({ x: x + (Math.random() - 0.5) * 26, y: y + 2, vx: -30 - Math.random() * 70 * f + (Math.random() - 0.3) * 60 * f, vy: 25 + Math.random() * 75 * f,
      r: 3 + Math.random() * 5 * f, t: 0, vida: 0.3 + Math.random() * 0.3, cor: clima.chuva > 0.3 ? (i % 2 ? '#c9dcec' : '#a99a94') : clima.noite > 0.5 ? (i % 3 ? '#b9b6cf' : '#8f8cb0') : i % 3 ? '#f3d596' : '#d8a666', g: 170, cresce: 9 });
  }
  function faiscas(x, y) {
    for (let i = 0; i < 16; i++) { const a = Math.random() * 6.3, s = 90 + Math.random() * 230;
      particulas.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 60, r: 2 + Math.random() * 3.5, t: 0, vida: 0.35 + Math.random() * 0.35, cor: ['#a8622f', '#ffe08a', '#fff6dc'][i % 3], g: 620, cresce: -3 }); }
  }
  function respingo(x, y) {
    for (let i = 0; i < 24; i++) particulas.push({ x: x + (Math.random() - 0.5) * 30, y: y + 4, vx: (Math.random() - 0.5) * 190, vy: 140 + Math.random() * 260, r: 2 + Math.random() * 3.6, t: 0, vida: 0.5 + Math.random() * 0.35, cor: i % 3 ? '#a9dfe0' : '#e0b87a', g: 820, cresce: -2 });
  }
  function moverEfeitos(dt) {
    for (const p of particulas) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= p.g * dt; p.r = Math.max(0.4, p.r + p.cresce * dt); }
    particulas = particulas.filter(p => p.t < p.vida);
    for (const f of festa) { f.t += dt; if (f.t < 0) continue; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= Math.exp(-1.3 * dt); f.vy = Math.min(120, f.vy + 420 * dt); f.g += 7 * dt; }
    festa = festa.filter(f => f.t < f.vida);
    if (guaras && (guaras.t += dt) > 7) guaras = null;
    j.cortina = Math.max(0, j.cortina - dt / 0.28); j.tremor = Math.max(0, j.tremor - dt / 0.32);
  }

  /* ---------- Pose ---------- */
  function mudarPose(dur) { if (poseAtual) transicao = { de: poseAtual, t: j.relogio, dur }; }

  function calcularPose(d) {
    let p, rosto = 'normal';
    if (j.estado === 'fim') {
      const f = j.fim;
      if (f.tipo === 'batida') { p = boneco.poseBatida(j.tEstado); rosto = j.tEstado < 0.6 ? 'dor' : 'tonto';
        if (f.frente) p.giro += Math.PI * 2 * suavizar(j.tEstado / 0.48); }
      else if (f.caiu) { p = boneco.poseFundo(j.tEstado - f.tCaiu); rosto = j.tEstado - f.tCaiu < 0.25 ? 'dor' : 'tonto'; }
      else { p = boneco.poseQueda(j.tEstado); rosto = 'susto'; }
      // interrompeu um mortal: termina de desvirar em vez de saltar de um ângulo para outro
      if (f.giro) p.giro += f.giro * (1 - suavizar(j.tEstado / 0.28));
    } else if (j.noAr) { p = boneco.poseSalto(limitar(j.tSalto / CFG.SALTO_TEMPO, 0, 1)); if (girando()) p = boneco.poseMortal(p, j.tMortal / CFG.MORTAL_GIRO); }
    else {
      const base = j.pista.altura(d);
      p = boneco.poseCorrida((d - j.distFase) / boneco.PASSADA, x => (base - j.pista.altura(d + x * boneco.K)) / boneco.K);
      if (j.tPouso < 0.26) { const a = Math.sin(Math.PI * j.tPouso / 0.26); p.hy += 11 * a; p.inc += 0.09 * a; p.cab += 0.07 * a; p.ex += 0.04 * a; }
    }
    if (transicao) {
      const u = (j.relogio - transicao.t) / transicao.dur;
      if (u >= 1) transicao = null; else { const g = p.giro; p = boneco.misturarPose(transicao.de, p, suavizar(u)); p.giro = g; }
    }
    return [p, rosto];
  }

  /* ---------- Desenho ---------- */
  function desenhar(resto) {
    const avanca = j.estado === 'correndo' && !pausado() ? resto * j.ritmo : 0;    // suaviza entre passos fixos
    const d = j.dist + CFG.VEL * j.fator * avanca, t = j.relogio;
    c.setTransform(v.k, 0, 0, v.k, 0, 0);
    if (j.tremor > 0) { const s = j.tremor * 7; const z = 1 + 0.024 * j.tremor;  // aproxima um pouco para o tremor não revelar as bordas
      c.translate(v.W / 2 + Math.sin(t * 95) * s * 0.6, v.H / 2 + Math.cos(t * 80) * s); c.scale(z, z); c.translate(-v.W / 2, -v.H / 2); }
    clima = Clima.em(d / CFG.UN_POR_M + Clima.adianto);
    Cenario.fundo(c, t, d, clima);
    desenharFesta();
    Cenario.pista(c, j.pista, d, v.ex, t); Cenario.itens(c, j.pista, d, v.ex, t);

    if (emPartida() || j.estado === 'fim') {
      let x = v.ex, alt = j.y, chao = j.pista.altura(d);
      if (j.estado === 'entrada') {
        const u = limitar(j.tSalto / CFG.SALTO_TEMPO, 0, 1); x = misturar(-90, v.ex, u);
      } else if (j.estado === 'correndo') {
        alt = j.noAr ? Math.max(chao, j.y0 + arcoSalto(j.tSalto + avanca)) : chao;
        if (j.noAr && j.pista.buracoEm(d)) alt = j.y0 + arcoSalto(j.tSalto + avanca);
      } else {
        const f = j.fim, q = j.tEstado;
        if (f.tipo === 'batida') {
          const u = limitar(q / 0.48, 0, 1); x += misturar(f.x0, f.x1, 1 - (1 - u) * (1 - u)) - j.dist;
          alt = misturar(f.y0, f.y1, u) + 4 * (f.frente ? 62 : 34) * u * (1 - u);
          if (q > 0.48 && q < 0.66) { const w = (q - 0.48) / 0.18; alt += 4 * 7 * w * (1 - w); }
          chao = f.y1;
        } else { const u = limitar(q / 0.3, 0, 1); x += misturar(f.x0, f.x1, 1 - (1 - u) * (1 - u)) - j.dist; alt = Math.max(f.y1, alturaQueda(q)); chao = null; }
      }
      const py = v.G - alt;
      if (chao !== null && !j.pista.buracoEm(d)) {
        const h = Math.max(0, alt - chao), s = Math.max(0.45, 1 - h / 330);
        c.fillStyle = `rgba(74,34,18,${0.34 * s})`; c.beginPath(); c.ellipse(x, v.G - chao + 5, 42 * s, 5.5 * s, 0, 0, 7); c.fill();
      }
      desenharEfeito(x, py, t);
      desenharParticulas(d);
      const [p, rosto] = calcularPose(d);
      poseAtual = p;
      const est = { rosto, t, piscar: rosto === 'normal' && (t + 1) % 3.4 < 0.11, balanco: j.noAr ? -0.05 + 0.1 * (j.tSalto / CFG.SALTO_TEMPO) : j.estado === 'correndo' ? 0.022 * Math.sin((d - j.distFase) / boneco.PASSADA * 12.57) : 0 };
      c.save();
      if (j.fim && j.fim.tipo === 'buraco') {   // dentro do buraco, as paredes escondem o que passar da borda
        const b = j.fim.perigo, y = v.G - b.nivel, a = v.ex + b.x0 - j.dist;
        c.beginPath(); c.rect(-50, -400, v.W + 100, 400 + y); c.rect(a, y - 1, b.w, v.H); c.clip();
      }
      boneco.desenhar(c, x, py, p, est);
      c.restore();
      if (j.fim && j.tEstado > 0.65) estrelas(boneco.posCabeca(x, py, p), t);
    }
    if (!el.selecao.hidden) desenharLutador();
    Cenario.frente(c, j.pista, d, v.ex, t);
    if (j.cortina > 0) { c.setTransform(v.k, 0, 0, v.k, 0, 0); c.fillStyle = `rgba(255,244,214,${j.cortina})`; c.fillRect(0, 0, v.W, v.H); }
  }

  function desenharParticulas(d) {
    for (const p of particulas) {
      c.globalAlpha = 0.85 * (1 - p.t / p.vida); c.fillStyle = p.cor;
      c.beginPath(); c.arc(v.ex + p.x - d, v.G - p.y, p.r, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }

  // Confetes e guarás ficam atrás da pista: nunca cobrem um perigo.
  function desenharFesta() {
    if (guaras) for (let i = 0; i < 11; i++) {
      const fila = Math.ceil(i / 2), lado = i % 2 ? 1 : -1;
      Cenario.ave(c, -80 + guaras.t * (v.W + 520) / 6 - fila * 46, v.G * 0.3 + lado * fila * 17 + Math.sin(guaras.t * 2 + i) * 5, 27, guaras.t * 9 + i * 0.7, '#e63c30', '#ff7a58');
    }
    const limite = v.G - 330;
    for (const f of festa) {
      if (f.t < 0) continue;
      c.globalAlpha = limitar((f.vida - f.t) * 2, 0, 1) * limitar(1 - (f.y - limite) / 90, 0, 1);
      if (!c.globalAlpha) continue;
      c.save(); c.translate(f.x, f.y); c.rotate(f.g); c.scale(1, Math.cos(f.g * 1.7)); c.fillStyle = f.cor; c.fillRect(-f.w / 2, -f.w / 3, f.w, f.w * 0.66); c.restore();
    }
    c.globalAlpha = 1;
  }

  function estrelas([x, y], t) {
    for (let i = 0; i < 4; i++) {
      const a = t * 3.4 + i * Math.PI / 2, s = 6 + 2 * Math.sin(a), px = x + Math.cos(a) * 38, py = y - 38 + Math.sin(a) * 9;
      c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? s * 0.45 : s, b = k * Math.PI / 5 - Math.PI / 2 + t; c.lineTo(px + Math.cos(b) * r, py + Math.sin(b) * r); }
      c.closePath(); c.strokeStyle = '#7a3d14'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = '#ffd84a'; c.fill();
    }
  }

  /* ---------- Laço ---------- */
  let anterior = 0, acumulado = 0;
  function avancar(dt) {
    if (pausa.contagem > 0 && !pausa.painel && !pausa.retrato && !pausa.oculta) {
      pausa.contagem = Math.max(0, pausa.contagem - dt);
      const n = Math.ceil(pausa.contagem / 0.5);
      el.contagem.hidden = !n; if (n) el.contagem.textContent = n;
      return;
    }
    if (pausado()) return;
    j.relogio += dt; acumulado += dt;
    while (acumulado >= CFG.PASSO) { acumulado -= CFG.PASSO; passo(CFG.PASSO); }
    if (emPartida() || j.estado === 'fim') { j.pista.garantir(j.dist + v.W + 700); j.pista.esquecer(j.dist - v.ex - 300); }
    moverEfeitos(dt);
    Som.ambiente(clima.chuva, clima.noite * (1 - clima.nuvens));
    const raio = Clima.raio(j.relogio, clima.trovoada);
    if (raio && raio.u > 0.6 && raio.id !== ultimoTrovao) { ultimoTrovao = raio.id; Som.tocar('trovao'); }   // o som chega depois da luz
  }
  function quadro(agora) {
    // quadros muito longos (travadas) não viram um avanço brusco
    const dt = limitar((agora - anterior) / 1000, 0, 0.1); anterior = agora;
    avancar(dt);
    if (!pausa.oculta) desenhar(acumulado);
    requestAnimationFrame(quadro);
  }

  /* ---------- Tela ---------- */
  function ajustar() {
    const w = el.jogo.clientWidth, h = el.jogo.clientHeight;
    if (!w || !h) return;
    const a = w / h;
    // Mantém a proporção e mostra mais ou menos mundo, sem cortar nem esticar.
    // Em telas baixas (celular) o mundo se aproxima e tudo fica maior.
    let W = 1000 + 280 * limitar((a - 1) / 0.6, 0, 1), H = W / a;
    if (h < 500 || H < 540) { H = 540; W = H * a; }
    if (W < 900) { W = 900; H = W / a; }
    v.W = W; v.H = H; v.G = H - limitar(H * 0.21, 113, 185); v.ex = limitar(W * 0.2, 170, 300);
    let dpr = Math.min(window.devicePixelRatio || 1, 3);
    dpr = Math.min(dpr, Math.sqrt((toque() ? 2.2e6 : 3.7e6) / (w * h)));  // limita os pixels em telas muito densas
    dpr = Math.max(dpr, 0.75);
    el.tela.width = Math.round(w * dpr); el.tela.height = Math.round(h * dpr);
    v.k = el.tela.width / W;
    Cenario.preparar(v.k); Cenario.medidas(W, H, v.G, c);
    // telas mais largas depois do sorteio ainda precisam de pista à frente
    if (j.pista) j.pista.garantir(j.dist + v.W + 700);

    const retrato = h > w;
    if (retrato !== pausa.retrato) {
      pausa.retrato = retrato; el.girar.hidden = !retrato;
      if (retrato) Som.suspender(true); else { if (!pausa.oculta) Som.suspender(false); retomar(); }
    }
    if (j.pista) desenhar(0);
  }

  /* ---------- Pausas ---------- */
  function retomar() {
    if (emPartida() && !pausa.painel && !pausa.retrato && !pausa.oculta && !pausa.toque) pausa.contagem = 1.5;
  }
  function visibilidade() {
    const oculta = document.hidden;
    if (oculta === pausa.oculta) return;
    pausa.oculta = oculta;
    if (oculta) {
      Som.suspender(true); pausa.contagem = 0; el.contagem.hidden = true;
      if (emPartida()) pausa.toque = true;
    } else {
      if (!pausa.retrato) Som.suspender(false);
      if (pausa.toque) { el.dica.textContent = 'Jogo pausado · ' + (toque() ? 'toque' : 'clique ou aperte Espaço') + ' para continuar'; el.dica.hidden = false; }
    }
  }
  function abrirPainel() {
    Som.ativar(); pausa.painel = true; pausa.contagem = 0; el.contagem.hidden = true;
    el.painel.hidden = false; el.fechar.focus({ preventScroll: true });
  }
  function fecharPainel() {
    if (!pausa.painel) return;
    pausa.painel = false; el.painel.hidden = true; el.fechar.blur(); el.btnSom.blur(); retomar();
  }

  /* ---------- Entrada ---------- */
  const toque = () => matchMedia('(pointer: coarse)').matches;

  function comando() {
    if (pausa.painel || pausa.retrato || pausa.oculta) return;
    Som.ativar();
    if (pausa.toque) { pausa.toque = false; el.dica.hidden = true; retomar(); return; }
    if (pausa.contagem > 0) return;
    if (j.estado === 'espera') comecar(false);
    else if (j.estado === 'correndo') pular();
    else if (j.estado === 'fim' && j.tEstado > 0.75) comecar(true);  // espera a queda terminar
  }

  // Setas movem o cursor pela grade; Espaço ou Enter confirma.
  function teclaSelecao(e, botao) {
    const col = COLUNAS, lin = VAGAS / col, x = atual % col, y = Math.floor(atual / col);
    const alvo = { ArrowLeft: [x + col - 1, y], ArrowRight: [x + 1, y], ArrowUp: [x, y + lin - 1], ArrowDown: [x, y + 1] }[e.code];
    const confirma = e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter';
    if (!alvo && !confirma) return false;
    if (confirma && botao) return true;
    e.preventDefault(); Som.ativar();
    if (alvo) {
      const i = alvo[0] % col + alvo[1] % lin * col;
      apontar(i, true); if (el.grade.contains(document.activeElement)) el.grade.children[i].focus();
    } else if (!e.repeat) confirmar();
    return true;
  }

  function telaCheia() {
    const d = document.documentElement, pedir = d.requestFullscreen || d.webkitRequestFullscreen;
    if (!pedir || document.fullscreenElement || document.webkitFullscreenElement) return;
    try {
      Promise.resolve(pedir.call(d, { navigationUI: 'hide' }))
        .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'))
        .catch(() => {});                                    // recusada: o jogo segue na janela
    } catch (e) { /* idem */ }
  }

  function iniciarEntrada() {
    el.jogo.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button, #painel, #girar, #selecao')) return;
      e.preventDefault(); comando();
    });
    // Navegadores móveis só liberam som e tela cheia ao soltar o dedo.
    document.addEventListener('touchend', telaCheia, { once: true, passive: true });
    for (const ev of ['touchend', 'click']) document.addEventListener(ev, () => { if (Som.motor || emPartida() || !el.selecao.hidden) Som.ativar(); }, { passive: true });

    addEventListener('keydown', e => {
      if (e.code === 'Escape' && pausa.painel) { fecharPainel(); return; }
      if (pausa.painel || pausa.retrato) return;
      const foco = document.activeElement;     // botão alcançado pelo teclado responde por conta própria
      const botao = foco && foco.matches('button:focus-visible') && !foco.classList.contains('casa');
      if (!el.selecao.hidden && teclaSelecao(e, botao)) return;
      if (e.code !== 'Space' || botao) return;
      e.preventDefault();
      if (!e.repeat) comando();
    });
    addEventListener('contextmenu', e => e.preventDefault());

    el.btnSom.addEventListener('click', () => { abrirPainel(); });
    el.fechar.addEventListener('click', fecharPainel);
    el.painel.addEventListener('click', e => { if (e.target === el.painel) fecharPainel(); });
    for (const campo of ['musica', 'passos', 'efeitos']) {
      const r = $('vol-' + campo), s = $('val-' + campo);
      const mostrar = () => { s.textContent = r.value + '%'; r.style.setProperty('--v', r.value + '%'); };
      r.value = Math.round(Som.prefs[campo] * 100); mostrar();
      r.addEventListener('input', () => { Som.mudar(campo, r.value / 100); mostrar(); });
      r.addEventListener('change', () => { if (campo === 'passos') Som.tocar('passo'); if (campo === 'efeitos') Som.tocar('pulo'); });
    }
    const mudo = () => { el.btnSom.classList.toggle('mudo', Som.prefs.mudo); el.btnSom.setAttribute('aria-label', Som.prefs.mudo ? 'Som desligado. Abrir ajustes de som' : 'Abrir ajustes de som'); };
    el.mudo.checked = Som.prefs.mudo; mudo();
    el.mudo.addEventListener('change', () => { Som.mudar('mudo', el.mudo.checked); mudo(); });

    addEventListener('resize', ajustar);
    addEventListener('orientationchange', () => setTimeout(ajustar, 120));
    if (window.ResizeObserver) new ResizeObserver(ajustar).observe(el.jogo);
    document.addEventListener('visibilitychange', visibilidade);
  }

  ajustar(); montarSelecao(); abrirSelecao(); iniciarEntrada(); visibilidade();
  requestAnimationFrame(t => { anterior = t; quadro(t); });

  return { j, v, pausa, comando, apontar, confirmar, abrirSelecao, avancar, desenhar, comemorar };
})();
