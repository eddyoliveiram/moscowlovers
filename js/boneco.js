'use strict';
/* Esqueleto, animações e desenho comuns a todos os personagens.
   Medidas no "espaço do boneco": 225 de altura, origem no chão sob o corpo,
   y para baixo. Cada personagem fornece só a aparência (ver eddy.js, leko.js, jana.js, gabi.js e turma.js),
   então todos correm, saltam e caem com exatamente a mesma física. */

const Boneco = (() => {
  const K = CFG.ALTURA_EDDY / 225;      // espaço do boneco -> tela lógica
  const PASSADA = 150;                  // unidades de pista por ciclo (dois passos)
  const PASSADA_B = PASSADA / K;        // o mesmo, no espaço do boneco
  const APOIO = 0.32;                   // fração do ciclo com o pé no chão
  const COXA = 33, CANELA = 33;

  /* ---------- Poses ---------- */
  // Uma pose é um objeto numérico; misturar poses é interpolar cada campo.
  const CAMPOS = ['hx', 'hy', 'inc', 'cab', 'nx', 'ny', 'na', 'fx', 'fy', 'fa',
    'nS', 'nE', 'fS', 'fE', 'giro', 'ex', 'ey'];

  function misturarPose(a, b, t) {
    const p = {};
    for (const c of CAMPOS) p[c] = a[c] + (b[c] - a[c]) * t;
    return p;
  }

  // Interpolação cúbica entre quadros-chave [tempo, pose].
  function quadros(lista, t) {
    const n = lista.length;
    if (t <= lista[0][0]) return misturarPose(lista[0][1], lista[0][1], 0);
    if (t >= lista[n - 1][0]) return misturarPose(lista[n - 1][1], lista[n - 1][1], 0);
    let i = 0;
    while (t > lista[i + 1][0]) i++;
    const [t0, a] = lista[i], [t1, b] = lista[i + 1];
    const ant = lista[i - 1], seg = lista[i + 2];
    const d = t1 - t0, u = (t - t0) / d, u2 = u * u, u3 = u2 * u, p = {};
    for (const c of CAMPOS) {
      const ma = ant ? (b[c] - ant[1][c]) / (t1 - ant[0]) : 0;
      const mb = seg ? (seg[1][c] - a[c]) / (seg[0] - t0) : 0;
      p[c] = (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * d * ma
        + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * d * mb;
    }
    return p;
  }

  const pose = o => Object.assign({
    hx: 0, hy: -67, inc: 0, cab: 0, nx: 0, ny: -13, na: 0, fx: 0, fy: -13, fa: 0,
    nS: -1.4, nE: 1.35, fS: 0.35, fE: 1.45, giro: 0, ex: 1, ey: 1
  }, o);

  // Altura do tornozelo para o pé inclinado encostar no chão.
  const PONTA = [22, 13], CALCANHAR = [-8, 13];
  const alturaTornozelo = a => {
    const s = Math.sin(a), c = Math.cos(a);
    return -Math.max(PONTA[0] * s + PONTA[1] * c, CALCANHAR[0] * s + CALCANHAR[1] * c);
  };

  // Trajetória do pé na fase aérea: [fase, x, y, ângulo].
  const BALANCO = [[APOIO, -21, -25, 0.9], [0.5, -56, -50, 1.65], [0.67, -14, -47, 1.0],
    [0.84, 32, -36, 0.05], [1, 35, alturaTornozelo(-0.2), -0.2]];

  /* Pé durante a corrida. No apoio ele recua exatamente na velocidade da pista,
     por isso não escorrega na areia. */
  function peCorrida(p) {
    if (p < APOIO) {
      const s = p / APOIO;
      const a = s < 0.18 ? -0.2 * (1 - s / 0.18) : s < 0.5 ? 0 : 0.9 * Math.pow((s - 0.5) / 0.5, 1.6);
      const x = 35 - p * PASSADA_B;
      if (a <= 0) return [x, alturaTornozelo(a), a];
      const sn = Math.sin(a), cs = Math.cos(a);
      return [x + PONTA[0] - (PONTA[0] * cs - PONTA[1] * sn), -(PONTA[0] * sn + PONTA[1] * cs), a];
    }
    let i = 0;
    while (i < BALANCO.length - 2 && p > BALANCO[i + 1][0]) i++;
    const a = BALANCO[i], b = BALANCO[i + 1], z = BALANCO[i - 1], w = BALANCO[i + 2];
    const d = b[0] - a[0], u = (p - a[0]) / d, u2 = u * u, u3 = u2 * u, r = [];
    for (let c = 1; c < 4; c++) {
      const inicio = c === 1 ? -PASSADA_B * 0.6 : c === 2 ? -120 : 5;
      const fim = c === 1 ? -PASSADA_B * 0.5 : c === 2 ? 130 : 0;
      const ma = z ? (b[c] - z[c]) / (b[0] - z[0]) : inicio;
      const mb = w ? (w[c] - a[c]) / (w[0] - a[0]) : fim;
      r.push((2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * d * ma
        + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * d * mb);
    }
    return r;
  }

  const frac = v => v - Math.floor(v);

  /* fase: ciclos percorridos; relevo(x): diferença de altura do chão em x. */
  function poseCorrida(fase, relevo) {
    const p = frac(fase), n = peCorrida(p), f = peCorrida(frac(p + 0.5));
    const osc = Math.cos(2 * Math.PI * p), sobe = Math.cos(4 * Math.PI * (p - 0.17));
    const r = relevo || (() => 0);
    return pose({
      hx: 0, hy: -67 + 3.6 * sobe, inc: 0.03 + 0.025 * sobe, cab: -0.02 - 0.03 * sobe,
      nx: n[0], ny: n[1] + r(n[0]), na: n[2], fx: f[0], fy: f[1] + r(f[0]), fa: f[2],
      nS: -0.52 - 0.95 * osc, nE: 1.45 - 0.15 * osc,
      fS: -0.42 + 0.9 * osc, fE: 1.45 + 0.15 * osc
    });
  }

  const PREPARO = pose({ hy: -70, inc: 0.08, cab: -0.1, nx: 26, ny: -42, na: 0.15, fx: -30, fy: -24, fa: 0.95,
    nS: -1.5, nE: 1.3, fS: 0.7, fE: 1.4, ex: 0.96, ey: 1.05 });
  const SALTO = [
    [0, PREPARO],
    [0.16, pose({ hy: -75, inc: 0.05, cab: -0.14, nx: 32, ny: -52, na: 0.1, fx: -40, fy: -20, fa: 1.15,
      nS: -1.95, nE: 1.0, fS: 1.5, fE: 1.0, ex: 0.95, ey: 1.06 })],
    [0.48, pose({ hy: -72, inc: 0.1, cab: -0.04, nx: 38, ny: -47, na: -0.12, fx: -44, fy: -50, fa: 1.45,
      nS: -2.15, nE: 0.75, fS: 1.75, fE: 0.6 })],
    [0.78, pose({ hy: -70, inc: 0.02, cab: 0.08, nx: 38, ny: -27, na: -0.22, fx: -50, fy: -47, fa: 1.55,
      nS: -2.2, nE: 0.8, fS: 1.35, fE: 0.8, ex: 0.98, ey: 1.03 })],
    [1, poseCorrida(0)]
  ];
  const poseSalto = u => quadros(SALTO, u);

  const SENTADO = pose({ hx: -4, hy: -19, inc: -0.2, cab: 0.18, nx: 54, ny: -10, na: -1.25, fx: 46, fy: -13, fa: -1.35,
    nS: -0.75, nE: 0.1, fS: 0.45, fE: 0.35 });
  const SENTADO_FUNDO = pose({ hx: -6, hy: -19, inc: -0.1, cab: 0.16, nx: 32, ny: -13, na: -0.05, fx: 22, fy: -13, fa: 0,
    nS: -0.45, nE: 0.35, fS: 0.55, fE: 1.3 });
  const BATIDA = [
    [0, pose({ hy: -66, inc: 0.22, cab: 0.32, nx: 26, ny: -34, na: -0.4, fx: -20, fy: -22, fa: 0.7,
      nS: 1.15, nE: 0.35, fS: 1.9, fE: 0.4, ex: 0.9, ey: 1.04 })],
    [0.18, pose({ hy: -62, inc: -0.4, cab: -0.3, nx: 50, ny: -58, na: -0.9, fx: 36, fy: -66, fa: -0.7,
      nS: 0.95, nE: 0.5, fS: 2.0, fE: 0.4 })],
    [0.36, pose({ hy: -38, inc: -0.42, cab: -0.12, nx: 58, ny: -40, na: -1.2, fx: 50, fy: -48, fa: -1.1,
      nS: 0.6, nE: 0.4, fS: 1.6, fE: 0.5 })],
    [0.5, pose({ hx: -4, hy: -15, inc: -0.34, cab: 0.3, nx: 56, ny: -14, na: -1.4, fx: 48, fy: -18, fa: -1.4,
      nS: -0.9, nE: 0.05, fS: 0.7, fE: 0.4, ex: 1.05, ey: 0.94 })],
    [0.7, SENTADO]
  ];
  function poseBatida(t) {
    const p = quadros(BATIDA, t);
    if (t > 0.7) p.cab += 0.07 * Math.sin((t - 0.7) * 4.2);
    return p;
  }

  function poseQueda(t) {
    const b = Math.sin(t * 34);
    return pose({ hy: -70, inc: -0.08, cab: -0.2, nx: 24 + 9 * b, ny: -24 - 6 * b, na: 0.5, fx: -20 + 9 * b, fy: -26 + 7 * b, fa: 0.9,
      nS: -2.75 + 0.3 * b, nE: 0.35, fS: 2.6 + 0.3 * b, fE: 0.35, ex: 0.95, ey: 1.06 });
  }
  function poseFundo(t) {
    const amassa = Math.exp(-t * 9) * Math.cos(t * 22);
    const p = misturarPose(SENTADO_FUNDO, SENTADO_FUNDO, 0);
    p.ey = 1 - 0.14 * amassa; p.ex = 1 + 0.1 * amassa;
    p.cab += 0.07 * Math.sin(t * 4.2);
    return p;
  }

  // Tela de seleção: guarda de luta e comemoração.
  function poseGuarda(t) {
    const b = Math.sin(t * 5.2), a = Math.sin(t * 5.2 - 0.7);
    return pose({ hx: 0, hy: -59 + 2.6 * b, inc: 0.06 + 0.015 * a, cab: -0.04 + 0.025 * a, nx: 30, ny: -13, fx: -33, fy: -13,
      nS: 0.42 + 0.07 * a, nE: 1.95 - 0.08 * b, fS: 1.02 + 0.07 * b, fE: 1.62 });
  }
  const VITORIA = pose({ hy: -66, inc: -0.05, cab: -0.08, nx: 17, ny: -13, fx: -17, fy: -13, nS: -0.85, nE: 1.75, fS: 2.28, fE: 0.3 });
  function poseVitoria(t) {
    const salto = t < 0.4 ? Math.sin(Math.PI * t / 0.4) : 0;
    const p = misturarPose(poseGuarda(0), VITORIA, suavizar(t / 0.16));
    p.hy -= 34 * salto; p.ny -= 26 * salto; p.fy -= 40 * salto; p.fa += 0.7 * salto; p.na += 0.3 * salto;
    if (t > 0.4) p.hy += 7 * Math.exp(-(t - 0.4) * 11) * Math.cos((t - 0.4) * 20) + 1.2 * Math.sin(t * 5);
    return p;
  }

  // Mortal carpado: pernas esticadas, tronco dobrado sobre elas e mãos nos pés, dando uma volta para a frente.
  const CARPADO = pose({ hx: -28, hy: -66, inc: 0.52, cab: -0.12, nx: 42, ny: -60, na: 0.12, fx: 36, fy: -72, fa: 0, nS: 0.72, nE: 0.1, fS: 1.0, fE: 0.1 });
  function poseMortal(base, u) {
    const p = misturarPose(base, CARPADO, suavizar(u / 0.2) * (1 - suavizar((u - 0.72) / 0.28)));
    p.giro = Math.PI * 2 * misturar(u, suavizar(u), 0.6);
    return p;
  }

  /* ---------- Ferramentas de desenho ---------- */
  function curva(pts, fechada = true, tensao = 0.16) {
    const c = new Path2D(), n = pts.length;
    const q = i => fechada ? pts[(i + n) % n] : pts[limitar(i, 0, n - 1)];
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (fechada ? n : n - 1); i++) {
      const a = q(i - 1), b = q(i), d = q(i + 1), e = q(i + 2);
      c.bezierCurveTo(b[0] + (d[0] - a[0]) * tensao, b[1] + (d[1] - a[1]) * tensao,
        d[0] - (e[0] - b[0]) * tensao, d[1] - (e[1] - b[1]) * tensao, d[0], d[1]);
    }
    if (fechada) c.closePath();
    return c;
  }

  function traco(c, caminho, cor, larg) { c.strokeStyle = cor; c.lineWidth = larg; c.stroke(caminho); }
  function cheio(c, caminho, cor) { c.fillStyle = cor; c.fill(caminho); }

  const vet = (o, a, l) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l];

  function segmento(c, a, b, ra, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    c.beginPath(); c.arc(a[0], a[1], ra, 0, 7); c.fill();
    c.beginPath(); c.arc(b[0], b[1], rb, 0, 7); c.fill();
    c.beginPath();
    c.moveTo(a[0] + nx * ra, a[1] + ny * ra); c.lineTo(b[0] + nx * rb, b[1] + ny * rb);
    c.lineTo(b[0] - nx * rb, b[1] - ny * rb); c.lineTo(a[0] - nx * ra, a[1] - ny * ra); c.fill();
  }
  // Membro com contorno, sombra na borda de trás e cor principal.
  function membro(c, pts, raios, cor, sombra, linha) {
    const passada = (extra, k, d, tom) => {
      c.fillStyle = tom;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        const nx = dy / l, ny = -dx / l;
        segmento(c, [a[0] + nx * raios[i] * d, a[1] + ny * raios[i] * d], [b[0] + nx * raios[i + 1] * d, b[1] + ny * raios[i + 1] * d],
          raios[i] * k + extra, raios[i + 1] * k + extra);
      }
    };
    passada(3, 1, 0, linha);
    passada(0, 1, 0, sombra);
    passada(0, 0.8, 0.2, cor);
  }

  /* ---------- Expressões ---------- */
  // Olhos em espiral: [x, y, escala] de cada um.
  function olhosTontos(c, est, olhos, linha) {
    c.lineCap = 'round';
    for (const [x, y, s] of olhos) {
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 7 * s, 6.6 * s, 0, 0, 7); c.fill();
      c.strokeStyle = linha; c.lineWidth = 1.5; c.stroke();
      c.beginPath();
      for (let i = 0; i <= 22; i++) {
        const a = i * 0.52 + est.t * 5, r = i * 0.23 * s;
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      c.stroke();
    }
  }
  function olhosDor(c, dx, dy, linha) {
    c.save(); c.translate(dx, dy);
    c.strokeStyle = linha; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(196, 198); c.lineTo(206, 202); c.lineTo(196.5, 206);
    c.moveTo(231, 198.5); c.lineTo(223, 202); c.lineTo(231, 206); c.stroke();
    c.restore();
  }
  // Boca das expressões especiais; devolve false quando vale a boca normal.
  function bocaExpressiva(c, e, dx, dy) {
    if (e !== 'susto' && e !== 'dor' && e !== 'tonto' && e !== 'feliz') return false;
    c.save(); c.translate(dx, dy);
    if (e === 'feliz') {
      c.fillStyle = '#5b1f1c'; c.beginPath(); c.moveTo(207, 226); c.quadraticCurveTo(215.5, 228, 224, 225.5); c.quadraticCurveTo(221, 234, 214.5, 233.5); c.quadraticCurveTo(209, 233, 207, 226); c.fill();
      c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(208, 226.5); c.quadraticCurveTo(215.5, 228, 223, 226); c.lineTo(221, 229.4); c.quadraticCurveTo(215, 231, 209.5, 229.6); c.fill();
    } else {
      c.fillStyle = '#5b1f1c'; c.beginPath(); c.ellipse(215.5, 229, e === 'susto' ? 5 : 6, e === 'susto' ? 5 : 3.2, 0, 0, 7); c.fill();
      c.fillStyle = '#d9675a'; c.beginPath(); c.ellipse(215.5, 231, 3.4, 1.7, 0, 0, 7); c.fill();
    }
    c.restore();
    return true;
  }

  // Olhos amendoados com cílios. abre: 1 normal, menor para olhos sorridentes.
  function olhosCilios(c, est, { traco: linha, pele, iris, abre = 1 }) {
    const e = est.rosto;
    if (e === 'tonto') return olhosTontos(c, est, [[202, 203, 1], [226.5, 203, 0.85]], linha);
    if (e === 'dor') return olhosDor(c, 0, 0.5, linha);
    const susto = e === 'susto', h = susto ? 1.25 : abre, feliz = e === 'feliz';
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = linha;
    if (est.piscar || feliz) {
      c.lineWidth = 2.4; const f = feliz ? -5 : 4;
      c.beginPath(); c.moveTo(194, 204); c.quadraticCurveTo(201.5, 204 + f, 209, 203.5); c.moveTo(194, 204); c.lineTo(190.6, feliz ? 205.5 : 206);
      c.moveTo(221, 203.5); c.quadraticCurveTo(226.5, 203.5 + f, 232, 203.5); c.stroke(); return;
    }
    for (const [x, w, ri] of [[202, 8, 4.5], [226.6, 6, 3.5]]) {
      const olho = new Path2D(); olho.moveTo(x - w, 203.5); olho.quadraticCurveTo(x - w * 0.3, 203 - 9.5 * h, x + w, 202.5); olho.quadraticCurveTo(x + w * 0.2, 203 + 7.5 * h, x - w, 203.5);
      c.fillStyle = '#fdfefe'; c.fill(olho); c.save(); c.clip(olho);
      const k = susto ? 0.62 : 1;
      c.fillStyle = iris; c.beginPath(); c.ellipse(x + 1.6, 202.4, ri * k, 5.4 * k, 0, 0, 7); c.fill();
      c.fillStyle = '#160e0e'; c.beginPath(); c.ellipse(x + 1.8, 202.4, ri * 0.58 * k, 3.4 * k, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 3.2, 200.4, 1.4, 0, 7); c.fill(); c.restore();
      c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - w - 0.4, 203.6); c.quadraticCurveTo(x - w * 0.3, 202.4 - 9.5 * h, x + w, 202.2); c.stroke();
    }
    c.lineWidth = 1.9; c.beginPath(); c.moveTo(194, 203.4); c.lineTo(189.8, 200.6); c.moveTo(195.4, 201.2); c.lineTo(192, 197.6); c.moveTo(232.4, 202); c.lineTo(234.8, 199.6); c.stroke();
  }

  function resolverPerna(q, x, y) {
    const dx = x - q[0], dy = y - q[1];
    let d = Math.hypot(dx, dy) || 0.01, l1 = COXA, l2 = CANELA;
    const max = (l1 + l2) * 0.995;
    if (d > max) { const k = d / max; l1 *= k; l2 *= k; }
    d = Math.max(d, 14);
    const a = Math.atan2(dx, dy) + Math.acos(limitar((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return { a, l1, joelho: vet(q, a, l1) };
  }

  // Posição da cabeça na tela lógica (para as estrelinhas).
  function posCabeca(x, y, p) {
    const s = Math.sin(p.inc), co = Math.cos(p.inc), lx = 14, ly = -120;
    return [x + (p.hx + lx * co - ly * s) * K, y + (p.hy + lx * s + ly * co) * K];
  }

  /* ---------- Montagem ----------
     v: { COR, cabeca, corpo, corpoRetrato, tiras, detalheBermuda, pulso?, manga?,
          tatuagem?(c, perto), tenis?(c, perto), saia?(c, quadril, joelhos, est), fino? } */
  function criar(v) {
    const COR = v.COR, f = v.fino ? 0.86 : 1;

    function braco(c, ombro, s, e, perto) {
      const cot = vet(ombro, s, 31), pulso = vet(cot, s + e, 26);
      const cor = perto ? COR.pele : COR.pele2, som = perto ? COR.peleSombra : COR.pele2Sombra;
      membro(c, [ombro, cot, pulso], [11.5 * f, 9.3 * f, 7.4 * f], cor, som, COR.traco);
      if (perto) { // brilho do ombro
        c.fillStyle = COR.peleLuz; c.beginPath(); c.ellipse(ombro[0] + 2.5, ombro[1] - 1.5, 5, 6.5, 0.3, 0, 7); c.fill();
      }
      if (v.tatuagem) { c.save(); c.translate(ombro[0], ombro[1]); c.rotate(-s); v.tatuagem(c, perto); c.restore(); }
      c.save();
      c.translate(pulso[0], pulso[1]); c.rotate(-(s + e)); c.scale(f, f);
      // punho fechado
      c.beginPath(); c.roundRect(-9.5, 1, 20, 18.5, 6.5);
      c.strokeStyle = COR.traco; c.lineWidth = 6; c.stroke(); c.fillStyle = cor; c.fill();
      c.fillStyle = som; c.beginPath(); c.roundRect(-9.5, 13.5, 20, 6, 4); c.fill();
      c.strokeStyle = som; c.lineWidth = 1.7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(3, 6); c.lineTo(10, 6); c.moveTo(3, 10); c.lineTo(10, 10); c.moveTo(3, 14); c.lineTo(10, 14); c.stroke();
      if (perto && v.pulso) v.pulso(c);
      else {
        c.strokeStyle = COR.traco; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-7, 0); c.lineTo(8, 0); c.stroke();
      }
      c.restore();
      if (v.manga) v.manga(c, ombro, s, perto);
    }

    function pe(c, x, y, a, perto) {
      const cor = perto ? COR.pele : COR.pele2, som = perto ? COR.peleSombra : COR.pele2Sombra;
      c.save(); c.translate(x, y); c.rotate(a);
      c.lineJoin = 'round'; c.lineCap = 'round';
      if (v.tenis) { v.tenis(c, perto); c.restore(); return; }
      c.beginPath(); c.moveTo(-8, 8.5); c.quadraticCurveTo(-10, 2, -7, -3); c.lineTo(7, -4);
      c.quadraticCurveTo(12, 1, 19, 1.5); c.quadraticCurveTo(27, 2.5, 26, 8.5); c.closePath();
      c.strokeStyle = COR.traco; c.lineWidth = 6; c.stroke(); c.fillStyle = cor; c.fill();
      c.fillStyle = som; c.beginPath(); c.moveTo(-8, 8.5); c.lineTo(-7, 4); c.lineTo(8, 6); c.lineTo(24, 6.5); c.lineTo(26, 8.5); c.fill();
      // tiras
      v.tiras(c);
      // sola
      c.beginPath(); c.roundRect(-11.5, 7.5, 40, 6, 2.6); c.fillStyle = COR.sola; c.fill();
      c.fillStyle = COR.sandaliaLuz; c.beginPath(); c.roundRect(-8.5, 9.6, 34, 1.9, 1); c.fill();
      c.restore();
    }

    function perna(c, q, x, y, ang, perto) {
      const r = resolverPerna(q, x, y);
      membro(c, [r.joelho, [x, y]], [10.5 * f, 7.2 * f], perto ? COR.pele : COR.pele2, perto ? COR.peleSombra : COR.pele2Sombra, COR.traco);
      pe(c, x, y, ang, perto);
      if (v.saia) { membro(c, [q, r.joelho], [17, 13], perto ? COR.vestido : COR.vestidoSombra, COR.vestidoSombra, COR.traco); return r.joelho; }
      // perna da bermuda
      const cor = perto ? COR.bermuda : COR.bermuda2, som = perto ? COR.bermudaSombra : COR.bermuda2Sombra;
      const L = r.l1 + 1;
      c.save(); c.translate(q[0], q[1]); c.rotate(-r.a);
      c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-19, 2); c.quadraticCurveTo(-18, -15, 0, -16); c.quadraticCurveTo(18, -15, 18.5, 0);
      c.lineTo(17, L); c.lineTo(-18, L + 1); c.closePath();
      c.strokeStyle = COR.traco; c.lineWidth = 6; c.stroke(); c.fillStyle = cor; c.fill();
      c.fillStyle = som; c.beginPath(); c.moveTo(-19, 2); c.lineTo(-10, 6); c.quadraticCurveTo(-7, L * 0.6, -6, L); c.lineTo(-18, L + 1); c.fill();
      if (perto) { c.fillStyle = COR.bermudaLuz; c.beginPath(); c.moveTo(12, -4); c.lineTo(17.5, 0); c.lineTo(16, L - 7); c.lineTo(12.5, L - 7); c.fill(); }
      c.strokeStyle = som; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, L - 5); c.lineTo(16, L - 5.5); c.stroke();
      v.detalheBermuda(c, L, perto);
      c.restore();
      return r.joelho;
    }

    /* Desenha o personagem com os pés em (x, y) da tela lógica.
       est: { rosto, t, balanco, piscar } */
    function desenhar(c, x, y, p, est) {
      c.save();
      c.translate(x, y); c.scale(K * p.ex, K * p.ey);
      if (p.giro) { c.translate(0, p.hy - 20); c.rotate(p.giro); c.translate(0, -p.hy + 20); }
      c.lineJoin = 'round';
      const tronco = q => { c.save(); c.translate(p.hx, p.hy); c.rotate(p.inc); q(); c.restore(); };
      tronco(() => braco(c, [27, -49], p.fS - p.inc * -1, p.fE, false));
      const j1 = perna(c, [p.hx - 6, p.hy + 1], p.fx, p.fy, p.fa, false), j2 = perna(c, [p.hx + 5, p.hy + 2], p.nx, p.ny, p.na, true);
      if (v.saia) v.saia(c, [p.hx, p.hy], [j1, j2], p.inc, est);
      tronco(() => {
        c.save(); c.translate(-184, -300);
        v.corpo(c, est);
        c.restore();
        c.save(); c.translate(14, -64); c.rotate(p.cab); v.cabeca(c, est); c.restore();
        braco(c, [-12, -53], p.nS + p.inc, p.nE, true);
      });
      c.restore();
    }

    // Retrato (cabeça e ombros) preenchendo um quadrado de lado l.
    function retrato(c, l) {
      c.save(); c.scale(l / 112, l / 112); c.translate(-146, -137); c.lineJoin = 'round';
      v.corpoRetrato(c);
      c.translate(198, 236); v.cabeca(c, { rosto: 'normal', t: 0 });
      c.restore();
    }

    return { K, PASSADA, APOIO, poseCorrida, poseSalto, poseMortal, poseBatida, poseQueda, poseFundo, poseGuarda, poseVitoria, misturarPose, peCorrida, posCabeca, desenhar, retrato };
  }

  return { criar, curva, traco, cheio, membro, olhosTontos, olhosDor, olhosCilios, bocaExpressiva };
})();
