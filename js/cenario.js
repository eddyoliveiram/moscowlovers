'use strict';
/* Praia do Ariramba: fundo em camadas, pista de areia e obstáculos.
   As peças são pintadas uma vez em telas auxiliares e reaproveitadas. */

const Cenario = (() => {
  const pecas = {};
  let nitidez = 0;          // pixels por unidade nas peças
  let W = 1280, H = 720, G = 568;   // tela lógica e altura do chão
  let grad = {};

  const HORIZONTE = 225;    // distância do horizonte à pista
  const TAU = Math.PI * 2;

  // Ruído determinístico: mesma posição, mesmo valor.
  const acaso = (a, b = 0) => {
    let h = Math.imul((a | 0) + 0x9E37, 374761393) ^ Math.imul((b | 0) + 17, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  /* Peças ficam na memória comum: as que vivem na GPU são apagadas quando ela
     reinicia, o que acontece em celulares ao alternar entre aplicativos. */
  const NA_MEMORIA = { willReadFrequently: true };
  let repintura = 0;
  function repintar() {     // reserva para navegadores que ignoram a opção acima
    clearTimeout(repintura);
    repintura = setTimeout(() => { const n = nitidez; nitidez = 0; preparar(n); }, 50);
  }
  const resto = (v, m) => ((v % m) + m) % m;

  /* ---------- Cores conforme a hora ---------- */
  let A = Clima.em(0);      // ambiente do quadro atual
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mescla = (a, b, t) => t <= 0 ? a : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
  // Uma cor em cada fase; a função devolve a mistura do momento.
  const tom = (...fases) => {
    const [dia, noite, poente, aurora, temporal] = fases.map(rgb);
    return a => css(mescla(mescla(mescla(mescla(dia, noite, A.noite), poente, A.poente), aurora, A.aurora), temporal, A.nuvens * 0.85), a);
  };
  const TONS = {
    ceu: [tom('#4fb0dc', '#0a1335', '#4b4c93', '#6f8fd0', '#4f6072'), tom('#a5dbe6', '#17265a', '#c4668a', '#dda9c0', '#6d8092'),
      tom('#f2f3d6', '#2b4176', '#f58f55', '#ffcfa4', '#91a2ae'), tom('#fdecc0', '#466092', '#ffcb75', '#ffedc0', '#b0bdc2')],
    agua: [tom('#2f8796', '#112550', '#70517f', '#6c93b4', '#426775'), tom('#43a3a9', '#183562', '#a9698a', '#8fb6c4', '#557c87'),
      tom('#74c4b6', '#264f7c', '#dd9a80', '#b8d6cb', '#779b9e'), tom('#b4e2c8', '#3f7196', '#f0c79c', '#dcebd2', '#9fbcb7')],
    areia: [tom('#f1d69f', '#6f7199', '#d99c92', '#efcfa8', '#94826a'), tom('#e6be80', '#5c5f88', '#b17480', '#e0b78c', '#7d6c57'), tom('#d6a468', '#4c4e78', '#8c5a70', '#cd9c70', '#685a49')],
    longe: [tom('#79aeb0', '#22376a', '#8d668c', '#9cadc6', '#6b828d'), tom('#5b989e', '#182a54', '#6c4c7b', '#7894b0', '#587079')],
    espuma: tom('#fffdf0', '#b4c8ea', '#ffe3c6', '#fff3e4', '#eaf1ef'), raso: tom('#d6f0d4', '#5d8fb4', '#f5cfa9', '#e2efdc', '#b0c9c4'),
    molhada: tom('#ba8954', '#34375f', '#7a4a5e', '#a97b56', '#574b3c'), grao: tom('#b07a46', '#3a3c66', '#774860', '#a87a50', '#54483a'), graoLuz: tom('#fff1c8', '#8f94bf', '#f7c3b4', '#ffe9cc', '#b3a58c'),
    ondaClara: tom('#ecfceb', '#86aede', '#ffd9bd', '#f7f6ea', '#cfdfe0'), ondaEscura: tom('#1c6c7c', '#0a1a3e', '#5a3c6c', '#4f7a9a', '#2b4a55'),
    pista: tom('#ffffff', '#8f9ce0', '#ffdfc6', '#ffeedf', '#c6cedb')
  };

  /* veu: camada clara que afasta visualmente os objetos do fundo.
     luzes: o que se acende na versão noturna da peça. */
  let tomNoite = null;
  function peca(nome, w, h, ax, ay, pintar, { veu = 0, luzes, aceso = 0 } = {}) {
    const [t, c] = folhaDe(w, h);
    c.scale(nitidez, nitidez); c.translate(ax, ay);
    c.lineJoin = c.lineCap = 'round';
    pintar(c);
    if (veu) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = veu; c.fillStyle = '#f7e3b8'; c.fillRect(0, 0, t.width, t.height); }
    c.getImageData(0, 0, 1, 1);     // conclui a pintura agora, e não no meio da corrida
    const antiga = pecas[nome], p = pecas[nome] = { t, n: null, w: t.width / nitidez, h: t.height / nitidez, ax, ay };
    if (antiga) for (const k of ['t', 'n']) if (antiga[k] && antiga[k].close) antiga[k].close();
    fixar(nome, p, 't');
    if (!tomNoite) return;
    // Versão noturna: mesma arte escurecida, com as luzes por cima.
    const [e, n] = folhaDe(w, h);
    n.drawImage(t, 0, 0);
    n.globalCompositeOperation = 'multiply'; n.fillStyle = tomNoite; n.fillRect(0, 0, e.width, e.height);
    n.globalCompositeOperation = 'destination-in'; n.drawImage(t, 0, 0);
    n.globalCompositeOperation = 'source-over';
    if (aceso) { n.globalAlpha = aceso; n.drawImage(t, 0, 0); n.globalAlpha = 1; }   // iluminada: escurece menos
    if (luzes) { n.scale(nitidez, nitidez); n.translate(ax, ay); luzes(n); }
    n.getImageData(0, 0, 1, 1);
    p.n = e; fixar(nome, p, 'n');
  }
  function folhaDe(w, h) {
    const t = document.createElement('canvas');
    t.width = Math.ceil(w * nitidez); t.height = Math.ceil(h * nitidez);
    t.addEventListener('contextrestored', repintar);
    return [t, t.getContext('2d', NA_MEMORIA)];
  }
  // Imagem estática: desenha tão rápido quanto uma peça da GPU e não se perde com ela.
  function fixar(nome, p, campo) {
    if (window.createImageBitmap) createImageBitmap(p[campo]).then(b => { if (pecas[nome] === p) p[campo] = b; else b.close(); }, () => {});
  }

  function por(c, nome, x, y, esc = 1, giro = 0) {
    const p = pecas[nome];
    if (x + (p.w - p.ax) * esc < -40 || x - p.ax * esc > W + 40) return;
    const solto = giro || esc !== 1;
    if (solto) { c.save(); c.translate(x, y); if (giro) c.rotate(giro); c.scale(esc, esc); x = y = 0; }
    const n = p.n ? A.noite : 0;
    if (n < 0.995) c.drawImage(p.t, x - p.ax, y - p.ay, p.w, p.h);
    if (n > 0.005) { // ao entardecer, a versão noturna aparece aos poucos sobre a diurna
      const g = c.globalAlpha; c.globalAlpha = n < 0.995 ? g * n : g;
      c.drawImage(p.n, x - p.ax, y - p.ay, p.w, p.h); c.globalAlpha = g;
    }
    if (solto) c.restore();
  }
  const poli = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };

  /* ---------- Vegetação ---------- */
  const VERDES = {
    fundo: ['#144a3c', '#1b5a43', '#246a49', '#2f7a4c', '#418a4e'],
    meio: ['#1a5638', '#256b3d', '#358040', '#519643', '#79ae48'],
    palma: ['#4d8a35', '#6fa83c', '#97c649', '#c3dc62', '#dcea84'],
    frente: ['#23693a', '#37803b', '#569a3f', '#86b946', '#bcd75e']
  };

  function copa(c, x, y, rx, ry, r, tons, folha = 4) {
    c.fillStyle = tons[0];
    c.beginPath(); c.ellipse(x, y, rx * 0.92, ry * 0.9, 0, 0, TAU); c.fill();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + r() * 0.3, q = Math.min(rx, ry) * (0.24 + r() * 0.14);
      c.beginPath(); c.arc(x + Math.cos(a) * (rx - q * 0.8), y + Math.sin(a) * (ry - q * 0.8), q, 0, TAU); c.fill();
    }
    // tufos arredondados, iluminados por cima
    const tufos = Math.round(6 + rx * ry / 130);
    for (let i = 0; i < tufos; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * 0.82, tx = x + Math.cos(a) * d * rx, ty = y + Math.sin(a) * d * ry;
      const q = Math.min(rx, ry) * (0.2 + r() * 0.14), alto = 0.5 - (ty - y) / ry * 0.5;
      const t = tufo(tons, Math.min(3, Math.floor(alto * 4)), Math.floor(r() * 4), folha / 6), e = q / 10 * 16;
      c.save(); c.translate(tx, ty); c.scale(r() < 0.5 ? -1 : 1, 1); c.rotate((r() - 0.5) * 0.5);
      c.drawImage(t, -e, -e, e * 2, e * 2); c.restore();
    }
  }

  // Carimbo de folhas (raio 10): pintar cada folha da mata uma a uma travaria a abertura.
  const carimbos = new Map();
  function tufo(tons, nivel, variante, folha) {
    const chave = tons[0] + nivel + variante;
    if (carimbos.has(chave)) return carimbos.get(chave);
    const t = document.createElement('canvas'); t.width = t.height = Math.ceil(32 * nitidez);
    const c = t.getContext('2d', NA_MEMORIA), r = criarSorteio(nivel * 97 + variante * 13 + 5);
    c.scale(nitidez, nitidez); c.translate(16, 16);
    for (let k = 0; k < 26; k++) {
      const b = r() * TAU, e = Math.sqrt(r()) * 10, fx = Math.cos(b) * e, fy = Math.sin(b) * e * 0.85;
      const luz = (nivel + 0.5) / 4 * 0.55 - fy / 10 * 0.3 - fx / 10 * 0.1 + (r() - 0.5) * 0.3 + 0.12, l = folha * 6 * (0.7 + r() * 0.5);
      c.fillStyle = tons[limitar(Math.floor(luz * 5), 0, 4)];
      c.beginPath(); c.ellipse(fx, fy, l, folha * 3, r() * Math.PI, 0, TAU); c.fill();
    }
    carimbos.set(chave, t);
    return t;
  }

  function fronde(c, ang, comp, queda, tons, larg) {
    const dx = Math.cos(ang), dy = Math.sin(ang), n = 26, pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push([dx * comp * t * (1 - 0.12 * t), dy * comp * t + queda * comp * t * t]);
    }
    for (const lado of [1, -1]) {
      for (let i = 1; i <= n; i++) {
        const t = i / n, p = pts[i], q = pts[i - 1], a = Math.atan2(p[1] - q[1], p[0] - q[0]);
        const l = larg * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)) + 2, b = a + lado * (1.05 - 0.45 * t);
        const px = p[0] + Math.cos(b) * l, py = p[1] + Math.sin(b) * l + l * 0.25, e = comp / n * 0.75;
        c.fillStyle = tons[(lado > 0 ? 1 : 2) + (i % 3 === 0 ? 1 : 0)];
        c.beginPath(); c.moveTo(p[0] - Math.cos(a) * e, p[1] - Math.sin(a) * e);
        c.lineTo(p[0] + Math.cos(a) * e, p[1] + Math.sin(a) * e); c.lineTo(px, py); c.fill();
      }
    }
    c.strokeStyle = tons[0]; c.lineWidth = Math.max(1, comp * 0.022); c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  }

  function pecaPalmeira(nome, alt, copaR, r, acai) {
    const curvaT = acai ? 6 : alt * 0.13, larg = acai ? alt * 0.018 : alt * 0.034;
    const eixo = t => [curvaT * t * t, -alt * t];
    peca(nome + 'Tronco', curvaT + larg * 6, alt + 12, larg * 3, alt + 4, c => {
      const n = Math.round(alt / 5);
      for (let i = 0; i < n; i++) {
        const t = i / n, a = eixo(t), b = eixo((i + 1.15) / n), l = larg * (1.35 - 0.6 * t);
        c.fillStyle = acai ? '#a08a72' : '#a8703f'; poli(c, [[a[0] - l, a[1]], [a[0] + l, a[1]], [b[0] + l * 0.86, b[1]], [b[0] - l * 0.86, b[1]]]); c.fill();
        c.fillStyle = acai ? '#7b6856' : '#74452a'; poli(c, [[a[0] - l, a[1]], [a[0] - l * 0.2, a[1]], [b[0] - l * 0.2, b[1]], [b[0] - l * 0.86, b[1]]]); c.fill();
        c.fillStyle = acai ? '#c4b097' : '#cf9860'; c.fillRect(a[0] + l * 0.3, a[1] - 1.6, l * 0.6, 1.2);
        c.fillStyle = 'rgba(70,35,20,.55)'; c.fillRect(a[0] - l, a[1] - 0.8, l * 2, 0.9);
      }
    });
    const R = copaR * 1.25;
    peca(nome + 'Copa', R * 2, R * 2, R, R, c => {
      const n = acai ? 9 : 12, ordem = [];
      for (let i = 0; i < n; i++) ordem.push(-Math.PI * 1.12 + (i + r() * 0.5) / n * Math.PI * 1.24);
      ordem.sort((a, b) => Math.abs(Math.cos(b)) - Math.abs(Math.cos(a)));
      ordem.forEach((a, i) => {
        const tons = i < n * 0.3 ? VERDES.meio : i < n * 0.65 ? VERDES.frente : VERDES.palma;
        fronde(c, a, copaR * (0.85 + r() * 0.2), (acai ? 0.75 : 0.55) + r() * 0.2, tons, copaR * (acai ? 0.2 : 0.24));
      });
      if (acai) { c.fillStyle = '#4b2a4e'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(-3 + r() * 9, 3 + i * 0.7, 1.3, 0, TAU); c.fill(); } }
      else for (const [x, y] of [[-4, 4], [3, 6], [6, 1]]) {
        c.fillStyle = '#6d7a2c'; c.beginPath(); c.arc(x * copaR / 50, y * copaR / 50, copaR * 0.075, 0, TAU); c.fill();
        c.fillStyle = '#b9b84e'; c.beginPath(); c.arc(x * copaR / 50 - 1, y * copaR / 50 - 1.2, copaR * 0.03, 0, TAU); c.fill();
      }
    });
    pecas[nome + 'Copa'].topo = eixo(1);
  }
  function palmeira(c, nome, x, y, t, seed) {
    por(c, nome + 'Tronco', x, y);
    const k = pecas[nome + 'Copa'];
    por(c, nome + 'Copa', x + k.topo[0], y + k.topo[1], 1, 0.035 * Math.sin(t * 1.1 + seed) + 0.018 * Math.sin(t * 2.7 + seed * 2));
  }

  // Halo de luz suave.
  function clarao(c, x, y, raio, cor, forca) {
    const g = c.createRadialGradient(x, y, 0, x, y, raio);
    g.addColorStop(0, `rgba(${cor},${forca})`); g.addColorStop(0.35, `rgba(${cor},${forca * 0.42})`); g.addColorStop(1, `rgba(${cor},0)`);
    c.fillStyle = g; c.fillRect(x - raio, y - raio, raio * 2, raio * 2);
  }

  /* ---------- Construções, barcos e objetos ---------- */
  function quiosque(c, x, y, e = 1) {
    c.save(); c.translate(x, y); c.scale(e, e);
    c.fillStyle = '#2b2019'; c.fillRect(-42, -32, 84, 32);
    c.fillStyle = '#4a3121'; c.fillRect(-42, -13, 84, 13);
    c.fillStyle = '#e0b26a'; c.fillRect(-46, -15, 92, 3.4);           // balcão
    c.fillStyle = '#8b5a35'; for (let i = -40; i < 42; i += 8) c.fillRect(i, -11, 5, 11);
    c.fillStyle = '#f6d9a0'; for (const i of [-24, 2, 26]) { c.beginPath(); c.arc(i, -27, 2.2, 0, TAU); c.fill(); }
    for (const px of [-45, -16, 13, 42]) { c.fillStyle = '#c98f55'; c.fillRect(px, -36, 4, 37); c.fillStyle = '#8c5a34'; c.fillRect(px, -36, 1.4, 37); }
    // telhado de barro
    const te = [[-60, -30], [60, -30], [38, -58], [-36, -58]];
    poli(c, te); c.fillStyle = '#d9703a'; c.fill();
    c.save(); c.clip();
    for (let i = -14; i <= 14; i++) {
      c.strokeStyle = i % 2 ? '#b9552b' : '#ee9355'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(i * 2.7, -59); c.lineTo(i * 4.4, -29); c.stroke();
    }
    c.fillStyle = 'rgba(120,45,25,.28)'; c.fillRect(-60, -36, 120, 6);
    c.restore();
    c.fillStyle = '#f3a767'; c.beginPath(); c.roundRect(-38, -60.5, 78, 4, 2); c.fill();
    c.fillStyle = '#92401f'; c.beginPath(); c.roundRect(-61, -31.5, 122, 3.4, 1.7); c.fill();
    c.restore();
  }

  function pecaIlha(nome, larg, r, quiosques) {
    peca(nome, larg + 40, 200, 20, 176, c => {
      const L = larg;
      // sombra na água e faixa de areia com pontas afinadas
      c.fillStyle = 'rgba(18,82,92,.35)'; c.beginPath(); c.ellipse(L / 2, 8, L / 2 + 6, 9, 0, 0, TAU); c.fill();
      const praia = (y0, enc, cor) => {
        c.fillStyle = cor; c.beginPath(); c.moveTo(enc, -10);
        c.bezierCurveTo(enc - 14, -2, L * 0.1, y0, L * 0.3, y0 + 2); c.lineTo(L * 0.72, y0 + 1);
        c.bezierCurveTo(L * 0.92, y0, L - enc + 14, -3, L - enc, -11); c.closePath(); c.fill();
      };
      praia(8, 0, '#d8ecd2'); praia(5, 4, '#c79a62'); praia(2, 7, '#ecca8d');
      c.fillStyle = '#7aa045'; c.beginPath(); c.moveTo(14, -11); c.quadraticCurveTo(L * 0.2, -5, L * 0.5, -5); c.quadraticCurveTo(L * 0.85, -5, L - 16, -12);
      c.lineTo(L - 40, -30); c.lineTo(40, -30); c.fill();
      const borda = x => Math.min(1, Math.min(x, L - x) / 190);        // copas menores nas pontas
      for (let x = 70; x < L - 70; x += 26 + r() * 16) {
        const k = borda(x); copa(c, x, -48 - 62 * k - r() * 16, 34 + r() * 12, 28 + r() * 12, r, VERDES.fundo, 4.2);
      }
      c.fillStyle = '#143f33'; c.beginPath(); c.moveTo(50, -14); c.lineTo(110, -84); c.lineTo(L - 110, -84); c.lineTo(L - 50, -14); c.fill();
      c.fillStyle = '#4c3527';
      for (let x = 90; x < L - 90; x += 22 + r() * 26) c.fillRect(x, -70, 3 + r() * 3, 58);
      for (let x = 50; x < L - 50; x += 34 + r() * 26) {
        const k = borda(x); copa(c, x, -38 - 42 * k - r() * 14, 27 + r() * 10, 21 + r() * 8, r, VERDES.meio, 3.8);
      }
      for (const q of quiosques) {
        c.fillStyle = '#10362c'; c.fillRect(q - 62, -46, 124, 34);
        c.fillStyle = '#e3bd80'; c.beginPath(); c.ellipse(q, -8, 70, 7, 0, 0, TAU); c.fill();
        quiosque(c, q, -8);
      }
      for (let x = 26; x < L - 22; x += 19 + r() * 17) {
        if (quiosques.some(q => Math.abs(q - x) < 56)) continue;
        copa(c, x, -17 - r() * 8, 17 + r() * 8, 12 + r() * 5, r, VERDES.frente, 3.2);
      }
    }, { luzes: c => {
      for (const q of quiosques) {
        c.fillStyle = 'rgba(255,184,84,.72)'; c.fillRect(q - 41, -38, 82, 14);
        c.fillStyle = 'rgba(255,214,130,.8)'; c.fillRect(q - 46, -23, 92, 3);
        c.globalCompositeOperation = 'lighter'; clarao(c, q, -28, 74, '255,160,60', 0.6); c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#fff6d2'; for (const k of [-24, 2, 26]) { c.beginPath(); c.arc(q + k, -34, 2.8, 0, TAU); c.fill(); }
      }
    } });
  }

  function pecaBarco(nome, casco, faixa, grande) {
    const L = grande ? 190 : 120;
    peca(nome, L + 20, 92, L / 2 + 10, 70, c => {
      c.fillStyle = 'rgba(14,66,80,.38)'; c.beginPath(); c.ellipse(0, 12, L * 0.48, 6, 0, 0, TAU); c.fill();
      if (grande) { // barco regional com cabine
        c.fillStyle = '#f7f0dc'; c.fillRect(-62, -34, 108, 28);
        c.fillStyle = '#d7cbb0'; c.fillRect(-62, -12, 108, 6);
        c.fillStyle = '#2c4b58'; for (let i = -55; i < 40; i += 16) { c.beginPath(); c.roundRect(i, -29, 10, 13, 1.5); c.fill(); }
        c.fillStyle = '#9fd3dd'; for (let i = -55; i < 40; i += 16) c.fillRect(i + 1.5, -27.5, 3, 5);
        c.fillStyle = faixa; c.beginPath(); c.roundRect(-70, -40, 126, 7, 3); c.fill();
        c.fillStyle = '#fff8e2'; c.fillRect(-68, -40, 122, 2.2);
        c.strokeStyle = '#6b4a31'; c.lineWidth = 2; c.beginPath(); c.moveTo(-40, -40); c.lineTo(-40, -62); c.stroke();
        c.fillStyle = '#e2483a'; poli(c, [[-40, -62], [-22, -57], [-40, -52]]); c.fill();
      } else {
        c.fillStyle = '#6f4a30'; c.fillRect(-28, -30, 3, 24); c.fillRect(24, -30, 3, 24);
        c.fillStyle = faixa; poli(c, [[-38, -28], [36, -28], [31, -37], [-33, -37]]); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; poli(c, [[-33, -37], [31, -37], [32, -35], [-34, -35]]); c.fill();
      }
      const m = L / 2;
      const forma = () => { c.beginPath(); c.moveTo(-m, -14); c.quadraticCurveTo(-m * 0.4, -3, m * 0.35, -6); c.quadraticCurveTo(m * 0.8, -9, m, -19);
        c.quadraticCurveTo(m * 0.86, 6, m * 0.66, 11); c.lineTo(-m * 0.72, 11); c.quadraticCurveTo(-m * 0.92, 2, -m, -14); c.closePath(); };
      forma(); c.fillStyle = casco; c.fill();
      c.save(); c.clip();
      c.fillStyle = 'rgba(40,12,20,.3)'; c.fillRect(-m, 3, L, 10);
      c.strokeStyle = '#fbf0d2'; c.lineWidth = 6; c.beginPath(); c.moveTo(-m, -14); c.quadraticCurveTo(-m * 0.4, -3, m * 0.35, -6); c.quadraticCurveTo(m * 0.8, -9, m, -19); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-m * 0.9, 2); c.quadraticCurveTo(0, 5, m * 0.86, -4); c.stroke();
      c.restore();
    }, { luzes: c => {
      c.globalCompositeOperation = 'lighter'; clarao(c, grande ? -10 : 0, -20, grande ? 60 : 38, '255,170,70', 0.5); c.globalCompositeOperation = 'source-over';
      if (grande) { c.fillStyle = '#ffd877'; for (let i = -55; i < 40; i += 16) { c.beginPath(); c.roundRect(i, -29, 10, 13, 1.5); c.fill(); } c.fillStyle = '#ff6a50'; c.beginPath(); c.arc(-40, -62, 2.6, 0, TAU); c.fill(); }
      else { c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(0, -24, 3, 0, TAU); c.fill(); }
    } });
  }

  function pecaGuardaSol(nome, a, b) {
    peca(nome, 150, 132, 75, 122, c => {
      c.fillStyle = 'rgba(125,80,45,.3)'; c.beginPath(); c.ellipse(10, 2, 58, 7, 0, 0, TAU); c.fill();
      // cadeira e mesinha
      c.strokeStyle = '#f4ead2'; c.lineWidth = 3; c.beginPath();
      c.moveTo(-46, 0); c.lineTo(-34, -20); c.moveTo(-28, 0); c.lineTo(-42, -19); c.stroke();
      c.strokeStyle = b; c.lineWidth = 5; c.beginPath(); c.moveTo(-54, -40); c.lineTo(-44, -18); c.lineTo(-26, -20); c.stroke();
      c.strokeStyle = '#8f6a48'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(24, 0); c.lineTo(28, -20); c.moveTo(42, 0); c.lineTo(38, -20); c.stroke();
      c.fillStyle = '#d9a567'; c.beginPath(); c.roundRect(16, -24, 34, 4.5, 2); c.fill();
      c.fillStyle = '#7dae4a'; c.beginPath(); c.arc(28, -29, 5, 0, TAU); c.fill(); c.fillStyle = '#f7f2dc'; c.beginPath(); c.arc(28, -32, 2.6, 0, TAU); c.fill();
      c.strokeStyle = '#efe3c6'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(6, -108); c.stroke();
      c.save(); c.translate(6, -84); c.rotate(0.06);
      const R = 62;
      for (let i = 0; i < 8; i++) {
        const u0 = -Math.cos(i / 8 * Math.PI) * R, u1 = -Math.cos((i + 1) / 8 * Math.PI) * R, m = (u0 + u1) / 2;
        c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(0, -33);
        c.quadraticCurveTo(u0 * 0.78, -28, u0, 0); c.quadraticCurveTo(m, 7, u1, 0); c.quadraticCurveTo(u1 * 0.78, -28, 0, -33); c.fill();
      }
      c.fillStyle = 'rgba(90,40,40,.16)'; c.beginPath(); c.moveTo(0, -33); c.quadraticCurveTo(48, -28, R, 0); c.quadraticCurveTo(38, 6, 20, 3); c.quadraticCurveTo(24, -18, 0, -33); c.fill();
      c.fillStyle = '#fff4d8'; c.beginPath(); c.arc(0, -34, 3, 0, TAU); c.fill();
      c.restore();
    }, { veu: 0.2 });
  }

  function tabua(c, x, y, w, h, tom, r) {
    const T = tom || ['#a8622f', '#c98145', '#7f4520'];
    c.fillStyle = T[0]; c.fillRect(x, y, w, h);
    c.fillStyle = T[1]; c.fillRect(x, y, w, Math.min(3, h * 0.25));
    c.fillStyle = T[2]; c.fillRect(x, y + h - Math.min(3, h * 0.22), w, Math.min(3, h * 0.22));
    c.strokeStyle = T[2]; c.globalAlpha = 0.55; c.lineWidth = 1.1;
    for (let i = 0; i < 3; i++) {
      const yy = y + h * (0.28 + i * 0.2), xx = x + w * r() * 0.4;
      c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + w * 0.2, yy + 1.8, xx + w * (0.3 + r() * 0.3), yy); c.stroke();
    }
    c.globalAlpha = 1;
  }

  function pecaPlaca(r) {
    peca('placa', 226, 150, 113, 140, c => {
      c.fillStyle = 'rgba(125,80,45,.35)'; c.beginPath(); c.ellipse(12, 1, 96, 7, 0, 0, TAU); c.fill();
      c.lineWidth = 3; c.strokeStyle = '#5a2d1c';
      for (const x of [-66, 54]) { c.fillStyle = '#8f4f28'; c.fillRect(x, -48, 13, 48); c.strokeRect(x, -48, 13, 48); c.fillStyle = '#c98145'; c.fillRect(x + 7, -46, 3, 44);
        c.fillStyle = '#f0d097'; c.beginPath(); c.ellipse(x + 6, 1, 15, 4.5, 0, 0, TAU); c.fill(); }
      c.save(); c.translate(0, -88); c.rotate(-0.035);
      const M = ['#a65c30', '#c27a43', '#80431f'];
      tabua(c, -103, -44, 206, 42, M, r); tabua(c, -103, 0, 206, 46, M, r);
      c.strokeStyle = '#5a2d1c'; c.lineWidth = 4; c.strokeRect(-103, -44, 206, 90); c.lineWidth = 3; c.beginPath(); c.moveTo(-103, -1); c.lineTo(103, -1); c.stroke();
      c.fillStyle = '#4a2416'; for (const [x, y] of [[-93, -24], [93, -24], [-93, 24], [93, 24]]) { c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const letra = (txt, y, tam, larg) => {
        c.font = `900 ${tam}px "Trebuchet MS","Segoe UI",Verdana,sans-serif`;
        const k = Math.min(1.12, larg / c.measureText(txt).width);
        c.save(); c.translate(0, y); c.scale(k, 1);
        c.fillStyle = '#5a2d1c'; c.fillText(txt, 1.6, 2.2); c.fillStyle = '#fdeec4'; c.fillText(txt, 0, 0); c.restore();
      };
      letra('PRAIA DO', -21, 26, 122); letra('ARIRAMBA', 24, 37, 170);
      c.restore();
    }, { aceso: 0.6 });
  }

  /* Jurubeba Resto, restaurante na praia: visto por volta dos 75 m de cada corrida.
     Parede creme com meia-parede de seixos, pilares verdes, telhado baixo e varanda entre as árvores. */
  const JURUBEBA_M = 75, JURUBEBA_MEIA = 330;
  function pecaJurubeba(r) {
    const VERDE = '#1f6b45', FUNDO = '#134a30', TRACO = '#4a2a1c';
    const pilar = (c, x, y = -112, w = 11) => { c.fillStyle = VERDE; c.fillRect(x, y, w, -y); c.fillStyle = '#2f8a5b'; c.fillRect(x + 2, y, 3, -y); c.fillStyle = FUNDO; c.fillRect(x + w - 2.5, y, 2.5, -y); };
    const letreiro = (c, brilho) => {
      c.save(); c.translate(-10, -83); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const texto = (t, x, y, tam, larg) => { c.font = `900 ${tam}px "Trebuchet MS","Segoe UI",Verdana,sans-serif`; const k = larg / c.measureText(t).width;
        c.save(); c.translate(x, y); c.scale(k, 1); if (brilho) { c.strokeStyle = '#ffe9a8'; c.lineWidth = 5; c.strokeText(t, 0, 0); } c.fillStyle = brilho ? '#17613b' : '#14573a'; c.fillText(t, 0, 0); c.restore(); };
      texto('Jurubeba', 0, 0, 38, 168); texto('RESTO', 44, 21.5, 15, 56);
      c.translate(-1, 0); c.scale(0.68, 0.68); c.fillStyle = '#4f9e3a'; c.beginPath(); c.moveTo(-4, -20); c.quadraticCurveTo(-20, -23, -20, -36); c.quadraticCurveTo(-4, -35, -4, -20); c.quadraticCurveTo(-3, -33, 12, -35); c.quadraticCurveTo(12, -22, -4, -20); c.fill();
      c.restore();
    };
    const vaso = (c, x, e) => {
      c.save(); c.translate(x, 0); c.scale(e, e);
      for (let i = 0; i < 17; i++) { const a = -Math.PI * (0.06 + 0.88 * i / 16), l = 30 + r() * 14, px = Math.cos(a) * l, py = -24 + Math.sin(a) * l;
        c.fillStyle = VERDES.frente[1 + i % 4]; c.beginPath(); c.moveTo(-2.6, -22); c.quadraticCurveTo(px * 0.5 - 3, py * 0.8 - 12, px, py + 7); c.quadraticCurveTo(px * 0.5 + 4, py * 0.7 - 3, 2.6, -22); c.fill(); }
      c.fillStyle = '#b9a79f'; c.beginPath(); c.moveTo(-14, -25); c.lineTo(14, -25); c.quadraticCurveTo(17, -9, 9, 2); c.lineTo(-9, 2); c.quadraticCurveTo(-17, -9, -14, -25); c.fill();
      c.fillStyle = '#d9cbc2'; c.fillRect(-15, -27, 30, 4.5); c.fillStyle = 'rgba(80,50,45,.28)'; c.beginPath(); c.moveTo(4, -22); c.lineTo(14, -22); c.quadraticCurveTo(16, -9, 9, 2); c.lineTo(3, 2); c.fill();
      c.restore();
    };
    peca('jurubeba', 660, 290, 330, 270, c => {
      // árvores altas por trás
      c.strokeStyle = '#5d4030'; c.lineCap = 'round';
      for (const [x, y, w, q] of [[-262, -150, 13, 10], [150, -170, 12, -12], [214, -165, 14, 14], [284, -120, 10, -8]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + q, y / 2, x + q * 0.4, y); c.stroke(); }
      for (const [x, y, rx, ry] of [[-268, -178, 56, 46], [-206, -196, 44, 34], [110, -196, 50, 38], [170, -212, 62, 46], [238, -200, 62, 48], [286, -160, 38, 34]]) copa(c, x, y, rx, ry, r, VERDES.meio, 4);
      // piso de pedra e sombra
      c.fillStyle = 'rgba(110,66,40,.3)'; c.beginPath(); c.ellipse(4, 4, 318, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#d9a877'; c.beginPath(); c.moveTo(-262, 0); c.lineTo(296, 0); c.lineTo(312, 9); c.lineTo(-280, 9); c.fill();
      c.strokeStyle = 'rgba(150,96,62,.55)'; c.lineWidth = 1.2; c.beginPath(); for (let x = -262; x < 296; x += 24) { c.moveTo(x, 0); c.lineTo(x * 1.06, 9); } c.stroke();
      // salão aberto à esquerda
      c.fillStyle = '#2c2a22'; c.fillRect(-248, -112, 112, 112);
      c.fillStyle = '#6b4a31'; for (const x of [-232, -206, -180, -154]) { c.fillRect(x, -74, 9, 18); c.fillRect(x - 2, -80, 13, 4); }
      c.fillStyle = '#8a8f7e'; for (let i = 0; i < 9; i++) c.fillRect(-240 + i * 11.5, -98, 5, 11);
      // paredes
      c.fillStyle = '#f0d9a4'; c.fillRect(-136, -112, 246, 112);
      c.fillStyle = 'rgba(150,95,50,.22)'; c.fillRect(-136, -112, 246, 13);
      // meia-parede de seixos
      c.save(); c.beginPath(); c.rect(-248, -48, 358, 48); c.clip(); c.fillStyle = '#a58f7b'; c.fillRect(-248, -48, 358, 48);
      const P = ['#efe6d6', '#d8c8b2', '#c7ae94', '#b98d6f', '#8f7464', '#f7f1e6'];
      for (let y = -46; y < 2; y += 5.6) for (let x = -250; x < 114; x += 7.4) { c.fillStyle = P[Math.floor(r() * 6)]; c.beginPath(); c.ellipse(x + r() * 3.4, y + r() * 2.4, 3.5 + r(), 2.5 + r() * 0.8, r() * 3, 0, TAU); c.fill(); }
      c.restore(); c.fillStyle = '#e9d3a2'; c.fillRect(-250, -52, 362, 5); c.fillStyle = 'rgba(90,50,30,.35)'; c.fillRect(-250, -47, 362, 2);
      // entrada com faixa verde e branca
      c.fillStyle = '#3b352b'; c.fillRect(120, -108, 46, 108); c.fillStyle = '#eef0e4'; c.fillRect(122, -100, 21, 100);
      c.fillStyle = '#25a35f'; c.beginPath(); c.moveTo(124, -92); c.quadraticCurveTo(143, -64, 141, -6); c.lineTo(124, -6); c.fill();
      c.strokeStyle = '#dfe3d6'; c.lineWidth = 2; c.strokeRect(121, -101, 44, 100); c.beginPath(); c.moveTo(143, -100); c.lineTo(143, 0); c.moveTo(143, -50); c.lineTo(165, -50); c.stroke();
      // varanda de madeira, mesas e luzinhas
      c.fillStyle = 'rgba(40,30,24,.5)'; c.fillRect(166, -96, 132, 60);
      c.fillStyle = '#5b3b28'; for (const x of [172, 212, 252, 292]) c.fillRect(x, -100, 6, 100); c.fillRect(160, -106, 146, 8); c.fillStyle = '#835638'; c.fillRect(160, -106, 146, 3);
      for (const x of [193, 233, 273]) { c.fillStyle = '#c58a55'; c.fillRect(x - 13, -27, 28, 4); c.fillStyle = '#6b4429'; c.fillRect(x - 1, -24, 4, 24); for (const q of [-17, 14]) { c.fillRect(x + q, -30, 3, 30); c.fillRect(x + q + (q < 0 ? 0 : -6), -15, 9, 3); } }
      c.strokeStyle = '#4a3a2e'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(175 + i * 40, -96); c.quadraticCurveTo(195 + i * 40, -82, 215 + i * 40, -96); } c.stroke();
      for (const x of [-250, -140, 108]) pilar(c, x);
      // telhado baixo com beiral, e a chaminé
      c.fillStyle = '#aab2b4'; c.fillRect(38, -188, 9, 48); c.fillStyle = '#d5dcdc'; c.fillRect(40, -188, 2.6, 48); c.fillStyle = '#7d8688'; c.fillRect(34, -192, 17, 6);
      const telhado = () => { c.beginPath(); c.moveTo(-226, -154); c.lineTo(92, -154); c.lineTo(142, -112); c.lineTo(-272, -112); c.closePath(); };
      c.fillStyle = '#7f776f'; telhado(); c.fill(); c.save(); c.clip();
      for (let l = 0; l < 6; l++) { const y = -154 + l * 7.2; for (let x = -276 + (l % 2) * 6; x < 146; x += 12) { c.fillStyle = ['#8f867c', '#9d9388', '#857b72', '#a69a8b'][Math.floor(r() * 4)]; c.beginPath(); c.ellipse(x, y + 2, 5.8, 6, 0, 0, Math.PI); c.fill(); } c.fillStyle = 'rgba(50,36,30,.25)'; c.fillRect(-276, y + 7, 424, 1.4); }
      c.restore(); c.strokeStyle = TRACO; c.lineWidth = 2.2; telhado(); c.stroke();
      c.fillStyle = '#efe9da'; c.fillRect(-274, -113, 418, 5); c.fillStyle = VERDE; c.fillRect(-274, -108, 418, 3);
      // samambaias penduradas
      for (const x of [-120, 100]) { c.strokeStyle = '#f5efe0'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, -106); c.lineTo(x, -95); c.stroke();
        c.fillStyle = '#f5efe0'; c.beginPath(); c.arc(x, -95, 7, 0, Math.PI); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = VERDES.frente[1 + i % 3]; c.beginPath(); c.ellipse(x - 9 + i * 2.2, -93 + Math.abs(i - 4) * 1.5, 2, 6, (4 - i) * 0.24, 0, TAU); c.fill(); } }
      letreiro(c, false);
      vaso(c, -110, 0.95); vaso(c, 93, 0.95);
      // bromélias do jardim, à direita
      for (const [x, e] of [[296, 0.7], [-278, 0.95], [-297, 0.65]]) for (let i = 0; i < 15; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 14), l = (34 + r() * 14) * e; c.fillStyle = VERDES.palma[i % 4]; c.beginPath(); c.moveTo(x - 4, 3); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 - 4, Math.sin(a) * l * 0.8, x + Math.cos(a) * l, Math.sin(a) * l * 0.75); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 4, Math.sin(a) * l * 0.5, x + 4, 3); c.fill(); }
    }, { veu: 0.08, aceso: 0.22, luzes: c => {
      c.fillStyle = 'rgba(255,190,96,.62)'; c.fillRect(-238, -104, 97, 50); c.fillStyle = 'rgba(255,206,120,.5)'; c.fillRect(145, -99, 19, 48);
      c.fillStyle = 'rgba(70,40,24,.8)'; for (const x of [-232, -206, -180, -154]) c.fillRect(x, -74, 9, 18);
      c.fillStyle = 'rgba(255,214,140,.5)'; c.fillRect(-128, -99, 236, 47);
      letreiro(c, true);
      c.globalCompositeOperation = 'lighter'; clarao(c, -10, -80, 120, '255,170,70', 0.32); clarao(c, -190, -78, 80, '255,160,60', 0.4); clarao(c, 232, -78, 84, '255,160,60', 0.34);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff0b8';
      for (let i = 0; i < 3; i++) for (let q = 0; q < 5; q++) { const u = (q + 0.5) / 5; c.beginPath(); c.arc(175 + i * 40 + 40 * u, -96 + 28 * u * (1 - u) + 2, 2.1, 0, TAU); c.fill(); }
    } });
  }

  function pecaNuvem(nome, w, r, tons = ['#bcdcea', '#dceff4', '#fbfdf8']) {
    peca(nome, w + 40, 120, w / 2 + 20, 90, c => {
      const b = [];
      for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1; b.push([u * w * 0.4, -12 - (1 - u * u) * 26 * (0.6 + r() * 0.6), 13 + (1 - u * u) * 22 * (0.7 + r() * 0.5)]); }
      const camada = (dx, dy, k, cor) => { c.fillStyle = cor; c.beginPath(); for (const [x, y, q] of b) { c.moveTo(x + dx + q * k, y + dy); c.arc(x + dx, y + dy, q * k, 0, TAU); } c.fill(); };
      c.save(); c.beginPath(); c.rect(-w, -200, w * 2, 203); c.clip();
      camada(0, 0, 1, tons[0]); camada(-1, -4, 0.93, tons[1]); camada(-3, -9, 0.82, tons[2]);
      c.restore();
    });
  }

  /* ---------- Obstáculos ---------- */
  const TR = '#3a1d14';
  function pecasObstaculos() {
    const base = (c, w) => { c.fillStyle = 'rgba(110,62,32,.38)'; c.beginPath(); c.ellipse(6, 2, w * 0.58, 7, 0, 0, TAU); c.fill(); };
    const monte = (c, w) => { // areia acumulada na base
      c.fillStyle = '#fbe5a8'; c.beginPath(); c.moveTo(-w * 0.56, 4); c.quadraticCurveTo(-w * 0.42, -5, -w * 0.22, 0); c.quadraticCurveTo(0, -4, w * 0.2, 0); c.quadraticCurveTo(w * 0.42, -6, w * 0.56, 4); c.fill();
    };
    const caixote = (c, x, y, s, r) => {
      c.fillStyle = '#8b4d25'; c.fillRect(x, y, s, s);
      const n = 4; for (let i = 0; i < n; i++) tabua(c, x + 3, y + 3 + i * (s - 6) / n, s - 6, (s - 6) / n - 1, ['#d08a48', '#eeb06b', '#a5622f'], r);
      c.save(); c.translate(x + s / 2, y + s / 2); c.rotate(Math.PI / 4); tabua(c, -s * 0.56, -s * 0.085, s * 1.12, s * 0.17, ['#b87238', '#e2a05c', '#8a4c22'], r); c.restore();
      for (const [a, b, w, h] of [[x, y, s, s * 0.16], [x, y + s * 0.84, s, s * 0.16], [x, y, s * 0.16, s], [x + s * 0.84, y, s * 0.16, s]]) {
        c.fillStyle = '#c27b3e'; c.fillRect(a, b, w, h); c.strokeStyle = '#7c421f'; c.lineWidth = 1.5; c.strokeRect(a, b, w, h);
      }
      c.fillStyle = '#efb473'; c.fillRect(x + 2, y + 2, s - 4, 2.6);
      c.fillStyle = '#4b2716'; for (const a of [0.08, 0.92]) for (const b of [0.08, 0.92]) { c.beginPath(); c.arc(x + s * a, y + s * b, 1.7, 0, TAU); c.fill(); }
      c.strokeStyle = TR; c.lineWidth = 3.4; c.strokeRect(x, y, s, s);
    };
    for (let v = 0; v < 3; v++) {
      const r = criarSorteio(90 + v);
      peca('barreira' + v, 116, 84, 58, 72, c => {
        base(c, 80);
        for (const x of [-31, 20]) { c.fillStyle = '#8f4f28'; c.fillRect(x, -62, 11, 63); c.fillStyle = '#bf7a41'; c.fillRect(x + 6, -61, 3, 61); c.strokeStyle = TR; c.lineWidth = 3.2; c.strokeRect(x, -62, 11, 63); }
        const cores = [['#d0823f', '#f0ab68', '#9a5526'], ['#c4532f', '#e87d50', '#8c3219'], ['#d0823f', '#f0ab68', '#9a5526']];
        [-57, -39, -21].forEach((y, i) => {
          c.save(); c.translate(0, y + 6); c.rotate((r() - 0.5) * 0.07);
          const t = cores[(i + v) % 3]; tabua(c, -40, -7, 80, 14, t, r);
          if ((i + v) % 3 === 1) { c.save(); c.beginPath(); c.rect(-40, -7, 80, 14); c.clip(); c.fillStyle = '#fbeccb'; for (let k = -44; k < 44; k += 24) { poli(c, [[k, 8], [k + 10, 8], [k + 20, -8], [k + 10, -8]]); c.fill(); } c.restore(); }
          c.strokeStyle = TR; c.lineWidth = 3.2; c.strokeRect(-40, -7, 80, 14);
          c.fillStyle = TR; for (const x of [-26, 26]) { c.beginPath(); c.arc(x, 0, 1.9, 0, TAU); c.fill(); }
          c.restore();
        });
        monte(c, 80);
      });
      peca('tronco' + v, 136, 72, 66, 60, c => {
        base(c, 98);
        const corpo = () => { c.beginPath(); c.moveTo(-34, -44); c.lineTo(38, -42); c.quadraticCurveTo(50, -38, 50, -21); c.quadraticCurveTo(50, -3, 38, 1); c.lineTo(-34, 1); c.closePath(); };
        c.strokeStyle = TR; c.lineWidth = 3.6;
        c.fillStyle = '#8a5330'; poli(c, [[14, -40], [24, -52], [32, -50], [28, -38]]); c.fill(); c.stroke();
        corpo(); c.fillStyle = '#8a5330'; c.fill(); c.save(); c.clip();
        c.fillStyle = '#b87a48'; c.fillRect(-40, -44, 100, 10); c.fillStyle = '#5f341e'; c.fillRect(-40, -11, 100, 14);
        c.lineWidth = 2; for (let i = 0; i < 15; i++) { const x = -16 + r() * 60, y = -40 + r() * 36, l = 9 + r() * 16; c.strokeStyle = i % 3 ? '#683a21' : '#d3965f'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + 2.5, x + l, y); c.stroke(); }
        c.fillStyle = '#7fa544'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-8 + i * 5 + r() * 5, -43 + r() * 3, 5, 3.4, 0, 0, TAU); c.fill(); }
        c.restore(); corpo(); c.stroke();
        c.fillStyle = '#e4b47a'; c.beginPath(); c.ellipse(-34, -21.5, 14, 22.5, 0, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = '#a86b3b'; c.lineWidth = 1.7; for (const k of [0.74, 0.5, 0.26]) { c.beginPath(); c.ellipse(-34, -21.5, 14 * k, 22.5 * k, 0.05, 0, TAU); c.stroke(); }
        monte(c, 98);
      });
      peca('caixa' + v, 92, 80, 46, 68, c => { base(c, 62); caixote(c, -30, -59, 60, r); monte(c, 62); });
      peca('caixas' + v, 136, 72, 68, 60, c => { base(c, 104); caixote(c, -52, -49, 50, r); caixote(c, 2, -49, 50, r); monte(c, 104); });
      peca('pedra' + v, 124, 76, 62, 64, c => {
        base(c, 92);
        const j = () => (r() - 0.5) * 5;
        const P = [[-46, 1], [-43, -22 + j()], [-28, -42 + j()], [-6, -52], [18, -49 + j() / 2], [36, -34 + j()], [46, -14 + j()], [46, 1]];
        const f = Boneco.curva(P, true, 0.08);
        c.fillStyle = '#8d8278'; c.fill(f); c.save(); c.clip(f);
        c.fillStyle = '#b9ac9b'; poli(c, [[-46, -20], [-28, -46], [-4, -56], [20, -52], [6, -32], [-22, -24]]); c.fill();
        c.fillStyle = '#d8cbb4'; poli(c, [[-28, -40], [-6, -54], [12, -51], [-2, -42], [-20, -34]]); c.fill();
        c.fillStyle = '#655b57'; poli(c, [[6, -32], [22, -50], [50, -16], [48, 4], [14, 4]]); c.fill();
        c.fillStyle = '#7a6f69'; poli(c, [[6, -32], [22, -50], [34, -34], [24, -18]]); c.fill();
        c.fillStyle = '#544a48'; c.fillRect(-50, -7, 100, 12);
        c.strokeStyle = '#4c4240'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-22, -24); c.lineTo(-12, -14); c.lineTo(-16, -4); c.moveTo(24, -18); c.lineTo(32, -8); c.stroke();
        c.fillStyle = '#6f9148'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(-40 + r() * 26, -14 + r() * 12, 2 + r() * 2, 0, TAU); c.fill(); }
        c.restore(); c.strokeStyle = TR; c.lineWidth = 3.6; c.stroke(f);
        monte(c, 92);
      });
    }
  }

  function pecaAreia(r) {
    peca('areia', 1024, 300, 0, 0, c => {
      const g = c.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, '#f6d794'); g.addColorStop(0.45, '#efc77f'); g.addColorStop(1, '#dba75f');
      c.fillStyle = g; c.fillRect(0, 0, 1024, 300);
      const cores = ['#e2b26c', '#fbe6ae', '#d9a560', '#fff1c4'];
      for (let i = 0; i < 620; i++) {
        const x = r() * 1000, y = 24 + r() * 272, k = 0.6 + y / 260, w = (5 + r() * 20) * k;
        c.globalAlpha = 0.4 + r() * 0.4; c.fillStyle = cores[i % 4];
        c.beginPath(); c.roundRect(x, y, Math.min(w, 1020 - x), 1.6 * k, 1); c.fill();
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { // seixos e conchas
        const x = 14 + r() * 990, y = 56 + r() * 200, s = 3 + r() * 5;
        c.fillStyle = '#b98249'; c.beginPath(); c.ellipse(x + 1, y + s * 0.4, s * 1.4, s * 0.6, 0, 0, TAU); c.fill();
        c.fillStyle = i % 4 ? '#d79f63' : '#f7e3cf'; c.beginPath(); c.ellipse(x, y, s * 1.2, s * 0.65, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,245,210,.7)'; c.beginPath(); c.ellipse(x - s * 0.3, y - s * 0.2, s * 0.5, s * 0.2, 0, 0, TAU); c.fill();
      }
    });
  }

  /* ---------- Preparação ---------- */
  const ILHAS = [
    { n: 'ilhaA', x: 300, w: 1040, q: [330, 760], palmas: [[215, 'coco'], [470, 'acai'], [492, 'acai2'], [640, 'coco2'], [905, 'coco']] },
    { n: 'ilhaB', x: 1790, w: 700, q: [430], palmas: [[180, 'acai'], [205, 'acai2'], [312, 'coco2'], [575, 'coco']] },
    { n: 'ilhaC', x: 2830, w: 960, q: [250, 560], palmas: [[150, 'coco2'], [400, 'coco'], [690, 'acai2'], [712, 'acai'], [800, 'coco2']] }
  ];
  const VOLTA_ILHAS = 4100;

  function preparar(escala) {
    const alvo = Math.min(3, Math.max(1, escala));
    if (nitidez && alvo <= nitidez * 1.05 && alvo > nitidez * 0.55) return;
    nitidez = alvo; carimbos.clear(); tomNoite = '#4a5a9c';
    const r = criarSorteio(2024);
    for (const i of ILHAS) pecaIlha(i.n, i.w, r, i.q);
    pecaPalmeira('coco', 158, 64, r); pecaPalmeira('coco2', 128, 56, r);
    pecaPalmeira('acai', 176, 42, r, true); pecaPalmeira('acai2', 158, 38, r, true);
    pecaPalmeira('grande', 232, 88, r);
    pecaBarco('barcoV', '#c4412f', '#d84a35'); pecaBarco('barcoA', '#23717f', '#eceadb'); pecaBarco('barcoG', '#2f8f63', '#e9a43a', true);
    pecaGuardaSol('solV', '#fbeed2', '#dd5a45'); pecaGuardaSol('solA', '#fde9a9', '#2f9aa3'); pecaGuardaSol('solL', '#fff3d6', '#ef9a3c');
    pecaPlaca(r); pecaJurubeba(criarSorteio(75));
    pecaNuvem('nuvem0', 260, r); pecaNuvem('nuvem1', 190, r); pecaNuvem('nuvem2', 330, r);
    peca('canoa', 170, 50, 85, 40, c => {
      c.fillStyle = 'rgba(125,80,45,.3)'; c.beginPath(); c.ellipse(4, 2, 72, 6, 0, 0, TAU); c.fill();
      c.fillStyle = '#6d3f26'; c.beginPath(); c.moveTo(-74, -24); c.quadraticCurveTo(0, -10, 74, -26); c.quadraticCurveTo(0, -34, -74, -24); c.fill();
      c.fillStyle = '#2f8f8b'; c.beginPath(); c.moveTo(-76, -25); c.quadraticCurveTo(0, -8, 76, -27); c.quadraticCurveTo(58, 0, 40, 2); c.lineTo(-42, 2); c.quadraticCurveTo(-62, -2, -76, -25); c.fill();
      c.strokeStyle = '#f6e6be'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-74, -23); c.quadraticCurveTo(0, -6, 74, -25); c.stroke();
    }, { veu: 0.2 });
    // perigos escurecem bem menos que o fundo, para continuarem legíveis
    tomNoite = '#b4bce4'; pecasObstaculos();
    tomNoite = null; pecaAreia(r); pecasDoTempo(r); pecasItens();
  }

  function pecasDoTempo(r) {
    for (const [n, w] of [['pesada0', 430], ['pesada1', 340]]) pecaNuvem(n, w, r, ['#475462', '#5a6876', '#73828f']);
    peca('lua', 90, 90, 45, 45, c => {
      c.fillStyle = '#f4f1dc'; c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.fill(); c.save(); c.clip();
      c.fillStyle = '#d9d8cb'; for (const [x, y, q] of [[-11, -8, 8], [9, -14, 4.5], [13, 6, 7], [-6, 14, 5.5], [-20, 8, 3.6], [2, 1, 3]]) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(90,100,150,.28)'; c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.arc(-7, -5, 34, 0, TAU, true); c.fill(); c.restore();
    });
    peca('lume', 200, 200, 100, 100, c => clarao(c, 0, 0, 100, '255,156,58', 0.62));
    peca('vagalume', 26, 26, 13, 13, c => { clarao(c, 0, 0, 13, '206,255,110', 0.75); c.fillStyle = '#f6ffc4'; c.beginPath(); c.arc(0, 0, 1.7, 0, TAU); c.fill(); });
    tomNoite = '#5a66a0';
    peca('tocha', 30, 80, 15, 72, c => {
      c.fillStyle = 'rgba(125,80,45,.3)'; c.beginPath(); c.ellipse(3, 1, 11, 3, 0, 0, TAU); c.fill();
      c.fillStyle = '#b98a4e'; c.fillRect(-2.4, -58, 4.8, 59); c.fillStyle = '#7d5830'; c.fillRect(-2.4, -58, 1.7, 59);
      c.fillStyle = '#6b4524'; for (const y of [-46, -31, -16]) c.fillRect(-2.8, y, 5.6, 1.8);
      c.fillStyle = '#5c3a20'; poli(c, [[-6.5, -68], [6.5, -68], [3.4, -56], [-3.4, -56]]); c.fill();
    });
    tomNoite = null;
  }

  function medidas(w, h, chao, c) {
    W = w; H = h; G = chao;
    const hz = G - HORIZONTE;
    const g = (y0, y1, ...cs) => { const q = c.createLinearGradient(0, y0, 0, y1); cs.forEach(([p, k]) => q.addColorStop(p, k)); return q; };
    grad = {
      buraco: g(0, 150, [0, '#7b4a2a'], [0.3, '#4e2c1c'], [0.8, '#2a1713'], [1, '#1d100f'])
    };
  }

  /* ---------- Fundo animado ---------- */
  function faixas(c, y0, y1, cores, pontos) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    cores.forEach((f, i) => g.addColorStop(pontos[i], f())); return g;
  }

  const OURO = [rgb('#fff6cf'), rgb('#ff8f45')], HALO = [rgb('#fff0af'), rgb('#ff9b55')];
  // Sol e lua. Devolve o reflexo que vai na água: { x, cor }.
  function astros(c, t) {
    const hz = G - HORIZONTE, alto = Math.max(74, hz * 0.3), limpo = 1 - A.nuvens;
    if (A.noite > 0.02) { // estrelas
      for (let g = 0; g < 4; g++) {
        c.globalAlpha = A.noite * limpo * (0.62 + 0.38 * Math.sin(t * (1.1 + g * 0.5) + g * 2)); c.fillStyle = g % 2 ? '#fff4d6' : '#dfe9ff';
        c.beginPath(); for (let i = g; i < 130; i += 4) { const x = acaso(i, 700) * W, y = Math.pow(acaso(i, 701), 1.25) * (hz - 20), q = 0.7 + acaso(i, 702) * 1.1; c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } c.fill();
      }
      c.globalAlpha = 1;
    }
    let reflexo = null;
    const sx = W * 0.74;
    if (A.sol > 0.001) {
      const y = misturar(hz + 46, alto, A.sol), p = 230 * (1 + 0.03 * Math.sin(t * 0.9)), baixo = 1 - A.sol, h = mescla(HALO[0], HALO[1], baixo);
      const g = c.createRadialGradient(sx, y, 10, sx, y, p);
      g.addColorStop(0, css(mescla([255, 250, 215], h, baixo), 0.95 * limpo)); g.addColorStop(0.16, css(h, 0.55 * limpo)); g.addColorStop(1, css(h, 0));
      c.fillStyle = g; c.fillRect(sx - 240, y - 240, 480, 480);
      c.fillStyle = css(mescla(OURO[0], OURO[1], baixo), limpo); c.beginPath(); c.arc(sx, y, 33 + 7 * baixo, 0, TAU); c.fill();
      reflexo = { x: sx, cor: css(mescla([255, 248, 205], OURO[1], baixo * 0.7), 0.6 * limpo * limitar(A.sol * 5, 0, 1)) };
    }
    if (A.lua > 0.001) {
      const x = W * 0.3, y = misturar(hz + 40, alto * 0.92, A.lua);
      c.globalAlpha = limpo; clarao(c, x, y, 150, '190,210,255', 0.42); por(c, 'lua', x, y); c.globalAlpha = 1;
      if (A.sol < 0.1) reflexo = { x, cor: css([214, 228, 255], 0.6 * limpo * limitar(A.lua * 3, 0, 1)) };
    }
    return reflexo;
  }

  function arcoIris(c) {
    const hz = G - HORIZONTE, R = Math.min(330, hz * 0.94), cores = ['#ff6b6b', '#ffa94d', '#ffe066', '#7bd88f', '#5cb8ff', '#b08cff'];
    c.save(); c.beginPath(); c.rect(0, 0, W, hz); c.clip(); c.globalAlpha = 0.42 * A.arco; c.lineWidth = R * 0.032;
    cores.forEach((k, i) => { c.strokeStyle = k; c.beginPath(); c.arc(W * 0.36, hz + 14, R - i * R * 0.031, Math.PI, TAU); c.stroke(); });
    c.restore();
  }

  const SEM_CLARAO = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // Nuvens carregadas e raios ao longe. O clarão é único e só decai: não pisca.
  function temporal(c, t, d) {
    if (A.nuvens < 0.01) return 0;
    const m = W + 620, hz = G - HORIZONTE;
    c.globalAlpha = Math.min(1, A.nuvens * 1.15);
    for (let i = 0; i < 11; i++) por(c, 'pesada' + i % 2, resto(i * m / 11 + acaso(i, 810) * 90 - t * (9 + i % 3 * 4) - d * 0.03, m) - 310, 34 + (i % 3) * Math.min(38, hz * 0.13) + A.nuvens * 14, 1.25 + acaso(i, 811) * 0.35);
    c.globalAlpha = 1;
    const raio = Clima.raio(t, A.trovoada);
    if (!raio || raio.u > 0.55) return 0;
    const luz = Math.pow(1 - raio.u / 0.55, 2), pts = [], x0 = raio.x * W;
    for (let i = 0, x = x0; i <= 9; i++) { pts.push([x, 40 + (hz - 50) * i / 9]); x += (raio.r() - 0.5) * 44; }
    c.lineJoin = 'round';
    for (const [w, a] of [[9, 0.18], [3, 0.95]]) {
      c.strokeStyle = `rgba(225,235,255,${a * luz})`; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      c.moveTo(pts[4][0], pts[4][1]); c.lineTo(pts[4][0] + 26, pts[5][1]); c.lineTo(pts[4][0] + 38, pts[6][1] + 8); c.stroke();
    }
    return SEM_CLARAO.matches ? 0 : luz;
  }

  function ave(c, x, y, s, fase, cor, corAsa) {
    const b = Math.sin(fase), k = b > 0 ? 1 : 0.6;
    c.save(); c.translate(x, y - b * s * 0.12); c.scale(s, s);
    c.fillStyle = corAsa; c.beginPath(); c.moveTo(-0.2, 0); c.quadraticCurveTo(-0.1, -b * 0.75 * k, -0.95, -b * 0.95); c.quadraticCurveTo(-0.15, -b * 0.35, 0.3, 0.05); c.fill();
    c.fillStyle = cor; c.beginPath(); c.ellipse(0, 0.02, 0.52, 0.13, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-0.4, 0); c.lineTo(-0.78, -0.08); c.lineTo(-0.74, 0.11); c.fill();
    c.beginPath(); c.arc(0.52, -0.05, 0.12, 0, TAU); c.fill();
    c.fillStyle = '#e0913a'; c.beginPath(); c.moveTo(0.6, -0.09); c.lineTo(0.9, 0); c.lineTo(0.6, 0.02); c.fill();
    c.fillStyle = cor; c.beginPath(); c.moveTo(-0.28, 0); c.quadraticCurveTo(0.12, -b * 0.8 * k, -0.25, -b * 1.12); c.quadraticCurveTo(0.35, -b * 0.5, 0.36, 0.02); c.fill();
    c.restore();
  }

  function agua(c, t, d, reflexo) {
    const hz = G - HORIZONTE;
    const solX = reflexo ? reflexo.x : 0;
    c.fillStyle = faixas(c, hz, G - 60, TONS.agua, [0, 0.28, 0.62, 1]); c.fillRect(0, hz, W, HORIZONTE);
    // ondulações: quanto mais perto, maiores e mais rápidas
    const claro = new Path2D(), escuro = new Path2D(), brilho = new Path2D();
    for (let l = 0; l < 15; l++) {
      const k = l / 14, y = hz + 4 + k * k * 178 + k * 12, vel = 0.05 + k * 0.33, cel = 80 + k * 70;
      const desl = d * vel + t * (3 + k * 9) * (l % 2 ? 1 : -0.6), i0 = Math.floor(desl / cel);
      for (let i = i0 - 1; (i * cel - desl) < W; i++) {
        const a = acaso(i, l), b = acaso(i, l + 40), pulsa = 0.55 + 0.45 * Math.sin(t * 1.5 + a * 20);
        const w = (12 + b * 34) * (0.5 + k * 0.8) * pulsa, x = i * cel - desl + a * cel * 0.7;
        (b > 0.45 ? claro : escuro).rect(x - w / 2, y + b * 5 + Math.sin(t * 1.2 + a * 9) * 1.2, w, 1 + k * 1.7);
      }
      const n = reflexo ? 3 + l * 0.6 : 0;                     // reflexo do sol ou da lua
      for (let i = 0; i < n; i++) {
        const w = (6 + 16 * acaso(i, l + 90)) * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 2.1 + l)));
        brilho.rect(solX + (acaso(i, l + 7) - 0.5) * (46 + k * 130) - w / 2, y + 3, w, 1.3 + k * 1.2);
      }
    }
    c.fillStyle = TONS.ondaEscura(0.34); c.fill(escuro);
    c.fillStyle = TONS.ondaClara(0.5); c.fill(claro);
    if (reflexo) { c.fillStyle = reflexo.cor; c.fill(brilho); }
  }

  const orla = x => 110 + 14 * Math.sin(x / 430 + 0.6) + 6 * Math.sin(x / 171);   // altura da linha d'água
  const PRAIA = 0.42;                                         // paralaxe da praia do fundo

  function praia(c, t, d) {
    const s = d * PRAIA, passo = 22;
    const linha = (f, w, cor) => {
      c.beginPath(); for (let x = -passo; x <= W + passo; x += passo) c.lineTo(x, G - f(x + s, x)); c.strokeStyle = cor; c.lineWidth = w; c.stroke();
    };
    const mare = x => 5 * Math.sin(t * 0.8 + x / 260) + 2.2 * Math.sin(t * 1.7 + x / 70);
    // raso clareando e espumas que chegam à margem
    c.fillStyle = TONS.raso(0.4); c.beginPath(); c.moveTo(-9, G);
    for (let x = -passo; x <= W + passo; x += passo) c.lineTo(x, G - orla(x + s) - 26 - mare(x + s) * 1.3); c.lineTo(W + 30, G); c.fill();
    for (let i = 0; i < 2; i++) {
      const u = resto(t * 0.12 + i * 0.5, 1);
      c.globalAlpha = Math.sin(u * Math.PI) * 0.75;
      linha(x => orla(x) + 46 * (1 - u) + 4 + 4 * Math.sin(x / 57 + i * 3) + 2 * Math.sin(x / 23 + t), 1.5 + u * 1.8, TONS.espuma());
    }
    c.globalAlpha = 1;
    // areia
    c.fillStyle = faixas(c, G - 170, G, TONS.areia, [0, 0.5, 1]); c.beginPath(); c.moveTo(-9, G + 2);
    for (let x = -passo; x <= W + passo; x += passo) c.lineTo(x, G - orla(x + s)); c.lineTo(W + 30, G + 2); c.fill();
    linha(x => orla(x) - 5, 11, TONS.molhada(0.4));         // areia molhada
    linha(x => orla(x) + 1 + mare(x) * 0.9, 9, TONS.raso(0.75));
    linha(x => orla(x) - 3 + mare(x) * 0.9, 3.2, TONS.espuma());
    // textura
    const a = new Path2D(), b = new Path2D(), cel = 58, i0 = Math.floor(s / cel) - 1;
    for (let i = i0; i * cel - s < W + cel; i++) for (let k = 0; k < 6; k++) {
      const u = acaso(i, k), v = acaso(i, k + 20), x = i * cel - s + u * cel, y = 6 + v * (orla(i * cel) - 34);
      (k % 2 ? a : b).rect(x, G - y, 6 + acaso(i, k + 50) * 16, 1.7);
    }
    c.fillStyle = TONS.grao(0.42); c.fill(a); c.fillStyle = TONS.graoLuz(0.7); c.fill(b);

    // objetos da praia, dos mais distantes para os mais próximos
    por(c, 'placa', W * 0.6 - s, G - 58);
    const casa = W * 0.58 + JURUBEBA_M * CFG.UN_POR_M * PRAIA;         // no meio da tela aos 75 m
    por(c, 'jurubeba', casa - s, G - 72);
    const aceso = A.noite * (1 - A.chuva), bloco = 470, j0 = Math.floor((s - 200) / bloco);
    for (let j = j0; j * bloco - s < W + 260; j++) {
      if (Math.abs(j * bloco + 405 - casa) > JURUBEBA_MEIA + 20) tocha(c, j * bloco - s + 405, t, j, aceso, W * 0.6 - s);
      const v = acaso(j, 304), x = j * bloco - s + acaso(j, 301) * 150, px = x + s;
      if (px > W * 0.6 - 230 && px < W * 0.6 + 230) continue;     // não encobre a placa
      if (px > casa - JURUBEBA_MEIA - 250 && px < casa + JURUBEBA_MEIA + 80) continue;   // nem o restaurante
      if (v < 0.55) {
        por(c, ['solV', 'solA', 'solL'][resto(j, 3)], x, G - 64);
        if (v < 0.22) por(c, ['solL', 'solV', 'solA'][resto(j, 3)], x + 170, G - 76);
      } else if (v < 0.78) {
        c.fillStyle = 'rgba(125,80,45,.3)'; c.beginPath(); c.ellipse(x + 14, G - 61, 46, 6, 0, 0, TAU); c.fill();
        palmeira(c, 'grande', x, G - 62, t, j);
      } else { por(c, 'canoa', x + 30, G - 62); }
    }
  }

  // Tochas na praia: acendem ao escurecer e a chuva apaga.
  function tocha(c, x, t, j, aceso, placa) {
    if (Math.abs(x - placa) < 150) return;
    const y = G - 70;
    por(c, 'tocha', x, y);
    if (aceso < 0.02) return;
    const f = 1 + 0.14 * Math.sin(t * 11 + j) + 0.08 * Math.sin(t * 23 + j * 3), v = 3 * Math.sin(t * 7 + j * 2);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = aceso; por(c, 'lume', x, y - 74, 0.95 * (0.94 + 0.06 * f)); c.restore();
    c.globalAlpha = aceso;
    for (const [cor, k] of [['#ff8a2b', 1], ['#ffe07a', 0.55]]) {
      const l = 7 * k, h = 24 * k * f; c.fillStyle = cor; c.beginPath(); c.moveTo(x - l, y - 68); c.quadraticCurveTo(x - l * 1.1, y - 68 - h * 0.5, x + v * k, y - 68 - h); c.quadraticCurveTo(x + l * 1.2, y - 68 - h * 0.45, x + l, y - 68); c.quadraticCurveTo(x, y - 63, x - l, y - 68); c.fill();
    }
    mariposas(c, x, y - 82, t, j, aceso);
  }

  function vagalumes(c, t, d) {
    const forca = A.noite * (1 - A.nuvens); if (forca < 0.02) return;
    const s = d * 0.3, cel = 74; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = Math.floor(s / cel) - 1; i * cel - s < W + cel; i++) {
      const a = acaso(i, 820), b = acaso(i, 821), brilho = Math.sin(t * (0.9 + a) + b * 20); if (brilho < 0.05) continue;
      c.globalAlpha = forca * brilho; por(c, 'vagalume', i * cel - s + a * cel + 16 * Math.sin(t * 0.7 + b * 9), G - 95 - b * 125 + 9 * Math.sin(t * 1.1 + a * 9));
    }
    c.restore();
  }

  /* ---------- Insetos ----------
     Só enfeitam: voam atrás da pista, nunca na frente dos perigos, e se abrigam da chuva. */
  const ASAS = [['#2f8df0', '#134a9c'], ['#ffd23f', '#d98a1c'], ['#ff8a3a', '#a8431c'], ['#fff6e0', '#d9b98a']];

  function borboleta(c, x, y, e, bate, giro, cor) {
    c.save(); c.translate(x, y); c.rotate(giro); c.scale(e, e);
    for (const l of [-1, 1]) {
      c.save(); c.scale(l * (0.22 + 0.78 * bate), 1);
      c.fillStyle = cor[1]; c.beginPath(); c.ellipse(6.6, -4.6, 7.4, 5.4, -0.6, 0, TAU); c.ellipse(5, 4.4, 5.2, 4.4, 0.6, 0, TAU); c.fill();
      c.fillStyle = cor[0]; c.beginPath(); c.ellipse(6.1, -4.3, 5.4, 3.7, -0.6, 0, TAU); c.ellipse(4.7, 4.1, 3.5, 2.9, 0.6, 0, TAU); c.fill();
      c.restore();
    }
    c.fillStyle = '#3a2018'; c.beginPath(); c.ellipse(0, 0, 1.3, 6.2, 0, 0, TAU); c.fill();
    c.strokeStyle = '#3a2018'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -5); c.lineTo(-3, -10); c.moveTo(0, -5); c.lineTo(3, -10); c.stroke();
    c.restore();
  }

  function libelula(c, x, y, lado, treme, cor) {
    c.save(); c.translate(x, y); c.scale(lado, 1); c.rotate(-0.08);
    c.fillStyle = 'rgba(236,250,255,.72)'; c.strokeStyle = 'rgba(50,90,110,.55)'; c.lineWidth = 0.7;
    for (const [px, g] of [[3, -1.15], [-1, -1.95]]) { c.beginPath(); c.ellipse(px + 9 * Math.cos(g + treme), 9 * Math.sin(g + treme), 10, 2.6, g + treme, 0, TAU); c.fill(); c.stroke(); }
    c.strokeStyle = cor; c.lineCap = 'round'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-19, 1.5); c.stroke();
    c.fillStyle = cor; c.beginPath(); c.ellipse(2, 0, 5, 2.9, 0, 0, TAU); c.fill();
    c.fillStyle = '#23313a'; c.beginPath(); c.arc(7.6, -0.4, 2.7, 0, TAU); c.fill();
    c.restore();
  }

  function insetos(c, t, d) {
    const forca = limitar((1 - A.noite * 1.5) * (1 - A.chuva * 2), 0, 1);
    if (forca < 0.02) return;
    c.globalAlpha = forca;
    // libélulas sobre a água: param no ar e disparam para outro ponto
    let s = d * 0.34, cel = 560;
    for (let i = Math.floor((s - 160) / cel); i * cel - s < W + 160; i++) {
      const f = t / 1.7 + acaso(i, 850) * 9, k = Math.floor(f), u = suavizar((f - k) / 0.3);
      const alvo = n => [acaso(i, n + 860) * 230, acaso(i, n + 1860) * 70], a = alvo(k), b = alvo(k + 1);
      libelula(c, i * cel - s + 120 + misturar(a[0], b[0], u), G - 128 - misturar(a[1], b[1], u) + 2.5 * Math.sin(t * 3 + i), b[0] >= a[0] ? 1 : -1, 0.16 * Math.sin(t * 38 + i), i % 2 ? '#d8412f' : '#1f9d8f');
    }
    // borboletas sobre a praia
    s = d * PRAIA; cel = 250;
    for (let i = Math.floor((s - 120) / cel); i * cel - s < W + 120; i++) {
      const a = acaso(i, 840), b = acaso(i, 841); if (a < 0.3) continue;
      const x = i * cel - s + a * cel + 46 * Math.sin(t * 0.55 + b * 9) + 16 * Math.sin(t * 1.6 + a * 20);
      const y = G - 84 - b * 105 - 20 * Math.sin(t * 0.9 + a * 12) - 5 * Math.sin(t * 5.2 + b * 7);
      borboleta(c, x, y, 0.95 + 0.4 * acaso(i, 842), Math.abs(Math.cos(t * (6.5 + 2 * b) + a * 9)), 0.35 * Math.sin(t * 0.8 + b * 9), ASAS[Math.floor(acaso(i, 843) * 4)]);
    }
    c.globalAlpha = 1;
  }

  // Mariposas rodeando a chama das tochas.
  function mariposas(c, x, y, t, j, aceso) {
    c.globalAlpha = aceso;
    for (let k = 0; k < 3; k++) {
      const a = t * (2.1 + k * 0.7) * (k % 2 ? 1 : -1) + j * 2 + k * 2.1, px = x + Math.cos(a) * (17 + k * 6) + 3 * Math.sin(t * 9 + k), py = y + Math.sin(a * 1.3) * (12 + k * 4), q = 1.4 + 3.2 * Math.abs(Math.sin(t * 17 + k * 2));
      c.fillStyle = '#f3dfb4'; c.beginPath(); c.ellipse(px - q * 0.7, py - 1, q, 2.6, 0.5, 0, TAU); c.ellipse(px + q * 0.7, py - 1, q, 2.6, -0.5, 0, TAU); c.fill();
      c.fillStyle = '#7a5836'; c.beginPath(); c.ellipse(px, py, 1, 2.9, 0, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }

  // Fila de saúvas levando folhas pela areia. Miúdas, para ninguém confundir com um perigo.
  function sauvas(c, pi, d, ex, t) {
    const seco = 1 - A.chuva * 2; if (seco < 0.02) return;
    const cel = 760, anda = t * 13, ini = d - ex - anda;
    for (let g = Math.floor((ini - 200) / cel); g * cel < ini + W; g++) {
      const n = 5 + Math.floor(acaso(g, 870) * 4);
      for (let i = 0; i < n; i++) {
        const wx = g * cel + acaso(g, 871) * 420 + i * 21 + 5 * acaso(g + i, 872) + anda, x = ex + wx - d;
        if (x < -12 || x > W + 12) continue;
        let livre = 60;                       // somem aos poucos perto dos perigos e dos buracos
        for (const p of pi.perigos) livre = Math.min(livre, Math.max(p.x0 - wx, wx - p.x1));
        const a = seco * limitar((livre - 8) / 30, 0, 1); if (a < 0.02) continue;
        const y = G - pi.altura(wx) - 1.5, m = Math.sin(t * 16 + i * 2);
        c.globalAlpha = a; c.strokeStyle = c.fillStyle = '#5a1f12'; c.lineWidth = 0.9; c.beginPath();
        for (const q of [-2.2, 0, 2.2]) { c.moveTo(x + q, y - 2.6); c.lineTo(x + q * 1.5 + m * (q ? 1.1 : -1.1), y + 1.2); } c.stroke();
        c.beginPath(); c.ellipse(x - 3.4, y - 3, 2.6, 1.9, 0, 0, TAU); c.ellipse(x, y - 3, 1.7, 1.3, 0, 0, TAU); c.ellipse(x + 3.2, y - 3.4, 1.8, 1.6, 0, 0, TAU); c.fill();
        if (acaso(g * 9 + i, 873) > 0.25) { c.fillStyle = i % 2 ? '#7cc142' : '#4f9e3a'; c.beginPath(); c.moveTo(x + 3, y - 4.5); c.quadraticCurveTo(x - 7, y - 7, x - 5 + m * 0.5, y - 14); c.quadraticCurveTo(x + 5, y - 12, x + 3, y - 4.5); c.fill(); }
      }
    }
    c.globalAlpha = 1;
  }

  // Poça, anel de impacto e riscos que se abrem do ponto onde o inseto foi esmagado.
  function estouro(c, s, claro, cor) {
    const some = limitar((1.1 - s) / 0.4, 0, 1), q = 1 - Math.pow(1 - limitar(s / 0.16, 0, 1), 3);
    c.fillStyle = cor; c.globalAlpha = 0.55 * some; c.beginPath(); c.ellipse(0, 1, 52 * q, 5.5 * q, 0, 0, TAU);
    for (const [x, r] of [[-61, 4], [58, 5], [70, 2.6]]) { c.moveTo(x * q + r, 1); c.ellipse(x * q, 1, r * q, r * 0.4 * q, 0, 0, TAU); } c.fill();
    const u = s / 0.26;
    if (u < 1) {
      const v = 1 - (1 - u) * (1 - u);
      c.globalAlpha = 1 - u; c.strokeStyle = '#fffbe6'; c.lineWidth = 7 * (1 - u) + 1; c.beginPath(); c.ellipse(0, -14, 22 + 50 * v, 12 + 26 * v, 0, 0, TAU); c.stroke();
      for (const [k, w] of [['#2a120e', 8], [claro, 4.4]]) {
        c.strokeStyle = k; c.lineWidth = w * (1 - u * 0.7); c.beginPath();
        for (let i = 0; i < 7; i++) { const a = Math.PI * (1.02 + 0.96 * i / 6), l = i % 2 ? 1 : 1.25, e = Math.cos(a), f = Math.sin(a); c.moveTo(e * (24 + 40 * v) * l, -10 + f * (16 + 34 * v) * l); c.lineTo(e * (34 + 52 * v) * l, -10 + f * (24 + 46 * v) * l); }
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  }

  /* Inseto inimigo: besouro-de-chifre ou tocandira, virado para quem vem correndo. */
  function inimigo(c, p, x, y, t) {
    const morto = p.morto !== undefined, idade = morto ? Math.max(0, t - p.morto) : 0; if (idade > 1.1) return;
    const luz = [0, 1, 2].map(i => misturar(1, [0.72, 0.76, 0.92][i], A.noite));
    const k = h => css([1, 3, 5].map((q, i) => parseInt(h.slice(q, q + 2), 16) * luz[i]));
    const formiga = p.variante % 2, traco = k('#2a120e'), casco = k(formiga ? '#d9441f' : '#8ccf33'), escuro = k(formiga ? '#8c2413' : '#4f8f22'), claro = k(formiga ? '#ff9a5c' : '#d6f58a');
    const fase = p.x / 7, pulo = morto ? 0 : Math.abs(Math.sin(fase)) * 1.6;
    c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round';
    if (morto) {
      estouro(c, idade, claro, casco);
      // achata num instante, treme como gelatina e assenta
      const mola = Math.exp(-idade * 11) * Math.cos(idade * 42), a = limitar(idade / 0.05, 0, 1);
      c.globalAlpha = limitar((1.1 - idade) / 0.35, 0, 1);
      c.scale(misturar(1, 1.42 - 0.22 * mola, a), misturar(1, 0.25 + 0.17 * mola, a));
    }
    else { c.fillStyle = 'rgba(50,20,14,.32)'; c.beginPath(); c.ellipse(0, 2, 34, 4.5, 0, 0, TAU); c.fill(); }
    // três pares de pernas, em passada alternada
    for (const [cor, w] of [[traco, 5.4], [escuro, 2.2]]) {
      c.strokeStyle = cor; c.lineWidth = w; c.beginPath();
      for (let i = 0; i < 6; i++) {
        const f = fase + (i % 2 ? Math.PI : 0) + i, px = -13 + Math.floor(i / 2) * 13, ab = (Math.floor(i / 2) - 1) * 9 + (i % 2 ? 4 : -4);
        c.moveTo(px, -13); c.lineTo(px + ab, -15 - (morto ? 0 : 2 * Math.max(0, Math.sin(f)))); c.lineTo(px + ab * 1.55 + 4 * Math.cos(f), morto ? 0 : -3.2 * Math.max(0, Math.sin(f)));
      } c.stroke();
    }
    c.translate(0, -pulo); c.strokeStyle = traco; c.lineWidth = 3.2;
    const bola = (cx, cy, rx, ry, cor, g = 0) => { c.fillStyle = cor; c.beginPath(); c.ellipse(cx, cy, rx, ry, g, 0, TAU); c.fill(); c.stroke(); };
    if (formiga) { // tocandira: gomos, ferrão e mandíbulas
      c.fillStyle = traco; c.beginPath(); c.moveTo(29, -22); c.lineTo(38, -15); c.lineTo(28, -15); c.fill();
      bola(17, -22, 14, 11.5, casco, 0.12); bola(-1, -18, 7.5, 7, escuro);
      c.lineWidth = 2; c.strokeStyle = escuro; c.beginPath(); c.moveTo(15, -32); c.quadraticCurveTo(19, -22, 15, -12); c.moveTo(22, -31); c.quadraticCurveTo(26, -22, 22, -13); c.stroke();
    } else {       // besouro: casco listrado e chifre
      c.fillStyle = casco; c.beginPath(); c.moveTo(-14, -9); c.bezierCurveTo(-18, -44, 31, -46, 32, -9); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = 2.4; c.strokeStyle = escuro; c.beginPath(); c.moveTo(2, -34); c.quadraticCurveTo(8, -22, 5, -11); c.moveTo(15, -35); c.quadraticCurveTo(22, -23, 20, -11); c.stroke();
    }
    c.strokeStyle = claro; c.lineWidth = 2.6; c.beginPath(); c.moveTo(formiga ? 9 : 4, formiga ? -28 : -36.5); c.lineTo(formiga ? 16 : 13, formiga ? -30 : -37); c.stroke();
    // cabeça zangada
    c.strokeStyle = traco; c.lineWidth = 3.2; bola(-18, -19, 11.5, 10.5, formiga ? casco : escuro);
    if (!formiga) { c.fillStyle = k('#f1e3b4'); c.beginPath(); c.moveTo(-24, -28); c.quadraticCurveTo(-37, -31, -34, -42); c.quadraticCurveTo(-27, -36, -15, -29.5); c.closePath(); c.fill(); c.stroke(); }
    else { c.lineWidth = 2.2; c.beginPath(); for (const q of [0, 5]) { c.moveTo(-20 + q, -28); c.quadraticCurveTo(-23 + q, -39, -31 + q * 2, -38 + 2 * Math.sin(t * 9 + q)); } c.stroke(); }
    const abre = morto ? 2 : 2 + 2 * Math.sin(t * 10); c.lineWidth = 3; c.beginPath(); c.moveTo(-27, -15); c.quadraticCurveTo(-35, -17 - abre, -36, -11 - abre); c.moveTo(-26, -12); c.quadraticCurveTo(-33, -8 + abre, -36, -10 + abre * 0.6); c.stroke();
    if (morto) { c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(-25, -26); c.lineTo(-17, -16); c.moveTo(-17, -26); c.lineTo(-25, -16); c.stroke(); }
    else {
      c.fillStyle = '#ffe14a'; c.beginPath(); c.ellipse(-21, -20.5, 4.6, 4.8, 0, 0, TAU); c.fill(); c.fillStyle = '#c3150f'; c.beginPath(); c.arc(-22.4, -19.8, 2.1, 0, TAU); c.fill();
      c.lineWidth = 3; c.beginPath(); c.moveTo(-28, -23.5); c.lineTo(-15, -27.5); c.moveTo(-28, -23.5); c.lineTo(-24, -22); c.stroke();
    }
    c.restore();
  }

  // Riscos de chuva calculados pelo tempo: param junto com o jogo na pausa.
  function riscos(c, t, d, n, vel, comp, par, cor, larg, topo, base) {
    const incl = 0.3, m = W + 160, alt = base - topo + comp; c.strokeStyle = cor; c.lineWidth = larg; c.lineCap = 'butt'; c.beginPath();
    for (let i = 0; i < n; i++) {
      const v = vel * (0.85 + acaso(i, 830) * 0.3), y = topo + resto(acaso(i, 831) * alt + t * v, alt) - comp, x = resto(acaso(i, 832) * m - t * v * incl - d * par, m) - 40;
      c.moveTo(x, y); c.lineTo(x - comp * incl, y + comp);
    }
    c.stroke();
  }

  function fundo(c, t, d, ambiente) {
    A = ambiente;
    const hz = G - HORIZONTE;
    c.fillStyle = faixas(c, 0, hz, TONS.ceu, [0, 0.55, 0.86, 1]); c.fillRect(0, 0, W, hz + 1);
    const reflexo = astros(c, t);
    if (A.arco > 0.01) arcoIris(c);
    const nv = [['nuvem2', 80, 0.34, 7, 0.02], ['nuvem0', 640, 0.2, 10, 0.03], ['nuvem1', 1080, 0.52, 6, 0.018], ['nuvem1', 1500, 0.28, 9, 0.026]];
    c.globalAlpha = 1 - 0.9 * A.nuvens;
    for (const [n, x, y, v, p] of nv) { const m = Math.max(W, 1280) + 460; por(c, n, resto(x + 230 - t * v - d * p, m) - 230, 40 + (hz - 60) * y); }
    c.globalAlpha = 1;
    const luz = temporal(c, t, d);
    if (luz) { c.fillStyle = `rgba(190,210,255,${0.3 * luz})`; c.fillRect(0, 0, W, hz); }
    // bandos de garças e gaivotas, que se recolhem à noite
    const aves = 1 - Math.max(A.noite, A.nuvens);
    c.globalAlpha = aves;
    for (let b = 0; b < 3 && aves > 0.02; b++) {
      const m = W + 700, x0 = resto(b * 610 + 260 + t * (24 + b * 7) - d * 0.03, m) - 300, y0 = 60 + (hz - 130) * (0.2 + b * 0.3);
      for (let i = 0; i < 3 + b; i++) {
        const fx = x0 - i * 34, fy = y0 + (i % 2 ? 1 : -1) * i * 7 + Math.sin(t * 0.9 + b + i) * 5;
        ave(c, fx, fy, 14 + b * 3, t * (7 - b) + i * 1.3, '#fffdf4', '#cddfe2');
      }
    }
    c.globalAlpha = 1;
    // margem distante
    c.fillStyle = TONS.longe[0](); c.beginPath(); c.moveTo(0, hz + 1);
    for (let x = 0; x <= W + 8; x += 8) { const i = Math.floor((x + d * 0.015) / 8); c.lineTo(x, hz - 9 - 8 * acaso(i, 3) - 6 * Math.sin(i / 19)); } c.lineTo(W, hz + 1); c.fill();
    c.fillStyle = TONS.longe[1](); c.beginPath(); c.moveTo(0, hz + 1);
    for (let x = 0; x <= W + 6; x += 6) { const i = Math.floor((x + d * 0.025) / 6); c.lineTo(x, hz - 4 - 5 * acaso(i, 5) - 3 * Math.sin(i / 11)); } c.lineTo(W, hz + 1); c.fill();

    agua(c, t, d, reflexo);
    const barco = (n, x, y, p, esc, v) => {
      const m = 1900, bx = resto(x + t * v - d * p + 200, m) - 200;
      por(c, n, bx, hz + y + Math.sin(t * 1.3 + x) * 1.8, esc, 0.022 * Math.sin(t * 1.05 + x));
    };
    barco('barcoG', 60, 22, 0.07, 0.55, 5);
    barco('barcoV', 980, 26, 0.09, 0.5, -3);

    for (const i of ILHAS) {
      const x = resto(i.x - d * 0.17 + 1100, VOLTA_ILHAS) - 1100, y = G - 176;
      if (x > W + 60 || x + i.w < -60) continue;
      for (const [px, n] of i.palmas) if (n[0] === 'a') palmeira(c, n, x + px, y - 24, t, px);
      por(c, i.n, x, y);
      for (const [px, n] of i.palmas) if (n[0] === 'c') palmeira(c, n, x + px, y - 7, t, px);
    }
    barco('barcoV', 130, 74, 0.24, 0.92, 3);
    barco('barcoA', 610, 68, 0.21, 0.72, -4);
    barco('barcoG', 1500, 72, 0.23, 0.85, -5);
    praia(c, t, d);
    vagalumes(c, t, d);
    insetos(c, t, d);
    // luz geral: rasante ao entardecer e ao amanhecer, acinzentada no temporal
    const quente = Math.max(A.poente * 0.42, A.aurora * 0.3);
    if (quente > 0.01 || A.nuvens > 0.01) { c.globalCompositeOperation = 'multiply'; c.fillStyle = css(mescla(mescla([255, 255, 255], [255, 178, 128], quente), [150, 168, 190], A.nuvens * 0.62)); c.fillRect(0, 0, W, G + 10); c.globalCompositeOperation = 'source-over'; }
    if (A.chuva > 0.01) {
      c.fillStyle = `rgba(196,210,222,${0.16 * A.chuva})`; c.fillRect(0, 0, W, G + 10);
      riscos(c, t, d, Math.round(150 * A.chuva), 820, 17, 0.2, 'rgba(232,242,250,.5)', 1.2, 0, G + 10);
    }
    if (luz) { c.fillStyle = `rgba(190,210,255,${0.12 * luz})`; c.fillRect(0, 0, W, G + 10); }
  }

  /* Chuva à frente: poucos riscos, finos e claros, para não esconder os perigos. */
  function frente(c, pi, d, ex, t) {
    if (A.chuva < 0.01) return;
    riscos(c, t, d, Math.round(42 * A.chuva), 1350, 34, 1, 'rgba(238,246,252,.45)', 1.5, 0, H);
    // pingos batendo na areia
    const cel = 46, ini = d - ex, anel = new Path2D(), gota = new Path2D();
    for (let i = Math.floor(ini / cel); i * cel < ini + W; i++) {
      const f = t / 0.42 + acaso(i, 840), k = Math.floor(f), u = f - k; if (acaso(i, k + 841) > A.chuva) continue;
      const wx = (i + acaso(i, k + 900)) * cel; if (pi.perigos.some(p => p.tipo === 'buraco' && wx > p.x0 && wx < p.x1)) continue;
      const x = ex + wx - d, y = G - pi.altura(wx) + 5, q = 2 + u * 7;
      anel.moveTo(x + q, y); anel.ellipse(x, y, q, q * 0.32, 0, 0, TAU);
      if (u < 0.6) for (const l of [-1, 1]) { const gx = x + l * u * 11, gy = y - 26 * u * (0.62 - u) * 2.2; gota.moveTo(gx + 1.2, gy); gota.arc(gx, gy, 1.2, 0, TAU); }
    }
    c.strokeStyle = 'rgba(222,236,250,.5)'; c.lineWidth = 1.1; c.stroke(anel); c.fillStyle = 'rgba(232,243,255,.75)'; c.fill(gota);
  }

  /* ---------- Pista ---------- */
  function pista(c, pi, d, ex, t) {
    pi.mover(d);
    const mundo = x => ex + x - d, ini = d - ex - 12, fim = d - ex + W + 12;
    const buracos = pi.perigos.filter(p => p.tipo === 'buraco' && p.x1 > ini && p.x0 < fim);
    // interior dos buracos
    for (const b of buracos) {
      const x0 = mundo(b.x0) - 6, x1 = mundo(b.x1) + 6, y = G - b.nivel, f = y + CFG.BURACO_FUNDO;
      c.save(); c.translate(0, y); c.fillStyle = grad.buraco; c.fillRect(x0, 4, x1 - x0, H - y);
      c.fillStyle = '#8a5531'; c.beginPath(); c.moveTo(x0, 4);
      for (let i = 0; i <= 10; i++) c.lineTo(x0 + (x1 - x0) * i / 10, 15 + acaso(i, b.variante) * 9); c.lineTo(x1, 4); c.fill();
      c.fillStyle = 'rgba(160,104,62,.5)'; for (let i = 0; i < 9; i++) { const u = acaso(i, b.variante + 9), v = acaso(i, b.variante + 19); c.beginPath(); c.ellipse(x0 + 14 + u * (x1 - x0 - 28), 34 + v * 50, 4 + u * 4, 2.6, 0, 0, TAU); c.fill(); }
      c.restore();
      // água no fundo
      c.fillStyle = '#8f5f38'; c.fillRect(x0, f - 5, x1 - x0, H - f + 10);
      c.fillStyle = 'rgba(52,26,16,.45)'; c.fillRect(x0, f - 5, x1 - x0, 4);
      c.fillStyle = '#2c6f7c'; c.beginPath(); c.ellipse((x0 + x1) / 2, f + 1, (x1 - x0) * 0.4, 6, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(190,235,230,.7)'; c.beginPath(); c.ellipse((x0 + x1) / 2 - 8 + 4 * Math.sin(t * 2), f - 0.5, (x1 - x0) * 0.17, 1.4, 0, 0, TAU); c.fill();
    }
    // trechos de areia entre os buracos
    const trechos = []; let a = ini;
    for (const b of buracos) { if (b.x0 > a) trechos.push([a, b.x0, true]); a = b.x1; }
    if (a < fim) trechos.push([a, fim, false]);
    const corpo = new Path2D(), topo = [], fundoY = H + 20;
    trechos.forEach(([p, q], i) => {
      const l = []; for (let x = p; x < q; x += 9) l.push([mundo(x), G - pi.altura(x)]); l.push([mundo(q), G - pi.altura(q)]);
      topo.push(l);
      l.forEach((v, k) => k ? corpo.lineTo(v[0], v[1]) : corpo.moveTo(v[0], v[1]));
      const dir = mundo(q), esq = mundo(p), corteD = i < trechos.length - 1 || trechos[i][2], corteE = i > 0 || p !== ini;
      const parede = (x, y0, sinal, desce) => { const n = 7, s = []; for (let k = 1; k <= n; k++) s.push([x + sinal * (k % 2 ? 4 : -1), y0 + (fundoY - y0) * k / n]); return desce ? s : s.reverse(); };
      if (corteD) parede(dir, l[l.length - 1][1], -1, true).forEach(v => corpo.lineTo(v[0], v[1])); else corpo.lineTo(dir, fundoY);
      if (corteE) parede(esq, l[0][1], 1, false).forEach(v => corpo.lineTo(v[0], v[1])); else corpo.lineTo(esq, fundoY);
      corpo.closePath();
    });
    c.save(); c.clip(corpo);
    const ar = pecas.areia, y0 = G - CFG.DESNIVEL_MAX - 4;
    for (let x = -resto(d, 1024) + ex - 1024 * Math.ceil(ex / 1024); x < W; x += 1024) c.drawImage(ar.t, x, y0, 1024.6, 300);
    if (H > y0 + 300) { c.fillStyle = '#dba75f'; c.fillRect(0, y0 + 299, W, H); }
    c.lineJoin = 'round';
    const faixa = (dy, w, cor) => { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (const l of topo) l.forEach((v, k) => k ? c.lineTo(v[0], v[1] + dy) : c.moveTo(v[0], v[1] + dy)); c.stroke(); };
    faixa(18, 12, 'rgba(196,134,78,.55)'); faixa(10, 9, '#fdeebb'); faixa(2, 9, '#6a3520');
    for (const b of buracos) for (const x of [mundo(b.x0), mundo(b.x1)]) { // borda interna
      c.fillStyle = 'rgba(120,66,34,.45)'; c.fillRect(x - 9, G - b.nivel + 5, 18, H);
    }
    if (A.noite > 0.005 || A.poente > 0.005 || A.aurora > 0.005 || A.nuvens > 0.005) { // a pista acompanha a luz, mas menos que o fundo
      c.globalCompositeOperation = 'multiply'; c.fillStyle = TONS.pista(); c.fillRect(0, y0 - 10, W, H); c.globalCompositeOperation = 'source-over';
    }
    if (A.noite > 0.01) { c.fillStyle = `rgba(62,74,150,${0.24 * A.noite})`; c.fillRect(0, y0 - 10, W, H); }
    if (A.chuva > 0.01) { c.fillStyle = `rgba(38,56,96,${0.2 * A.chuva})`; c.fillRect(0, y0 - 10, W, H); faixa(9, 3, `rgba(215,232,250,${0.45 * A.chuva})`); }
    c.restore();
    for (const b of buracos) { // quina escura marca bem o vão
      const y = G - b.nivel; c.fillStyle = '#6a3520';
      for (const [x, s] of [[mundo(b.x0), -1], [mundo(b.x1), 1]]) { c.beginPath(); c.moveTo(x + s * 4, y); c.lineTo(x - s * 3, y); c.lineTo(x - s * 1, y + 13); c.lineTo(x + s * 4, y + 24); c.fill(); }
    }
    sauvas(c, pi, d, ex, t);
    for (const p of pi.perigos) if (p.tipo !== 'inseto' && p.morto !== undefined) continue;     // quebrado
      else if (p.tipo === 'inseto') { const x = mundo(p.x); if (x > -60 && x < W + 60) inimigo(c, p, x, G - p.nivel, t); }
      else if (p.tipo !== 'buraco') por(c, p.tipo + p.variante % 3, mundo(p.x), G - p.nivel);
  }

  // Água de coco e açaí: flutuam com um halo para chamar a atenção em qualquer luz.
  function itens(c, pi, d, ex, t) {
    for (const i of pi.itens) {
      const x = ex + i.x - d; if (i.pego || x < -70 || x > W + 70) continue;
      const y = G - i.y + 5 * Math.sin(t * 3.2 + i.x), q = 1 + 0.06 * Math.sin(t * 5 + i.x);
      clarao(c, x, y, 58 * q, i.tipo === 'coco' ? '255,250,190' : '226,170,255', 0.85);
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
      for (let k = 0; k < 8; k++) { const a = t * 0.8 + k * TAU / 8, r0 = 36 * q, r1 = r0 + (k % 2 ? 5 : 9); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); } c.stroke();
      por(c, i.tipo, x, y, 1, 0.09 * Math.sin(t * 2.3 + i.x));
    }
  }
  function pecasItens() {
    peca('coco', 80, 90, 40, 52, c => {
      c.strokeStyle = TR; c.lineWidth = 3.4;
      // canudo e guarda-solzinho
      c.lineWidth = 7.4; c.beginPath(); c.moveTo(6, -14); c.lineTo(14, -38); c.lineTo(23, -41); c.stroke(); c.strokeStyle = '#ff5f57'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#fff'; c.setLineDash([3, 5]); c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
      c.strokeStyle = TR; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -14); c.lineTo(-15, -38); c.stroke();
      c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(-32, -28); c.quadraticCurveTo(-24, -47, -17, -44); c.quadraticCurveTo(-4, -44, 1, -36); c.quadraticCurveTo(-16, -38, -32, -28); c.fill(); c.lineWidth = 2.6; c.stroke();
      // coco verde com a tampa cortada
      c.beginPath(); c.moveTo(-23, -12); c.bezierCurveTo(-36, 8, -20, 32, 0, 32); c.bezierCurveTo(20, 32, 36, 8, 23, -12); c.closePath(); c.fillStyle = '#5fae3a'; c.fill(); c.save(); c.clip();
      c.fillStyle = '#3f8429'; c.beginPath(); c.ellipse(20, 16, 14, 26, -0.4, 0, TAU); c.fill(); c.fillStyle = '#9bdc62'; c.beginPath(); c.ellipse(-16, 4, 5, 12, 0.3, 0, TAU); c.fill(); c.restore(); c.lineWidth = 3.4; c.stroke();
      c.fillStyle = '#fffdf2'; c.beginPath(); c.ellipse(0, -12, 23, 7.4, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#cdeff2'; c.beginPath(); c.ellipse(0, -11.4, 14, 3.8, 0, 0, TAU); c.fill();
      c.strokeStyle = '#ff5f57'; c.lineWidth = 4; c.beginPath(); c.moveTo(5.6, -12); c.lineTo(8, -20); c.stroke();
    });
    peca('acai', 84, 76, 42, 40, c => {
      c.strokeStyle = TR; c.lineWidth = 3.4;
      c.fillStyle = '#4a1a5c'; c.beginPath(); c.moveTo(-30, -6); c.quadraticCurveTo(-20, -27, 0, -26); c.quadraticCurveTo(20, -27, 30, -6); c.fill(); c.stroke();
      c.fillStyle = '#7a3592'; c.beginPath(); c.ellipse(-8, -16, 12, 5, -0.3, 0, TAU); c.fill();
      for (const [x, y] of [[-13, -20], [1, -25], [14, -19]]) { c.fillStyle = '#ffe9a0'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 7, 5, 0.2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d9a94a'; c.beginPath(); c.arc(x, y, 1.4, 0, TAU); c.fill(); }
      c.fillStyle = '#e0a650'; for (const [x, y] of [[-21, -11], [-3, -14], [7, -12], [21, -10], [-12, -9]]) { c.beginPath(); c.arc(x, y, 2.3, 0, TAU); c.fill(); }
      // cuia
      c.lineWidth = 3.4; c.fillStyle = '#8a4a26'; c.beginPath(); c.moveTo(-34, -7); c.quadraticCurveTo(-30, 26, 0, 27); c.quadraticCurveTo(30, 26, 34, -7); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = '#5f2f18'; c.beginPath(); c.ellipse(22, 14, 16, 20, 0, 0, TAU); c.fill(); c.strokeStyle = '#e9b76a'; c.lineWidth = 2.2; c.beginPath(); for (let x = -36; x < 36; x += 9) { c.moveTo(x, 6); c.lineTo(x + 4.5, 0.5); c.lineTo(x + 9, 6); } c.stroke(); c.restore(); c.stroke();
    });
  }

  return { itens, preparar, medidas, fundo, pista, frente, ave, acaso, get pecas() { return pecas; } };
})();
