'use strict';
/* Hora do dia e tempo conforme a distância. Só números: recebe metros e devolve
   intensidades de 0 a 1. O ciclo se repete, então a corrida nunca fica parada
   em uma única paisagem. O ponto de partida é sorteado (veja INICIOS).

      0 m  dia
    400 m  começa a entardecer
    800 m  noite fechada (lua, estrelas, tochas e quiosques acesos)
   1400 m  amanhece
   1850 m  dia de novo
   2350 m  o céu fecha
   2500 m  chuva; trovoada por volta de 2700 m
   3150 m  a chuva passa e surge o arco-íris
   3600 m  fim do ciclo, igual ao começo                                     */

const Clima = (() => {
  const CICLO = 3600;
  const sobe = (m, a, b) => suavizar((m - a) / (b - a));
  const faixa = (m, a, b, c, d) => sobe(m, a, b) * (1 - sobe(m, c, d));

  function em(metros) {
    const m = ((metros % CICLO) + CICLO) % CICLO;
    return {
      sol: 1 - sobe(m, 400, 680) + sobe(m, 1440, 1800),       // altura do sol
      poente: faixa(m, 400, 530, 620, 820),
      noite: faixa(m, 470, 800, 1380, 1700),
      lua: faixa(m, 630, 900, 1290, 1480),
      aurora: faixa(m, 1370, 1500, 1620, 1880),
      nuvens: faixa(m, 2330, 2520, 3060, 3300),
      chuva: faixa(m, 2500, 2620, 2960, 3140),
      trovoada: faixa(m, 2640, 2720, 2900, 2970),
      arco: faixa(m, 3090, 3240, 3420, 3570)
    };
  }

  /* Raio em andamento no instante t, ou null. Um a cada 7 s, no máximo. */
  function raio(t, trovoada) {
    if (trovoada < 0.5) return null;
    const id = Math.floor(t / 7), r = criarSorteio(id * 977 + 5), u = t - id * 7 - 0.5 - r() * 3.5;
    return u >= 0 && u < 2 ? { id, u, x: 0.3 + r() * 0.62, r } : null;
  }

  /* Cada corrida começa em um ponto sorteado do ciclo e segue dali; o placar sempre parte do zero.
     Para ver uma fase específica: index.html?cenario=2500 (vale para todas as corridas). */
  const INICIOS = [0, 500, 850, 1480, 2400, 2640, 3180];   // dia, entardecer, noite, amanhecer, céu fechando, chuva, arco-íris
  const pedido = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('cenario');
  const fixo = pedido && Number(pedido) >= 0 && Number(pedido) < 1e6 ? Number(pedido) : null;
  let adianto = fixo || 0;
  function sortear() {
    if (fixo !== null) return;
    const l = INICIOS.filter(m => m !== adianto);          // nunca repete a paisagem da corrida anterior
    adianto = l[Math.floor(Math.random() * l.length)];
  }
  return { CICLO, INICIOS, em, raio, sortear, get adianto() { return adianto; } };
})();
