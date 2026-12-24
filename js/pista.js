'use strict';
/* Regras do mundo e pista procedural. Sem DOM: só números. */

const CFG = Object.freeze({
  ALTURA_EDDY: 145,       // altura do personagem na tela lógica
  VEL: 300,               // unidades por segundo
  UN_POR_M: 50,           // unidades por metro
  SALTO_ALTURA: 160,
  SALTO_TEMPO: 0.8,
  COCO_VEL: 1.35,         // água de coco: velocidade multiplicada
  COCO_TEMPO: 5,          // segundos
  ACAI_RITMO: 0.7,        // açaí: câmera lenta (salto e corrida juntos, então as distâncias não mudam)
  ACAI_TEMPO: 5,
  MORTAL_ALTURA: 90,      // quanto o segundo salto sobe a partir de onde Eddy está
  MORTAL_GIRO: 0.52,      // duração da volta completa, em segundos
  DIST_MIN: 455,          // entre centros de perigos
  DIST_MAX: 610,
  BURACO_MIN: 100,
  BURACO_MAX: 144,
  BURACO_FUNDO: 104,
  BURACO_FOLGA: 8,        // tolerância em cada borda do buraco
  DESNIVEL_MAX: 48,
  PLANO: 125,             // trecho plano de cada lado do centro de um perigo
  LARGADA: 1150,          // pista livre no começo
  MEIA_LARGURA: 17,       // metade da caixa de colisão de Eddy
  INSETO_PASSO: 0.18,     // quanto o inseto anda para cada unidade que Eddy corre
  PASSO: 1 / 120          // passo fixo da simulação
});

const limitar = (v, a, b) => v < a ? a : v > b ? b : v;
const misturar = (a, b, t) => a + (b - a) * t;
const suavizar = t => { t = limitar(t, 0, 1); return t * t * (3 - 2 * t); };

/* Gerador pseudoaleatório com semente (mulberry32). */
function criarSorteio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Altura do salto depois de t segundos: parábola de altura e duração fixas. */
function arcoSalto(t) {
  const u = t / CFG.SALTO_TEMPO;
  return 4 * CFG.SALTO_ALTURA * u * (1 - u);
}

/* Medidas dos obstáculos. "redondo" usa contorno arredondado na colisão. */
const OBSTACULOS = Object.freeze({
  barreira: { w: 80, h: 62 },
  tronco:   { w: 98, h: 44, redondo: true },
  caixa:    { w: 62, h: 60 },
  caixas:   { w: 104, h: 50 },
  pedra:    { w: 92, h: 52, redondo: true },
  inseto:   { w: 64, h: 40, redondo: true }     // anda, e morre se Eddy cair em cima
});

class Pista {
  constructor(semente, largada = CFG.LARGADA) {
    this.sorteio = criarSorteio(semente);
    this.perigos = [];
    this.itens = [];
    this.sorteioItens = criarSorteio(semente ^ 0x5bd1e995);   // à parte, para não mexer nos perigos
    this.proximoItem = 3 + Math.floor(this.sorteioItens() * 4);
    this.rampas = [];
    this.nivel = 0;
    this.ultimoX = null;
    this.largada = largada;
    this.historico = [];
    this.total = 0;
  }

  sortearTipo() {
    const r = this.sorteio;
    for (;;) {
      const v = r();
      const tipo = v < 0.28 ? 'buraco' : v < 0.43 ? 'barreira' : v < 0.57 ? 'tronco'
        : v < 0.67 ? 'caixa' : v < 0.74 ? 'caixas' : v < 0.86 ? 'pedra' : 'inseto';
      const [a, b] = this.historico;
      if (tipo === a && (tipo !== 'buraco' || tipo === b)) continue; // evita monotonia
      this.historico = [tipo, a];
      return tipo;
    }
  }

