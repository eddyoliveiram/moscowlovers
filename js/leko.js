'use strict';
/* Leko: camisa florida aberta, bermuda laranja e chinelos.
   A cabeça foi traçada sobre a folha de referência; m() leva as coordenadas
   dela para as mesmas do boneco. */

const Leko = (() => {
  const { curva, traco, cheio, olhosTontos, olhosDor, bocaExpressiva } = Boneco;
  const m = (pts, fechada = true, tensao = 0.16) => curva(pts.map(([x, y]) => [(x - 235) * 2.13 + 202.5, (y - 146) * 2.13 + 142]), fechada, tensao);

  const COR = {
    traco: '#231918',
    pele: '#efab74', peleLuz: '#fbc792', peleSombra: '#c8754c',
    pele2: '#d98a5c', pele2Sombra: '#a85a3a',
    camisa: '#2faea3', camisaLuz: '#56cfbd', camisaSombra: '#1b7a7c', camisaFundo: '#176468',
    bermuda: '#f2782b', bermudaLuz: '#ffa044', bermudaSombra: '#c94a1f', bermuda2: '#cf5a22', bermuda2Sombra: '#963716',
    cabelo: '#2b2523', cabeloEscuro: '#151011', cabeloLuz: '#4d423d', cabeloBrilho: '#75665c',
    sola: '#17283a', sandalia: '#1d3a54', sandaliaLuz: '#4a7391'
  };

  const F = {
    rosto: m([[226, 173], [227.5, 165], [229, 158.5], [236, 156], [247, 156], [251, 161], [252, 167], [251.6, 172], [252.2, 177], [251.5, 182],
      [249, 186.6], [245, 190], [241, 191.7], [237, 191], [232.5, 188.6], [228.4, 185.2], [225.6, 181], [225, 177]]),
    lado: m([[225.4, 174], [227.2, 173], [228, 178], [230.5, 183], [235, 187.5], [241, 189.4], [246, 187.5], [250, 183], [249, 186.6], [245, 190], [241, 191.7], [237, 191], [232.5, 188.6], [228.4, 185.2], [225.6, 181]]),
    sombraTesta: m([[227, 171], [228.4, 161], [232, 160], [238, 160], [244, 156.6], [250, 158], [251.8, 165], [250.4, 163], [248.6, 159], [244, 158.8], [239, 162.2], [232, 163], [229.8, 165], [229, 169]]),
    orelha: m([[216.9, 175.5], [217.4, 172.4], [219.2, 170.8], [221.4, 171], [224.2, 174], [225.2, 178], [224.6, 181.2], [222.4, 182.2], [220, 180.8], [218, 178.2]]),
    orelhaDentro: m([[219.4, 174.6], [221, 173], [223.2, 175.6], [223.4, 179.4], [221.4, 178.6], [220.8, 176.6]]),
    cabelo: m([[217.8, 172.6], [216.4, 168], [215.1, 164], [215.1, 160], [216.8, 157], [219, 155.4], [215.9, 154.6], [219, 152.6], [220.3, 149.6], [221.3, 151.8],
      [224, 150], [228, 147.5], [233, 146.8], [238, 145.9], [243, 147], [247.4, 149.4], [245.6, 145.8], [249, 147.2], [251, 150], [251.6, 153.2], [253.5, 152.4],
      [254, 156.4], [255.8, 156.6], [255.2, 160.2], [252.2, 164], [250.6, 162.4], [249.8, 159], [247.4, 157], [244, 157], [241, 158.4], [238, 160.4], [233, 161],
      [230.2, 159.8], [228.2, 162], [227.9, 166], [226.2, 169.5], [225.8, 174.2], [223.6, 172.6], [221.2, 170.2], [218.8, 170.6]], true, 0.11),
    mecha1: m([[223, 156], [227, 151.5], [233, 149.6], [238, 150], [233, 151.6], [228, 153.6]]),
    mecha2: m([[230, 157.6], [236, 156], [241, 151.6], [245.6, 151.2], [242, 154.6], [237.6, 158.2], [233, 159]]),
    mecha3: m([[217, 163], [219.6, 158.8], [224, 158], [221.6, 160.4], [219, 165]]),
    mecha4: m([[248, 150.6], [250.6, 154], [253, 159], [250.6, 157.6], [248.4, 154.4]]),
    fio1: m([[225, 153.4], [229, 150.6], [234, 150]], false),
    fio2: m([[232, 157.4], [237.4, 155.6], [241.6, 152.2]], false),
    fio3: m([[218, 162], [220.4, 159.4], [223.4, 158.8]], false),
    fio4: m([[240, 149], [244.6, 150.6], [247.4, 153.6]], false),
    sobrancelhaE: m([[230.8, 167.8], [232.6, 165.4], [235.4, 164.8], [238.4, 166.2], [241.2, 166.6], [240.4, 168.6], [237.2, 167.9], [234.8, 166.9], [232.6, 167.3], [231.6, 168.6]]),
    sobrancelhaD: m([[244.8, 168.6], [246.6, 166.2], [249.4, 165.2], [251.6, 165.8], [251.8, 167.8], [249.2, 167.3], [247, 168.6], [245.4, 169.8]]),
    olhoE: m([[231.8, 172], [233, 170], [235.8, 169.2], [238.6, 170], [239.6, 172.2], [238, 174.8], [234.4, 175]]),
    olhoD: m([[244.8, 172.6], [245.8, 170.6], [248, 169.4], [250.4, 170], [250.8, 172.6], [249, 174.7], [246, 174.7]]),
    nariz: m([[244.4, 173.4], [245.6, 175.6], [246.6, 177.2], [246, 178.8], [244.6, 179]], false),
    narizSombra: m([[240.6, 178], [243, 178.4], [246, 178], [245.6, 179.6], [243, 180], [241, 179.5]]),
    bigode: m([[234.8, 183.5], [236.8, 181.4], [239.6, 180], [242, 180], [243.2, 180.8], [244.6, 179.9], [246.6, 180.6], [248.2, 183], [248, 184], [245.6, 182.7], [243.3, 182.1], [241, 183], [238, 183.8]]),
    labios: m([[238.8, 184.5], [241.4, 184], [243.4, 184.3], [245.8, 184], [244.8, 186], [242.4, 186.7], [240, 186]]),
    boca: m([[238.6, 184.5], [242.6, 185], [246, 184.2]], false),
    cavanhaque: m([[237.6, 190.8], [239.4, 189.2], [241.2, 188.6], [242, 187.5], [243.2, 188.6], [245.4, 189.2], [244.8, 190.6], [241.2, 192.4]]),
    pescoco: curva([[182, 224], [184, 238], [191, 248], [202, 252], [209, 245], [210, 236], [200, 226]]),
    tronco: curva([[178, 233], [190, 246], [203, 250], [210, 243], [215, 249], [216, 261], [213, 278], [210, 296], [194, 297], [166, 291], [168, 262], [172, 242]], true, 0.12),
    troncoSombra: curva([[186, 246], [195, 254], [206, 255], [203, 260], [197, 262], [201, 276], [197, 297], [180, 294], [184, 268]]),
    // camisa aberta: aba de cá, aba de lá e golas
    aba: curva([[180, 230], [185, 240], [190.5, 254], [193, 268], [191, 286], [187, 304], [172, 301], [155, 294], [161, 274], [165, 256], [170, 239]], true, 0.1),
    abaSombra: curva([[166, 256], [174, 262], [176, 280], [173, 301], [155, 294], [161, 274]]),
    abaLa: curva([[210, 239], [217, 247], [219, 260], [217, 280], [215, 300], [207, 301], [209, 280], [211, 262], [207, 249]], true, 0.1),
    gola: curva([[180, 228], [188, 239], [196, 252], [187, 254], [179, 246], [174, 235]], true, 0.06),
    golaLa: curva([[209, 236], [215, 244], [213, 254], [207, 250]], true, 0.06)
  };

  function flor(c, x, y, r, giro = 0) {
    c.fillStyle = '#ee6a35'; c.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = giro + i * Math.PI * 0.4, px = x + Math.cos(a) * r * 0.62, py = y + Math.sin(a) * r * 0.62;
      c.moveTo(px + r * 0.46, py); c.arc(px, py, r * 0.46, 0, 7);
    }
    c.fill();
    c.fillStyle = '#ffcf5a'; c.beginPath(); c.arc(x, y, r * 0.34, 0, 7); c.fill();
  }
  function folha(c, x, y, a) { c.fillStyle = '#a5d86a'; c.beginPath(); c.ellipse(x, y, 4.4, 1.9, a, 0, 7); c.fill(); }

  function cabeca(c, est) {
    const e = est.rosto;
    c.save();
    c.translate(-198, -236);
    traco(c, F.rosto, COR.traco, 6); traco(c, F.orelha, COR.traco, 6);
    cheio(c, F.rosto, COR.pele); cheio(c, F.lado, '#d78a58'); cheio(c, F.sombraTesta, '#d98c5a');
    c.fillStyle = 'rgba(255,208,154,.6)'; c.beginPath(); c.ellipse(200, 212, 6.5, 4, 0.3, 0, 7); c.fill();

    c.save();
    c.translate(200, 190); c.transform(1, 0, est.balanco || 0, 1, 0, 0); c.translate(-200, -190);
    traco(c, F.cabelo, COR.cabeloEscuro, 3.4); cheio(c, F.cabelo, COR.cabelo);
    for (const k of ['mecha1', 'mecha2', 'mecha3', 'mecha4']) cheio(c, F[k], '#403632');
    c.lineCap = 'round';
    traco(c, F.fio1, COR.cabeloBrilho, 1.6); traco(c, F.fio2, COR.cabeloBrilho, 1.6); traco(c, F.fio3, COR.cabeloBrilho, 1.4); traco(c, F.fio4, COR.cabeloLuz, 1.5);
    c.restore();

    cheio(c, F.orelha, COR.pele); cheio(c, F.orelhaDentro, COR.peleSombra);

    if (e === 'tonto') olhosTontos(c, est, [[204.5, 197.5, 1], [230, 197.5, 0.85]], COR.traco);
    else if (e === 'dor') olhosDor(c, 3, -4.5, COR.traco);
    else {
      const r = e === 'susto' ? 0.6 : 1;
      cheio(c, F.olhoE, '#fdfefe'); cheio(c, F.olhoD, '#fdfefe');
      if (e === 'susto') { c.beginPath(); c.ellipse(204.5, 197.5, 8, 7.4, 0, 0, 7); c.ellipse(229.5, 197.5, 6, 7, 0, 0, 7); c.fill(); }
      c.fillStyle = '#1c1414';
      c.beginPath(); c.ellipse(206.2, 197.8, 4.4 * r, 5.5 * r, 0, 0, 7); c.ellipse(231, 197.6, 3.3 * r, 5.2 * r, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(207.8, 195.4, 1.5, 0, 7); c.arc(232, 195.4, 1.2, 0, 7); c.fill();
      c.strokeStyle = COR.traco; c.lineWidth = 2.1; c.lineCap = 'round';
      c.beginPath(); c.moveTo(195.4, 197.6); c.quadraticCurveTo(202.5, 188, 212.4, 196.4);
      c.moveTo(223.4, 197.6); c.quadraticCurveTo(229.5, 188.6, 236, 195.6); c.stroke();
      if (est.piscar) {
        cheio(c, F.olhoE, COR.pele); cheio(c, F.olhoD, COR.pele);
        c.beginPath(); c.moveTo(196, 198.5); c.quadraticCurveTo(203, 202, 212, 198.5); c.moveTo(224, 198.5); c.quadraticCurveTo(229, 202, 235.5, 198.5); c.stroke();
      }
    }
    c.save();
    if (e === 'susto' || e === 'tonto') c.translate(0, -3.5);
    cheio(c, F.sobrancelhaE, COR.cabeloEscuro); cheio(c, F.sobrancelhaD, COR.cabeloEscuro);
    c.restore();

    cheio(c, F.narizSombra, '#c96f49'); c.lineCap = 'round'; traco(c, F.nariz, '#7f3d29', 1.7);
    cheio(c, F.cavanhaque, '#231a18');
    if (!bocaExpressiva(c, e, 3, -3.5)) { cheio(c, F.labios, '#d9785c'); traco(c, F.boca, '#8c332a', 1.7); }
    cheio(c, F.bigode, '#1f1716');
    c.restore();
  }

  function corpo(c, est = {}) {
    // abdômen
    traco(c, F.tronco, COR.traco, 6); cheio(c, F.tronco, COR.pele); cheio(c, F.troncoSombra, '#d98f5e');
    c.lineCap = 'round'; c.strokeStyle = '#b8663f'; c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(204.5, 257); c.lineTo(204, 270); c.moveTo(197, 265); c.quadraticCurveTo(201, 268.5, 204, 265.5); c.quadraticCurveTo(208, 268, 212, 264); c.stroke();
    c.fillStyle = '#9c5132'; c.beginPath(); c.ellipse(203.6, 282, 1.3, 2, 0, 0, 7); c.fill();
    // cós e cordão
    c.beginPath(); c.moveTo(166, 288); c.lineTo(211, 291); c.lineTo(210.5, 300); c.lineTo(166, 299); c.closePath();
    c.strokeStyle = COR.traco; c.lineWidth = 3; c.stroke(); c.fillStyle = COR.bermudaSombra; c.fill();
    c.strokeStyle = '#fff3df'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(203, 294); c.quadraticCurveTo(199.5, 301, 200.5, 309); c.moveTo(203, 294); c.quadraticCurveTo(207, 300, 205.5, 307); c.stroke();
    traco(c, F.pescoco, COR.traco, 5); cheio(c, F.pescoco, COR.pele2);
    // camisa, com a barra solta acompanhando o movimento
    c.save();
    c.translate(190, 238); c.transform(1, 0, -(est.balanco || 0) * 2.4, 1, 0, 0); c.translate(-190, -238);
    traco(c, F.abaLa, COR.traco, 5); cheio(c, F.abaLa, COR.camisaSombra);
    c.save(); c.clip(F.abaLa); flor(c, 214, 270, 6, 0.4); folha(c, 213, 288, 1.1); c.restore();
    traco(c, F.golaLa, COR.traco, 4); cheio(c, F.golaLa, COR.camisa);
    traco(c, F.aba, COR.traco, 6); cheio(c, F.aba, COR.camisa);
    c.save(); c.clip(F.aba);
    cheio(c, F.abaSombra, COR.camisaSombra);
    c.strokeStyle = COR.camisaLuz; c.lineWidth = 5; c.beginPath(); c.moveTo(187, 246); c.quadraticCurveTo(193, 270, 185, 304); c.stroke();
    flor(c, 182, 266, 8, 0.2); flor(c, 169, 285, 8.6, 0.9); flor(c, 186, 295, 6, 0.5);
    folha(c, 174, 270, -0.6); folha(c, 184, 281, 0.5); folha(c, 162, 293, 0.9); folha(c, 193, 278, 1.2);
    c.restore();
    c.restore();
    traco(c, F.gola, COR.traco, 4); cheio(c, F.gola, COR.camisaLuz);
  }
  function corpoRetrato(c) { corpo(c); manga(c, [172, 247], -1.24, true); }

  // Manga curta, presa ao ângulo do braço.
  function manga(c, ombro, s, perto) {
    c.save(); c.translate(ombro[0], ombro[1]); c.rotate(-s);
    c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-12.5, -13.5, 0, -13.5); c.quadraticCurveTo(12.5, -13.5, 13, 0);
    c.lineTo(14, 18); c.quadraticCurveTo(0, 21, -14, 18.5); c.closePath();
    c.strokeStyle = COR.traco; c.lineWidth = 5.6; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = perto ? COR.camisa : COR.camisaSombra; c.fill(); c.clip();
    c.fillStyle = perto ? COR.camisaSombra : COR.camisaFundo; c.fillRect(-15, -14, 8, 36); c.fillRect(-15, 14.5, 30, 6);
    if (perto) { c.fillStyle = COR.camisaLuz; c.beginPath(); c.ellipse(5, -6, 5, 4, 0.5, 0, 7); c.fill(); }
    flor(c, 1, 5, 7.6, 0.3); folha(c, 10, 12, -0.8); folha(c, -8, -5, 0.8);
    c.restore();
  }

  function tiras(c) { // tira em V do chinelo
    c.strokeStyle = COR.sandalia; c.lineWidth = 3.8; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(3, 8); c.quadraticCurveTo(8, 0.5, 19, 2.6); c.moveTo(19, 2.6); c.lineTo(20, 8); c.stroke();
  }
  function detalheBermuda(c, L, perto) {
    c.save(); c.beginPath(); c.rect(-18, -14, 35, L + 13); c.clip();
    const p = perto ? '#ffc04a' : '#e08a35';
    for (const [x, y, r] of perto ? [[3, 12, 7], [-9, 26, 6.4], [12, 27, 5.4], [-4, -4, 5]] : [[4, 14, 6.4], [-8, 27, 6]]) {
      c.fillStyle = p; c.beginPath();
      for (let i = 0; i < 5; i++) { const a = r + i * Math.PI * 0.4, px = x + Math.cos(a) * r * 0.6, py = y + Math.sin(a) * r * 0.6; c.moveTo(px + r * 0.4, py); c.arc(px, py, r * 0.4, 0, 7); }
      c.fill(); c.fillStyle = perto ? '#fff0b0' : '#f5b85e'; c.beginPath(); c.arc(x, y, r * 0.28, 0, 7); c.fill();
    }
    c.restore();
  }

  return Boneco.criar({ COR, cabeca, corpo, corpoRetrato, manga, tiras, detalheBermuda });
})();
