'use strict';
/* Gabi: cabelo preto curtinho e ondulado, óculos ovais, vestido marrom com folhas
   claras e uma tatuagem que cobre o braço. */

const Gabi = (() => {
  const { curva, traco, cheio, membro, olhosCilios, bocaExpressiva } = Boneco;

  // Cabelo rente: abaixa o que passa da linha da testa.
  const rente = (pts, ...r) => curva(pts.map(([x, y]) => [205 + (x - 205) * 0.965, y < 180 ? 180 - (180 - y) * 0.8 : y]), ...r);

  const COR = {
    traco: '#2a1a1c',
    pele: '#f0b588', peleLuz: '#ffd4aa', peleSombra: '#c67c5b',
    pele2: '#d9926c', pele2Sombra: '#a55c45',
    vestido: '#8a3a26', vestidoSombra: '#5f2418', vestidoLuz: '#a9503a', folha: '#fbf0df', folhaSombra: '#dcbfa6',
    cabelo: '#2c2325', cabeloEscuro: '#160f12', cabeloMeio: '#43363a', cabeloBrilho: '#7b6a6c',
    armacao: '#5a2430', tinta: 'rgba(60,48,58,.8)', sola: '#33211c', sandalia: '#4a2a20', sandaliaLuz: '#8a5b44'
  };

  const F = {
    rosto: curva([[184, 192], [189, 174], [200, 167], [225, 168], [235, 181], [235.6, 196], [233.8, 201], [235, 213], [232, 226], [225, 236],
      [217.4, 240], [208, 240], [196, 235.4], [186, 227], [181.6, 216], [181, 204]]),
    lado: curva([[182, 208], [186, 218], [193, 228], [203, 234.6], [212, 237.4], [221, 236], [229, 229], [225, 236], [217.4, 240], [208, 240], [196, 235.4], [186, 227], [181.6, 216]]),
    sombraTesta: curva([[185, 200], [187, 184], [196, 176], [210, 178], [224, 175], [234, 184], [235, 192], [229, 182], [215, 183], [202, 181], [193, 187], [190, 198]]),
    orelha: curva([[168, 205], [169, 200], [173, 197], [177.6, 199.6], [180.8, 206], [181.8, 213], [178.6, 217], [173.6, 214], [169.6, 210]]),
    orelhaDentro: curva([[171.6, 203], [174, 201], [177, 205], [178.4, 211.6], [175, 211], [174.8, 207]]),
    cabelo: rente([[172, 200], [166.5, 194], [163.6, 184], [164, 174], [167.6, 167], [168.6, 160], [175, 155.6], [180, 149.6], [189, 147.4], [197, 143.4], [206, 144.6], [214, 142.8],
      [222, 146], [230, 147], [235.6, 152.6], [240, 158], [240.6, 166], [242.6, 173], [240, 181], [236.6, 187.4], [233.6, 181], [227, 176], [220, 178.4], [212, 175.6], [204, 179], [196, 177.6],
      [190.6, 184], [188.6, 193], [186, 203], [183.4, 211], [180.6, 205], [177, 198.6]], true, 0.17),
    onda1: rente([[176, 163], [184, 155], [194, 154], [200, 158], [191, 160], [184, 167], [177, 172]]),
    onda2: rente([[199, 151], [209, 149], [218, 153], [221, 160], [212, 157], [204, 158]]),
    onda3: rente([[204, 169], [212, 164], [222, 167], [229, 163], [228, 171], [219, 173], [210, 172]]),
    onda4: rente([[168, 180], [173, 174], [181, 175], [184, 181], [177, 182], [171, 188]]),
    onda5: rente([[227, 151], [234, 156], [237, 165], [231, 160]]),
    fio1: rente([[178, 166], [185, 158], [195, 156.4]], false), fio2: rente([[202, 153], [210, 151.4], [218, 156]], false), fio3: rente([[207, 169.6], [214, 166.6], [223, 169]], false),
    fio4: rente([[170, 184], [174, 177.4], [181, 178]], false), fio5: rente([[187, 172], [195, 166.4], [204, 164]], false),
    sobrancelhaE: curva([[191, 190], [196, 185.6], [203, 184.6], [211, 187.6], [212, 190.4], [203, 189], [196, 189.4]]),
    sobrancelhaD: curva([[220, 190], [225, 186], [231, 185], [234.6, 187.6], [229.6, 189], [224.6, 190.4]]),
    nariz: curva([[219.8, 205], [222, 210.6], [224, 214.6], [222.4, 217.4], [219, 217.8]], false),
    labios: curva([[206.4, 226.6], [211.6, 225], [215.4, 226], [219.4, 224.8], [224.6, 225.4], [222, 229.6], [216, 231.4], [210, 230]]),
    boca: curva([[204.6, 225.6], [210, 227.6], [217, 227.8], [226, 224.6]], false),
    pescoco: curva([[184, 224], [185, 238], [191, 248], [202, 252], [208, 246], [209, 235], [200, 226]]),
    tronco: curva([[179, 234], [189, 246], [205, 249], [211, 242], [215, 252], [216, 264], [212, 280], [210, 296], [190, 297], [163, 290], [166, 272], [167, 256], [172, 242]], true, 0.12),
    corpete: curva([[181, 233], [186, 243], [193, 254], [201, 264], [206, 257], [209.4, 247], [211.4, 239], [215, 250], [217.4, 264], [213.6, 280], [212, 298], [192, 300], [161, 293], [165.6, 275], [167.6, 259], [173, 244]], true, 0.1),
    corpeteSombra: curva([[168, 258], [177, 266], [178, 284], [182, 298], [161, 293], [165.6, 275]]),
    faixa: curva([[163.6, 279], [186, 286], [213.6, 281], [212.6, 291], [187, 297], [161.6, 289]], true, 0.12)
  };

  // Folha clara serrilhada, como na estampa do vestido.
  function folha(c, x, y, a, l) {
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = COR.folha; c.beginPath(); c.moveTo(0, -l);
    for (let i = 1; i <= 5; i++) { const v = -l + i * l * 0.36, w = l * 0.46 * Math.sin(Math.PI * i / 6); c.lineTo(w * 1.15, v - l * 0.1); c.lineTo(w * 0.62, v); }
    c.lineTo(0, l); for (let i = 5; i >= 1; i--) { const v = -l + i * l * 0.36, w = l * 0.46 * Math.sin(Math.PI * i / 6); c.lineTo(-w * 0.62, v); c.lineTo(-w * 1.15, v - l * 0.1); } c.fill();
    c.strokeStyle = COR.vestido; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -l * 0.7); c.lineTo(0, l * 0.9); c.stroke(); c.restore();
  }

  function cabeca(c, est) {
    const e = est.rosto;
    c.save(); c.translate(-198, -236);
    traco(c, F.rosto, COR.traco, 5.6); traco(c, F.orelha, COR.traco, 5.6);
    cheio(c, F.rosto, COR.pele); cheio(c, F.lado, '#d8936a'); cheio(c, F.sombraTesta, '#d99468');
    c.fillStyle = 'rgba(236,120,100,.32)'; c.beginPath(); c.ellipse(195, 217, 6.6, 4.2, 0.2, 0, 7); c.ellipse(231, 216, 3.2, 3.8, 0, 0, 7); c.fill();

    olhosCilios(c, est, { traco: COR.traco, pele: COR.pele, iris: '#4a2d1e' });
    c.save(); if (e === 'susto' || e === 'tonto') c.translate(0, -3);
    cheio(c, F.sobrancelhaE, COR.cabeloEscuro); cheio(c, F.sobrancelhaD, COR.cabeloEscuro); c.restore();
    c.lineCap = 'round'; traco(c, F.nariz, '#8f4a35', 1.7);
    if (!bocaExpressiva(c, e, 0, 0)) { cheio(c, F.labios, '#cf6f66'); traco(c, F.boca, '#8a352f', 1.8); }

    // cabelo curto, com leve balanço
    c.save(); c.translate(200, 190); c.transform(1, 0, est.balanco || 0, 1, 0, 0); c.translate(-200, -190);
    traco(c, F.cabelo, COR.cabeloEscuro, 3.4); cheio(c, F.cabelo, COR.cabelo);
    for (const k of ['onda1', 'onda2', 'onda3', 'onda4', 'onda5']) cheio(c, F[k], COR.cabeloMeio);
    for (const k of ['fio1', 'fio2', 'fio3', 'fio4', 'fio5']) traco(c, F[k], COR.cabeloBrilho, 1.6);
    c.restore();
    cheio(c, F.orelha, COR.pele); cheio(c, F.orelhaDentro, COR.peleSombra);
    c.fillStyle = COR.traco; c.beginPath(); c.arc(175.4, 218, 3, 0, 7); c.fill(); c.fillStyle = '#f4c552'; c.beginPath(); c.arc(175.4, 218, 1.9, 0, 7); c.fill();

    // óculos ovais; na batida entortam
    c.save(); if (e === 'dor' || e === 'tonto') { c.translate(214, 204); c.rotate(0.12); c.translate(-214, -201); }
    const lentes = () => { c.beginPath(); c.ellipse(201.6, 203.4, 12.4, 10, 0, 0, 7); c.moveTo(236.4, 203.4); c.ellipse(227.2, 203.4, 9.2, 9.6, 0, 0, 7); };
    c.fillStyle = 'rgba(200,214,240,.1)'; lentes(); c.fill();
    c.strokeStyle = COR.traco; c.lineWidth = 3.8; lentes(); c.stroke(); c.strokeStyle = COR.armacao; c.lineWidth = 2.2; lentes(); c.stroke();
    c.strokeStyle = COR.armacao; c.lineWidth = 3; c.beginPath(); c.moveTo(214, 201.6); c.quadraticCurveTo(216, 199.6, 218, 201.4); c.moveTo(189.4, 201.6); c.lineTo(178, 202.4); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(193, 200.6); c.quadraticCurveTo(194.4, 197.6, 197, 196.4); c.moveTo(221.4, 200); c.quadraticCurveTo(222.2, 198, 224, 196.8); c.stroke();
    c.restore();
    c.restore();
  }

  function corpo(c) {
    traco(c, F.tronco, COR.traco, 6); cheio(c, F.tronco, COR.pele);
    traco(c, F.pescoco, COR.traco, 5); cheio(c, F.pescoco, COR.pele2);
    cheio(c, F.tronco, COR.pele);
    traco(c, F.corpete, COR.traco, 5); cheio(c, F.corpete, COR.vestido);
    c.save(); c.clip(F.corpete); cheio(c, F.corpeteSombra, COR.vestidoSombra);
    folha(c, 184, 262, -0.5, 13); folha(c, 171, 272, 0.4, 10); folha(c, 197, 277, 0.7, 11); folha(c, 212, 266, -0.2, 11); folha(c, 180, 243, -0.4, 7);
    c.restore();
    traco(c, F.faixa, COR.traco, 3); cheio(c, F.faixa, COR.vestidoLuz);
    c.strokeStyle = COR.vestidoSombra; c.lineWidth = 1.5; c.beginPath(); c.moveTo(163, 284); c.quadraticCurveTo(187, 292, 213, 286); c.stroke();
  }
  function corpoRetrato(c) {
    corpo(c);
    membro(c, [[171, 249], [147, 259]], [10, 8.6], COR.pele, COR.peleSombra, COR.traco);
    c.save(); c.translate(171, 249); c.rotate(1.18); tatuagem(c, true); c.restore();
  }

  /* Saia presa ao quadril e puxada pelos joelhos, então acompanha qualquer pose. */
  function saia(c, q, joelhos, inc, est) {
    if (Math.max(joelhos[0][1], joelhos[1][1]) < q[1] + 15) {       // no chão: o tecido fica sobre as coxas
      const [x, y] = joelhos[1]; folha(c, q[0] + (x - q[0]) * 0.35, q[1] + (y - q[1]) * 0.35, 1.1, 10); folha(c, q[0] + (x - q[0]) * 0.8, q[1] + (y - q[1]) * 0.8, 0.5, 9); return;
    }
    const [e, d] = joelhos[0][0] < joelhos[1][0] ? joelhos : [joelhos[1], joelhos[0]], voa = 3 * Math.sin(est.t * 9) - (est.balanco || 0) * 90;
    const caminho = new Path2D(), mx = (e[0] + d[0]) / 2, my = Math.max((e[1] + d[1]) / 2, q[1] + 14);
    caminho.moveTo(q[0] - 19, q[1] - 15);
    caminho.bezierCurveTo(q[0] - 25, q[1] + 4, e[0] - 16, e[1] - 16, e[0] - 19 - Math.abs(voa) * 0.6, e[1] + 9);
    caminho.quadraticCurveTo(e[0] - 4, e[1] + 17 + voa * 0.5, mx, my + 14);
    caminho.quadraticCurveTo(d[0] + 4, d[1] + 17 - voa * 0.5, d[0] + 16, d[1] + 5);
    caminho.bezierCurveTo(d[0] + 13, d[1] - 14, q[0] + 23, q[1] - 2, q[0] + 16, q[1] - 17); caminho.closePath();
    traco(c, caminho, COR.traco, 6); cheio(c, caminho, COR.vestido);
    c.save(); c.clip(caminho);
    c.strokeStyle = COR.vestidoSombra; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(q[0] - 19, q[1] - 6); c.quadraticCurveTo(q[0] - 18, q[1] + 10, e[0] - 14, e[1] + 10); c.moveTo(q[0] + 1, q[1] + 2); c.lineTo(mx, my + 16); c.stroke();
    const em = (u, v) => { const px = e[0] - 10 + (d[0] - e[0] + 20) * u, py = (e[1] * (1 - u) + d[1] * u) + 6; return [(q[0] + (u - 0.5) * 28) * (1 - v) + px * v, (q[1] - 12) * (1 - v) + py * v]; };
    for (const [u, v, a, l] of [[0.22, 0.42, 0.5, 11], [0.72, 0.36, -0.4, 11], [0.06, 0.86, 0.9, 12], [0.44, 0.88, -0.2, 12], [0.86, 0.84, -0.8, 12]]) folha(c, ...em(u, v), a, l);
    c.restore();
  }

  // Fechamento do braço: flor de lótus, rosto de perfil e traços até o cotovelo.
  function tatuagem(c, perto) {
    if (!perto) return;
    c.strokeStyle = c.fillStyle = COR.tinta; c.lineWidth = 1.1; c.lineCap = 'round';
    c.globalAlpha = 0.16; c.beginPath(); c.roundRect(-8, -4, 15.5, 33, 6); c.fill(); c.globalAlpha = 1;
    c.beginPath(); for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) { const x = Math.sin(a) * 8, y = 4 - Math.cos(a) * 8; c.moveTo(0, 5); c.quadraticCurveTo(x * 0.3 - 2.4, (y + 5) / 2, x, y); c.quadraticCurveTo(x * 0.6 + 2.4, (y + 5) / 2, 0, 5); } c.stroke();
    c.beginPath(); c.ellipse(0.6, 13.6, 5, 6, 0.1, 0, 7); c.moveTo(-2.6, 12); c.lineTo(-0.6, 12); c.moveTo(2, 12); c.lineTo(4, 12); c.moveTo(0.8, 12.6); c.lineTo(1.4, 15); c.moveTo(-0.6, 17); c.lineTo(2.6, 17); c.stroke();
    c.beginPath(); c.moveTo(-5.6, 10); c.quadraticCurveTo(-7.4, 17, -4, 21); c.lineTo(-3, 18); c.quadraticCurveTo(-5.4, 14, -5.6, 10); c.fill();
    c.beginPath(); c.arc(1, 23.6, 3.2, 0, 7); c.moveTo(2.6, 23.6); c.arc(1, 23.6, 1.5, 0, 5); for (const x of [-5, -2, 2, 5]) { c.moveTo(x, 26.4); c.lineTo(x * 0.9, 31 + (x % 2 ? 1.6 : 0)); } c.stroke();
  }

  function tiras(c) {
    c.strokeStyle = COR.sandalia; c.lineWidth = 3.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8.6, 1.4); c.quadraticCurveTo(0, 0, 7.4, -2.4); c.moveTo(3, 8); c.quadraticCurveTo(10, 0, 20, 3); c.lineTo(21, 8); c.stroke();
  }

  return Boneco.criar({ COR, cabeca, corpo, corpoRetrato, tiras, saia, tatuagem, fino: true });
})();