  proximo() {
    const r = this.sorteio;
    const primeiro = this.ultimoX === null;
    const x = primeiro ? this.largada + r() * 120
      : this.ultimoX + CFG.DIST_MIN + r() * (CFG.DIST_MAX - CFG.DIST_MIN);

    if (!primeiro && r() < 0.75) {
      const x0 = this.ultimoX + CFG.PLANO, x1 = x - CFG.PLANO;
      const limite = Math.min(CFG.DESNIVEL_MAX, (x1 - x0) * 0.2); // mantém a subida suave
      const alvo = limitar(r() * CFG.DESNIVEL_MAX, this.nivel - limite, this.nivel + limite);
      if (Math.abs(alvo - this.nivel) > 6) {
        this.rampas.push({ x0, x1, h0: this.nivel, h1: alvo });
        this.nivel = alvo;
      }
    }

    const tipo = this.sortearTipo();
    const p = { tipo, x, nivel: this.nivel, variante: Math.floor(r() * 1000), indice: this.total++ };
    if (tipo === 'buraco') {
      p.w = CFG.BURACO_MIN + r() * (CFG.BURACO_MAX - CFG.BURACO_MIN);
      p.h = 0;
    } else {
      p.w = OBSTACULOS[tipo].w;
      p.h = OBSTACULOS[tipo].h;
    }
    if (tipo === 'inseto') p.base = x;
    p.x0 = x - p.w / 2;
    p.x1 = x + p.w / 2;
    this.perigos.push(p);
    if (p.indice === this.proximoItem) this.porItem(p);
    this.ultimoX = x;
  }

  /* Itens a cada 7 a 11 perigos: no meio do trecho livre, pegos só de correr,
     ou no alto de um obstáculo, pegos por quem salta sobre ele. */
  porItem(p) {
    const r = this.sorteioItens, tipo = r() < 0.6 ? 'coco' : 'acai', alto = r() < 0.5;
    const x = alto ? p.x : (this.ultimoX + p.x) / 2;
    this.itens.push({ tipo, x, y: this.altura(x) + (alto ? 218 : 62), pego: false });
    this.proximoItem += 7 + Math.floor(r() * 5);
  }

  /* Item tocado pelo corpo de Eddy, com o centro em x e os pés na altura y. */
  itemEm(x, y) {
    for (const i of this.itens) if (!i.pego && Math.abs(i.x - x) < 40 && i.y > y - 16 && i.y < y + CFG.ALTURA_EDDY + 14) return i;
    return null;
  }

  garantir(ate) {
    while (this.ultimoX === null || this.ultimoX < ate) this.proximo();
  }

  esquecer(antesDe) {
    while (this.perigos.length && this.perigos[0].x1 < antesDe) this.perigos.shift();
    while (this.itens.length && this.itens[0].x < antesDe - 60) this.itens.shift();
    while (this.rampas.length > 1 && this.rampas[1].x0 < antesDe) this.rampas.shift();
  }

  /* Altura do chão (positiva para cima) na posição x. */
  altura(x) {
    for (let i = this.rampas.length - 1; i >= 0; i--) {
      const r = this.rampas[i];
      if (x >= r.x1) return r.h1;
      if (x >= r.x0) return misturar(r.h0, r.h1, suavizar((x - r.x0) / (r.x1 - r.x0)));
    }
    return this.rampas.length ? this.rampas[0].h0 : 0;
  }

  buracoEm(x) {
    const f = CFG.BURACO_FOLGA;
    for (const p of this.perigos) {
      if (p.x0 > x) break;
      if (p.tipo === 'buraco' && x > p.x0 + f && x < p.x1 - f) return p;
    }
    return null;
  }

  /* Insetos andam ao encontro de Eddy. A posição depende só da distância d corrida: chegam ao
     ponto sorteado (base) junto com ele, o que preserva o espaço livre entre os perigos. */
  mover(d) {
    for (const p of this.perigos) {
      if (p.tipo !== 'inseto' || p.morto !== undefined) continue;
      p.x = p.base + limitar((p.base - d) * CFG.INSETO_PASSO, -60, 200);
      p.x0 = p.x - p.w / 2; p.x1 = p.x + p.w / 2; p.nivel = this.altura(p.x);
    }
  }

  /* Pés na altura y, vindo de cima: pisou no inseto ou bateu de frente? */
  pisou(p, y) { return p.tipo === 'inseto' && y >= p.nivel + p.h * 0.4; }

  /* Obstáculo tocado por Eddy com o centro em x e os pés na altura y. */
  colisao(x, y) {
    const m = CFG.MEIA_LARGURA;
    this.mover(x);
    for (const p of this.perigos) {
      if (p.x0 > x + m) break;
      if (p.tipo === 'buraco' || p.morto !== undefined) continue;
      const meia = p.w / 2 - 6;
      const a = x - m - p.x, b = x + m - p.x;
      if (b < -meia || a > meia) continue;
      let topo = p.h - 5;
      if (OBSTACULOS[p.tipo].redondo) {
        const u = Math.abs(limitar(0, a, b)) / meia;
        topo *= Math.sqrt(Math.max(0, 1 - u * u * u));
      }
      if (y < p.nivel + topo) return p;
    }
    return null;
  }
}
