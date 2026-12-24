'use strict';
/* Som 100% sintetizado (Web Audio): trilha original inspirada em carimbó e
   guitarrada, passos na areia e efeitos. */

/* Corda dedilhada (Karplus-Strong): uma amostra por nota, calculada aos poucos
   enquanto a tela inicial está parada para o primeiro toque não engasgar. */
const Cordas = (() => {
  const TAXA = 44100, prontas = new Map();
  function obter(m, brilho) {
    const chave = m + (brilho ? 'b' : 'g');
    if (prontas.has(chave)) return prontas.get(chave);
    const f = 440 * Math.pow(2, (m - 69) / 12), N = Math.max(2, Math.round(TAXA / f + 0.5)), n = Math.floor(TAXA * (brilho ? 0.4 : 1));
    const dados = new Float32Array(n), linha = new Float32Array(N), r = criarSorteio(m * 31), perda = brilho ? 0.982 : 0.9955;
    for (let i = 0, ant = 0; i < N; i++) { const x = r() * 2 - 1; ant = brilho ? x : ant * 0.45 + x * 0.55; linha[i] = ant; }
    const media = linha.reduce((a, b) => a + b, 0) / N;
    for (let i = 0; i < N; i++) linha[i] -= media;            // sem deslocamento constante
    for (let i = 0, p = 0; i < n; i++) {
      const q = p + 1 === N ? 0 : p + 1, v = linha[p];
      dados[i] = v * Math.min(1, (n - i) / (TAXA * 0.03)); linha[p] = (v + linha[q]) * 0.5 * perda; p = q;
    }
    const s = { dados, taxa: f * (N - 0.5) / TAXA };   // a média com a amostra seguinte adianta meia amostra
    prontas.set(chave, s);
    return s;
  }
  function aquecer() {
    const fila = [];
    for (let m = 52; m <= 84; m++) fila.push([m, false]);
    for (let m = 67; m <= 77; m++) fila.push([m, true]);
    const passo = () => { if (fila.length) { obter(...fila.pop()); setTimeout(passo, 4); } };
    setTimeout(passo, 60);
  }
  return { TAXA, obter, aquecer };
})();

/* Motor de som ligado a um contexto. Separado do jogo para poder ser
   renderizado também fora do tempo real. */
function criarMotorSom(ctx) {
  const sr = ctx.sampleRate;
  const ganho = (v, destino) => { const g = ctx.createGain(); g.gain.value = v; g.connect(destino); return g; };

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -14; compressor.ratio.value = 5; compressor.attack.value = 0.004; compressor.release.value = 0.2;
  compressor.connect(ctx.destination);
  const geral = ganho(1, compressor);
  const canais = { musica: ganho(0.6, geral), passos: ganho(0.5, geral), efeitos: ganho(0.7, geral) };
  const abafador = ctx.createBiquadFilter(); abafador.type = 'lowpass'; abafador.frequency.value = 18000; abafador.connect(canais.musica);
  const mus = ganho(0.75, abafador);

  // eco curto para a guitarra
  const eco = ctx.createDelay(1), volta = ganho(0.3, eco), tomEco = ctx.createBiquadFilter();
  eco.delayTime.value = 0.321; tomEco.type = 'lowpass'; tomEco.frequency.value = 2600;
  eco.connect(tomEco); tomEco.connect(volta); tomEco.connect(ganho(0.5, mus));

  const ruido = ctx.createBuffer(1, sr * 2, sr);
  { const d = ruido.getChannelData(0), r = criarSorteio(7); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; }

  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  const cordas = new Map();
  function corda(m, brilho) {
    const chave = m + (brilho ? 'b' : 'g');
    if (!cordas.has(chave)) {
      const c = Cordas.obter(m, brilho), buf = ctx.createBuffer(1, c.dados.length, Cordas.TAXA);
      buf.getChannelData(0).set(c.dados); cordas.set(chave, { buf, taxa: c.taxa });
    }
    return cordas.get(chave);
  }

  function tocarCorda(t, m, v, brilho, destino) {
    const s = corda(m, brilho), f = ctx.createBufferSource(); f.buffer = s.buf; f.playbackRate.value = s.taxa;
    f.connect(ganho(v, destino)); f.start(t);
  }
  function chiado(t, dur, tipo, freq, q, v, destino, ataque = 0.002, freqFim) {
    const f = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    f.buffer = ruido; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(freq, t);
    if (freqFim) b.frequency.exponentialRampToValueAtTime(freqFim, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    f.connect(b); b.connect(g); g.connect(destino); f.start(t, (t * 7.31) % 1.2, dur + 0.05);
  }
  function tom(t, dur, tipo, f0, f1, v, destino, ataque = 0.004) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo;
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(destino); o.start(t); o.stop(t + dur + 0.02);
    return o;
  }

  /* ---------- Trilha ---------- */
  const BPM = 140, SEMI = 60 / BPM / 4;
  const NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => { const o = +s.slice(-1); return NOTA[s[0]] + (s[1] === '#' ? 1 : 0) + (o + 1) * 12; };
  const compassos = txt => txt.trim().split('|').map(b => b.trim().split(/\s+/).map(n => n === '.' ? null : midi(n)));
  const ACORDES = { Am: [57, 60, 64], Dm: [57, 62, 65], E7: [56, 62, 64], F: [57, 60, 65], G: [55, 59, 62], C: [55, 60, 64] };
  const BAIXO = { Am: 33, Dm: 38, E7: 28, F: 29, G: 31, C: 36 };

  const A = { h: 'Am Am Dm Am E7 E7 Am E7', m: compassos(`
    A4 . . C5 . . E5 . A5 . G5 . E5 . C5 . | D5 . . E5 . . C5 . A4 . . . E4 . G4 . |
    F4 . . A4 . . D5 . F5 . E5 . D5 . A4 . | C5 . . D5 . . C5 . A4 . . . . . A4 B4 |
    G#4 . . B4 . . D5 . E5 . D5 . B4 . G#4 . | B4 . . C5 . . D5 . E5 . F5 . E5 . D5 . |
    C5 . . E5 . . A5 . G5 . E5 . C5 . B4 . | A4 . A4 . . . E5 . E5 . D5 . B4 . G#4 .`) };
  const A2 = { h: A.h, m: A.m.slice(0, 6).concat(compassos(`
    C5 . B4 C5 . . E5 . A5 . E5 . C5 . E5 . | A5 . . A5 . . A5 . . . . . . . . .`)) };
  const B = { h: 'F G C Am Dm E7 Am Am', flauta: true, m: compassos(`
    A5 . . . F5 . C5 . . . F5 . A5 . . . | B5 . . . G5 . D5 . . . G5 . B5 . . . |
    C6 . . B5 . . G5 . E5 . . . G5 . . . | A5 . . G5 . . E5 . C5 . . . E5 . . . |
    F5 . . E5 . . D5 . F5 . . . A5 . . . | G#5 . . A5 . . B5 . G#5 . . . E5 . . . |
    A5 . . . E5 . C5 . . . E5 . A5 . . . | A5 . G5 . E5 . D5 . C5 . B4 . A4 . . .`) };
  const C = { h: 'Am Am Dm Dm E7 E7 Am E7', quebra: true, m: compassos(`
    A4 A4 . A4 . . C5 . A4 A4 . A4 . . E5 . | A4 A4 . A4 . . C5 . D5 . C5 . A4 . . . |
    D5 D5 . D5 . . F5 . D5 D5 . D5 . . A5 . | D5 D5 . D5 . . F5 . G5 . F5 . D5 . . . |
    E5 E5 . E5 . . G#5 . E5 E5 . E5 . . B5 . | E5 E5 . E5 . . G#5 . A5 . G#5 . E5 . . . |
    A5 . E5 . C5 . A4 . G5 . D5 . B4 . G4 . | E5 . . E5 . . E5 . E5 E5 E5 E5 . . . .`) };
  const FORMA = [A, A2, B, A2, C, B];
  const TOTAL = FORMA.length * 8 * 16;

  function tocarPasso(n, t) {
    const parte = FORMA[Math.floor(n / 128) % FORMA.length], comp = Math.floor(n / 16) % 8, s = n % 16;
    const ac = parte.h.split(' ')[comp], notas = ACORDES[ac], virada = comp === 7 && s >= 12;
    // curimbó: grave sincopado e tapa agudo
    if (s === 0 || s === 3 || s === 6 || s === 10 || (parte.quebra && s === 13)) tom(t, 0.22, 'sine', s === 0 ? 150 : 132, s === 0 ? 52 : 62, s === 0 ? 0.75 : 0.5, mus);
    if (s === 4 || s === 12 || s === 7 || virada) { tom(t, 0.09, 'triangle', 330, 190, 0.2, mus); chiado(t, 0.07, 'bandpass', 1500, 1.2, s === 7 ? 0.18 : 0.34, mus); }
    // bumbo que empurra a corrida
    if (s % 4 === 0 && !(parte.quebra && comp % 4 === 3 && s > 8)) tom(t, 0.14, 'sine', 118, 42, 0.42, mus);
    // maracas em semicolcheias
    chiado(t, s % 4 === 2 ? 0.07 : 0.035, 'highpass', 6200, 0.7, s % 4 === 2 ? 0.16 : s % 2 ? 0.055 : 0.085, mus);
    // baixo
    const b = BAIXO[ac] + (BAIXO[ac] < 31 ? 12 : 0);
    const linha = { 0: 0, 3: 7, 6: 12, 8: 0, 11: 7, 14: 12 }[s];
    if (linha !== undefined) { tom(t, 0.24, 'triangle', hz(b + linha), hz(b + linha), 0.4, mus, 0.006); tom(t, 0.12, 'sawtooth', hz(b + linha), hz(b + linha), 0.05, mus); }
    // banjo no contratempo
    if (s % 4 === 2 || (s % 8 === 7)) notas.forEach((m, i) => tocarCorda(t + i * 0.006, m + 12, s % 4 === 2 ? 0.13 : 0.07, true, mus));
    // melodia
    const m = parte.m[comp][s];
    if (m) {
      if (parte.flauta) {
        const o = tom(t, 0.42, 'triangle', hz(m), hz(m), 0.17, mus, 0.03);
        const l = ctx.createOscillator(); l.frequency.value = 5.6; l.connect(ganho(hz(m) * 0.008, o.frequency)); l.start(t); l.stop(t + 0.45);
        chiado(t, 0.09, 'bandpass', hz(m) * 2, 3, 0.05, mus, 0.02);
        tocarCorda(t, m - 12, 0.24, false, mus);
      } else { tocarCorda(t, m, 0.44, false, mus); tocarCorda(t, m, 0.2, false, eco); if (parte.quebra) tocarCorda(t, m - 12, 0.24, false, mus); }
    }
    // metais curtos na parte B e na quebra
    if ((parte.flauta && (s === 0 || s === 6)) || (parte.quebra && comp % 2 === 1 && (s === 8 || s === 11))) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2400, t + 0.04); f.frequency.linearRampToValueAtTime(800, t + 0.2); f.connect(mus);
      notas.forEach(k => tom(t, 0.2, 'sawtooth', hz(k + 12), hz(k + 12), 0.055, f, 0.012));
    }
  }

  // Mar ao fundo, junto com a música.
  function iniciarMar(t) {
    const f = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ganho(0.05, mus), l = ctx.createOscillator();
    f.buffer = ruido; f.loop = true; b.type = 'lowpass'; b.frequency.value = 620; f.connect(b); b.connect(g);
    l.frequency.value = 0.13; l.connect(ganho(0.032, g.gain)); f.start(t); l.start(t);
  }

  /* Chuva e grilos: tocam sempre, em volume zero até o cenário pedir.
     Seguem o volume de efeitos. */
  const ambiente = { chuva: ganho(0, canais.efeitos), grilos: ganho(0, canais.efeitos) };
  function iniciarAmbiente(t) {
    const f = ctx.createBufferSource(), a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter();
    f.buffer = ruido; f.loop = true; a.type = 'highpass'; a.frequency.value = 700; b.type = 'lowpass'; b.frequency.value = 6500;
    f.connect(a); a.connect(b); b.connect(ambiente.chuva); f.start(t);
    const n = Math.floor(sr * 2.7), g = ctx.createBuffer(1, n, sr), d = g.getChannelData(0);
    for (const [hzG, ini, trinos, passo] of [[4150, 0.1, 9, 0.052], [4600, 1.35, 7, 0.06], [3700, 2.0, 5, 0.05]])
      for (let k = 0; k < trinos; k++) for (let i = 0, a0 = Math.floor((ini + k * passo) * sr), l = Math.floor(sr * 0.03); i < l; i++) d[a0 + i] += Math.sin(2 * Math.PI * hzG * i / sr) * Math.sin(Math.PI * i / l) * 0.5;
    const o = ctx.createBufferSource(); o.buffer = g; o.loop = true; o.connect(ambiente.grilos); o.start(t);
  }

  /* ---------- Efeitos ---------- */
  let pePar = false;
  const fx = canais.efeitos;
  const efeitos = {
    passo(t) {
      pePar = !pePar;
      const v = 0.8 + Math.random() * 0.3, f = (pePar ? 900 : 1080) * (0.92 + Math.random() * 0.16);
      chiado(t, 0.085, 'bandpass', f, 0.8, 0.55 * v, canais.passos, 0.008, f * 0.55);
      chiado(t + 0.018, 0.06, 'highpass', 3600, 0.5, 0.1 * v, canais.passos, 0.012);
      tom(t, 0.06, 'sine', 105, 62, 0.22 * v, canais.passos);
    },
    pulo(t) {
      tom(t, 0.2, 'triangle', 270, 640, 0.34, fx, 0.01); tom(t + 0.02, 0.18, 'sine', 410, 960, 0.16, fx, 0.01);
      chiado(t, 0.16, 'bandpass', 700, 0.8, 0.32, fx, 0.01, 2600);
    },
    esmaga(t) { // "ploc": queda rápida, estalo e um saltinho agudo
      tom(t, 0.075, 'square', 620, 130, 0.17, fx, 0.002); tom(t, 0.08, 'sine', 460, 95, 0.5, fx, 0.002);
      chiado(t, 0.045, 'bandpass', 2300, 0.8, 0.3, fx, 0.001, 900);
      tom(t + 0.065, 0.1, 'triangle', 240, 760, 0.3, fx, 0.004); tom(t + 0.065, 0.09, 'sine', 480, 1500, 0.09, fx, 0.004);
    },
    mortal(t) { // sopro girando e uma subidinha
      chiado(t, 0.42, 'bandpass', 500, 1.1, 0.42, fx, 0.05, 3000); tom(t, 0.24, 'triangle', 430, 1020, 0.28, fx, 0.01); tom(t + 0.1, 0.24, 'sine', 640, 1520, 0.12, fx, 0.02);
    },
    coco(t) { // goles e brilho subindo
      [0, 0.08, 0.16].forEach((q, i) => tom(t + q, 0.08, 'sine', 300 + i * 70, 620 + i * 120, 0.34, fx, 0.005));
      [784, 988, 1175, 1568].forEach((f, i) => tom(t + 0.22 + i * 0.055, 0.2, 'triangle', f, f, 0.2, fx, 0.004));
    },
    acai(t) { // desce macio, em câmera lenta
      [784, 622, 523, 392].forEach((f, i) => tom(t + i * 0.12, 0.36, 'sine', f, f * 0.94, 0.14, fx, 0.02)); tom(t, 0.7, 'triangle', 196, 98, 0.13, fx, 0.04);
    },
    quebra(t) {
      chiado(t, 0.2, 'bandpass', 1300, 0.7, 0.75, fx, 0.001, 420); tom(t, 0.18, 'square', 190, 60, 0.22, fx, 0.002); [0.04, 0.09, 0.15].forEach(q => chiado(t + q, 0.05, 'highpass', 2600, 0.8, 0.26, fx));
    },
    acabou(t) { tom(t, 0.16, 'triangle', 620, 420, 0.2, fx, 0.01); tom(t + 0.12, 0.22, 'triangle', 420, 300, 0.18, fx, 0.01); },
    pouso(t) {
      tom(t, 0.13, 'sine', 135, 52, 0.6, fx); chiado(t, 0.17, 'lowpass', 1500, 0.6, 0.55, fx, 0.004, 380);
    },
    impacto(t) {
      tom(t, 0.26, 'square', 170, 45, 0.3, fx, 0.002); tom(t, 0.3, 'sine', 120, 38, 0.8, fx, 0.002);
      chiado(t, 0.12, 'bandpass', 1900, 0.9, 0.9, fx, 0.001, 600);
      [523, 415, 330, 247].forEach((f, i) => tom(t + 0.22 + i * 0.13, 0.17, 'triangle', f, f * 0.96, 0.24, fx));
    },
    queda(t) {
      tom(t, 0.36, 'triangle', 980, 170, 0.36, fx, 0.01); tom(t, 0.36, 'sine', 1470, 255, 0.12, fx, 0.01);
    },
    fundo(t) {
      tom(t, 0.24, 'sine', 125, 36, 0.85, fx, 0.002); chiado(t, 0.42, 'bandpass', 1500, 0.7, 0.75, fx, 0.004, 420);
      [392, 330, 262, 196].forEach((f, i) => tom(t + 0.25 + i * 0.13, 0.17, 'triangle', f, f * 0.96, 0.24, fx));
    },
    trovao(t) {
      chiado(t, 0.35, 'lowpass', 900, 0.5, 0.24, fx, 0.01, 200);
      chiado(t + 0.05, 1.9, 'lowpass', 260, 0.6, 0.7, fx, 0.12, 60); tom(t + 0.05, 1.6, 'sine', 58, 34, 0.2, fx, 0.1);
      chiado(t + 0.75, 1.5, 'lowpass', 170, 0.6, 0.45, fx, 0.2, 55);
    },
    cursor(t) { tom(t, 0.07, 'square', 660, 880, 0.1, fx, 0.002); },
    negado(t) { tom(t, 0.12, 'square', 150, 130, 0.13, fx, 0.002); tom(t + 0.13, 0.16, 'square', 120, 105, 0.13, fx, 0.002); },
    escolha(t) { // gongo e subida
      for (const [f, v] of [[98, 0.5], [147, 0.26], [233, 0.17], [311, 0.12], [466, 0.07]]) tom(t, 1.3, 'sine', f, f * 0.985, v, fx, 0.003);
      chiado(t, 0.5, 'bandpass', 3200, 0.6, 0.4, fx, 0.002, 900);
      [57, 64, 69, 76, 81].forEach((m, i) => tom(t + 0.05 + i * 0.055, 0.3, 'sawtooth', hz(m), hz(m), 0.07, fx, 0.006));
    },
    marca(t) { [76, 81, 84].forEach((m, i) => tom(t + i * 0.07, 0.2, 'triangle', hz(m), hz(m), 0.2, fx)); },
    festa(t) {
      [69, 72, 76, 81, 84, 88, 93].forEach((m, i) => { tom(t + i * 0.09, 0.34, 'triangle', hz(m), hz(m), 0.22, fx); tom(t + i * 0.09, 0.2, 'square', hz(m), hz(m), 0.035, fx); });
      for (let i = 0; i < 8; i++) chiado(t + 0.5 + i * 0.07, 0.09, 'highpass', 5200, 0.6, 0.16, fx);
    }
  };

  return { ctx, geral, canais, abafador, mus, SEMI, TOTAL, tocarPasso, iniciarMar, iniciarAmbiente, ambiente, efeitos };
}

const Som = (() => {
  const CHAVE = 'eddy-ariramba.som';
  const prefs = { musica: 0.6, passos: 0.5, efeitos: 0.7, mudo: false };
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE)) || {};
    for (const c of ['musica', 'passos', 'efeitos']) if (Number.isFinite(s[c])) prefs[c] = limitar(s[c], 0, 1);
    prefs.mudo = s.mudo === true;
  } catch (e) { /* sem armazenamento: usa os valores iniciais */ }

  // Volume 0–1 do painel -> ganho: curva quadrática e equilíbrio entre os canais.
  const EQUILIBRIO = { musica: 1.15, passos: 5.5, efeitos: 2.7 };
  const ganhoCanal = c => prefs[c] * prefs[c] * EQUILIBRIO[c];

  let motor = null, n = 0, prox = 0, suspenso = false, pedido = 0;
  Cordas.aquecer();

  function aplicar(rapido) {
    if (!motor) return;
    const t = motor.ctx.currentTime, k = rapido ? 0.001 : 0.03;
    motor.geral.gain.setTargetAtTime(prefs.mudo ? 0 : 1, t, k);
    for (const c in motor.canais) motor.canais[c].gain.setTargetAtTime(ganhoCanal(c), t, k);
  }
  function agendar() {
    if (!motor || motor.ctx.state !== 'running') return;
    const agora = motor.ctx.currentTime;
    if (prox < agora - 0.2) prox = agora + 0.05;      // voltou de uma pausa do navegador
    while (prox < agora + 0.16) { motor.tocarPasso(n, prox); n = (n + 1) % motor.TOTAL; prox += motor.SEMI; }
  }

  /* Precisa ser chamado dentro de um gesto do usuário. */
  function ativar() {
    if (!motor) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        motor = criarMotorSom(new AC({ latencyHint: 'interactive' }));
      } catch (e) { motor = null; return; }
      aplicar(true);
      prox = motor.ctx.currentTime + 0.12;
      motor.iniciarMar(prox); motor.iniciarAmbiente(prox); nivel.chuva = nivel.grilos = 0;
      setInterval(agendar, 25);
    }
    if (motor.ctx.state !== 'running' && !suspenso) motor.ctx.resume().catch(() => {});
  }
  function suspender(sim) {
    suspenso = sim;
    if (!motor) return;
    (sim ? motor.ctx.suspend() : motor.ctx.resume()).catch(() => {});
  }
  function tocar(nome) {
    if (!motor || suspenso) return;
    const ja = () => motor.efeitos[nome](motor.ctx.currentTime + 0.001);
    if (motor.ctx.state === 'running') return ja();
    // O contexto leva um instante para ligar no primeiro gesto: guarda só o último som.
    const vez = ++pedido, limite = performance.now() + 400;
    motor.ctx.resume().then(() => { if (vez === pedido && performance.now() < limite) ja(); }, () => {});
  }
  // Na derrota a trilha fica distante; no recomeço volta ao normal.
  function clima(baixo) {
    if (!motor) return;
    const t = motor.ctx.currentTime;
    motor.abafador.frequency.setTargetAtTime(baixo ? 520 : 18000, t, baixo ? 0.12 : 0.06);
    motor.mus.gain.setTargetAtTime(baixo ? 0.45 : 0.75, t, 0.1);
  }
  // Volumes da chuva e dos grilos (0 a 1); só mexe quando a mudança é perceptível.
  const nivel = { chuva: 0, grilos: 0 }, MAXIMO = { chuva: 0.06, grilos: 0.06 };
  function ambiente(chuva, grilos) {
    if (!motor) return;
    const alvo = { chuva, grilos };
    for (const k in alvo) if (Math.abs(alvo[k] - nivel[k]) > 0.02 || (alvo[k] === 0 && nivel[k] !== 0)) {
      nivel[k] = alvo[k]; motor.ambiente[k].gain.setTargetAtTime(alvo[k] * MAXIMO[k], motor.ctx.currentTime, 0.4);
    }
  }
  function mudar(campo, valor) {
    prefs[campo] = valor;
    aplicar();
    try { localStorage.setItem(CHAVE, JSON.stringify(prefs)); } catch (e) { /* segue sem salvar */ }
  }
  return { prefs, ganhoCanal, ativar, suspender, tocar, clima, ambiente, mudar, get motor() { return motor; } };
})();
