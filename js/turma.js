'use strict';
/* César, Felipe, Caio e Joel. O rosto tem a mesma base; cada um muda cabelo, barba,
   óculos e roupa na sua ficha, no fim do arquivo. */

const { Cesar, Felipe, Caio, Joel } = (() => {
  const { curva, traco, cheio, membro, olhosTontos, olhosDor, bocaExpressiva } = Boneco;
  const TRACO = '#2a1a1c';

  const F = {
    rosto: curva([[184, 192], [189, 174], [200, 167], [225, 168], [235, 181], [235.6, 195], [233.6, 200], [234.8, 213], [232, 226], [225.4, 237], [218, 241], [206, 241], [195, 236], [184, 227], [180.6, 216], [181, 204]]),
    cheioRosto: curva([[184, 192], [189, 174], [200, 167], [225, 168], [235.4, 181], [236, 196], [234.6, 201], [237, 214], [234.6, 228], [226.6, 238.4], [217, 242], [204, 241.6], [192, 236.6], [182.6, 227], [179.6, 215], [181, 204]]),
    lado: curva([[181.6, 206], [185, 217], [192, 227], [203, 235], [212, 238], [222, 236.4], [230, 229], [225.4, 237], [218, 241], [206, 241], [195, 236], [184, 227], [180.6, 216]]),
    sombraTesta: curva([[185, 200], [187, 184], [196, 175], [210, 176], [225, 174], [234.4, 184], [235, 191], [229, 181], [215, 181], [202, 180], [193, 186], [190, 198]]),
    orelha: curva([[167.5, 203], [168.5, 198], [172.5, 195], [177, 198], [180, 205], [181, 212], [178, 216], [173, 212.5], [169, 208.5]]),
    orelhaDentro: curva([[171, 201], [173.5, 199], [176.5, 203], [178, 210], [174.5, 209.5], [174.5, 205]]),
    sobrancelhaE: curva([[191, 191.6], [195, 187.4], [202, 186.4], [209, 189], [213.6, 191.4], [213, 194.6], [206, 192.6], [198, 191.4]]),
    sobrancelhaD: curva([[220.6, 192.4], [225, 188.6], [231, 187], [235, 188.4], [234.6, 192], [229, 192.4], [222, 195]]),
    mansaE: curva([[191, 190.6], [196, 186.4], [203, 185.4], [211, 188], [212.6, 191], [203.6, 189.6], [196, 190.4]]),
    mansaD: curva([[220.4, 190.8], [225, 186.8], [231, 185.6], [235, 188], [229.8, 189.6], [224.8, 191]]),
    olhoE: curva([[194.5, 202], [197, 198.3], [202, 197], [207, 199], [208.5, 203], [205, 206.6], [198.5, 206.6]]),
    olhoD: curva([[221, 202], [223.5, 199.2], [228, 198], [231, 200], [230.5, 205], [226, 206.8], [222, 205.5]]),
    nariz: curva([[220.5, 201], [221.8, 207], [224.6, 212], [224.4, 215.6], [221, 217.8]], false),
    narizSombra: curva([[211, 215.4], [216, 216.8], [222, 215.2], [223.8, 217.2], [219, 220], [212, 219.6]]),
    // barbas e bigodes
    barba: curva([[181, 203], [185.6, 206], [188, 215], [194, 220.6], [201, 222.4], [207, 219.4], [215, 220.6], [223, 219], [228.4, 221], [233.6, 216], [233.4, 226], [226.4, 238], [218, 242.6], [205.6, 242.4], [194, 237.4], [183.4, 228.4], [180, 216]]),
    vaoBoca: curva([[205.4, 225.8], [210, 223.8], [215.4, 224.8], [221, 223.8], [226, 225.6], [222, 230.6], [215.6, 232], [209.6, 230.6]]),
    bigode: curva([[201, 225.6], [204.6, 221.6], [210, 219.4], [215.4, 220.8], [221, 219.2], [226, 221.6], [228.6, 225.2], [224, 224.8], [219.6, 223.4], [215, 224], [209, 223.6], [205, 225.2]]),
    bigodeFino: curva([[203.4, 223], [207.6, 221], [212, 220.2], [215.4, 221.2], [220, 220], [224.4, 220.6], [227.4, 222.2], [221, 223.4], [215.4, 224], [209.6, 223.8]]),
    queixo: curva([[206.6, 236], [210.6, 233.6], [215.4, 234.2], [220.6, 233.2], [224, 235.4], [221, 240.6], [215.6, 243], [209.6, 241]]),
    mosca: curva([[213.6, 232.6], [218, 232.4], [217, 236], [214.6, 236]]),
    // bocas
    labios: curva([[206.6, 226.8], [211.8, 225.2], [215.6, 226.2], [219.6, 225], [224.4, 226.2], [221.8, 230], [215.8, 231.4], [210.2, 230.2]]),
    serio: curva([[206.4, 227.4], [211.4, 227.9], [216.6, 227.9], [224.8, 226.8]], false),
    sorriso: curva([[203.6, 225], [209.6, 228.4], [217.4, 228.8], [227.2, 224]], false),
    // roupa
    pescoco: curva([[182, 224], [184, 238], [191, 247], [202, 250], [208, 244], [209.6, 236], [200, 226]]),
    camiseta: curva([[179, 232], [186, 241], [197, 247], [207, 244], [211, 239.4], [216, 247], [218, 261], [216, 279], [214.4, 299], [196, 302.6], [176, 300.6], [155.6, 293.6], [161, 276], [165.4, 258], [170, 242]], true, 0.12),
    camisetaSombra: curva([[166, 256], [175, 262], [186, 268], [201, 268], [211, 262], [202, 273], [188, 276], [177, 275], [174, 284], [192, 294], [178, 301], [155.6, 293.6], [161, 276]]),
    decote: curva([[183, 235], [191, 244], [201, 246.4], [210, 239], [212.4, 247], [209, 260], [205, 271], [197, 262], [188, 250]], true, 0.08)
  };

  // Manga presa ao ângulo do braço; estampa pinta por cima do tecido, já recortada.
  function criarManga(COR, estampa) {
    return (c, ombro, s, perto) => {
      c.save(); c.translate(ombro[0], ombro[1]); c.rotate(-s); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-12.5, -13.5, 0, -13.5); c.quadraticCurveTo(12.5, -13.5, 13, 0); c.lineTo(14, 18); c.quadraticCurveTo(0, 21, -14, 18.5); c.closePath();
      c.strokeStyle = TRACO; c.lineWidth = 5.6; c.stroke(); c.fillStyle = perto ? COR.camisa : COR.camisaSombra; c.fill(); c.clip();
      if (estampa) estampa(c, perto);
      c.fillStyle = COR.sombraLeve; c.fillRect(-15, -14, 8, 36); c.fillRect(-15, 15, 30, 6);
      c.restore();
    };
  }

  // Tênis com meia, no lugar da sandália.
  function criarTenis(cor, detalhe, sola) {
    return (c, perto) => {
      const t = new Path2D(); t.moveTo(-9, 8); t.quadraticCurveTo(-12, -1, -8, -6); t.lineTo(6, -7); t.quadraticCurveTo(11, -1, 18, 0); t.quadraticCurveTo(28, 1.5, 27, 8.5); t.closePath();
      c.beginPath(); c.roundRect(-7.4, -17, 14.4, 15, 3); c.strokeStyle = TRACO; c.lineWidth = 5.4; c.stroke(); c.fillStyle = perto ? '#fbfaf4' : '#d5d2cc'; c.fill();
      c.strokeStyle = '#c3beb6'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-7, -13); c.lineTo(7, -13); c.stroke();
      c.strokeStyle = TRACO; c.lineWidth = 6; c.stroke(t); c.fillStyle = cor; c.fill(t);
      c.strokeStyle = detalhe; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, 5); c.lineTo(1.6, -3.4); c.moveTo(2.8, 5.4); c.lineTo(7, -2); c.moveTo(20, 6.6); c.quadraticCurveTo(22, 4, 25.4, 5); c.stroke();
      if (!perto) { c.fillStyle = 'rgba(40,24,40,.2)'; c.fill(t); }
      c.beginPath(); c.roundRect(-11.5, 7.2, 40, 6.3, 2.8); c.fillStyle = TRACO; c.fill(); c.fillStyle = sola; c.beginPath(); c.roundRect(-9.6, 8, 36.4, 3.6, 1.6); c.fill();
    };
  }

  /* Óculos: escuros sobem para a testa quando a expressão precisa dos olhos. */
  function oculos(c, o, e) {
    c.save();
    if (e === 'dor' || e === 'tonto' || e === 'susto') { if (o.escuros) { c.translate(214, 184); c.rotate(-0.1); c.translate(-214, -203); } else { c.translate(214, 205); c.rotate(0.12); c.translate(-214, -202); } }
    const lentes = new Path2D(), h = o.alt / 2, y = 202.4;
    lentes.roundRect(190.6, y - h, 23, o.alt, o.canto); lentes.roundRect(218.6, y - h, 17.4, o.alt, o.canto);
    c.fillStyle = o.lente; c.fill(lentes);
    if (o.luz) { c.save(); c.clip(lentes); c.fillStyle = o.luz; c.beginPath(); c.moveTo(194, y - 10); c.lineTo(202, y - 10); c.lineTo(194, y + 10); c.lineTo(186, y + 10); c.moveTo(222, y - 10); c.lineTo(228, y - 10); c.lineTo(220, y + 10); c.lineTo(214, y + 10); c.fill(); c.restore(); }
    c.strokeStyle = TRACO; c.lineWidth = o.grosso + 1.4; c.stroke(lentes); c.strokeStyle = o.armacao; c.lineWidth = o.grosso; c.stroke(lentes);
    c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(213.6, y - 2.4); c.quadraticCurveTo(216, y - 4.4, 218.6, y - 2.4); c.moveTo(190.6, y - 2); c.lineTo(177.6, y - 1); c.stroke();
    c.restore();
  }

  function olhos(c, est, pele) {
    const e = est.rosto;
    if (e === 'tonto') return olhosTontos(c, est, [[201.5, 202, 1], [226, 202.5, 0.85]], TRACO);
    if (e === 'dor') return olhosDor(c, 0, 0, TRACO);
    const r = e === 'susto' ? 0.6 : 1;
    c.fillStyle = '#fbfdfd'; c.fill(F.olhoE); c.fill(F.olhoD);
    if (r < 1) { c.beginPath(); c.ellipse(202, 202, 7.6, 7.2, 0, 0, 7); c.ellipse(226, 202, 5.8, 6.8, 0, 0, 7); c.fill(); }
    c.fillStyle = '#1d1311'; c.beginPath(); c.ellipse(204, 202, 4.1 * r, 4.8 * r, 0, 0, 7); c.ellipse(227.3, 202.2, 3 * r, 4.6 * r, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(205.4, 200, 1.3, 0, 7); c.arc(228.2, 200.2, 1.1, 0, 7); c.fill();
    c.strokeStyle = TRACO; c.lineWidth = 2.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(194, 202.5); c.quadraticCurveTo(200, 194.6, 208.5, 200.2); c.moveTo(221, 200.8); c.quadraticCurveTo(227, 195.8, 231.5, 200.5); c.stroke();
    if (est.piscar) { c.fillStyle = pele; c.fill(F.olhoE); c.fill(F.olhoD); c.beginPath(); c.moveTo(195, 203); c.quadraticCurveTo(201, 206, 208, 203); c.moveTo(221.5, 203); c.quadraticCurveTo(226, 206, 231, 203); c.stroke(); }
  }

  /* v: { COR, rosto?, atras?, cabelo(c), barba?, bigode?, queixo?, sorriso?, oculos?, brinco?, naCabeca?,
          corpo(c, est), estampa?, regata?, pulso?, tenis?, bermuda? } */
  function criar(v) {
    const COR = Object.assign({ traco: TRACO, sombraLeve: 'rgba(40,24,40,.22)', sola: TRACO, sandalia: '#191b24', sandaliaLuz: '#454d63' }, v.COR);
    const manga = v.regata ? undefined : criarManga(COR, v.estampaManga || v.estampa);

    function cabeca(c, est) {
      const e = est.rosto, rosto = v.rosto || F.rosto, b = est.balanco || 0;
      c.save(); c.translate(-198, -236); c.lineCap = 'round';
      if (v.atras) v.atras(c, b);
      traco(c, rosto, TRACO, 6); traco(c, F.orelha, TRACO, 6);
      cheio(c, rosto, COR.pele); cheio(c, F.lado, COR.rostoSombra); cheio(c, F.sombraTesta, COR.rostoSombra);
      c.fillStyle = 'rgba(255,206,160,.42)'; c.beginPath(); c.ellipse(196, 212.6, 6.4, 3.8, 0.3, 0, 7); c.fill();
      if (v.barba) { cheio(c, F.barba, COR.barba); c.strokeStyle = COR.barbaLuz; c.lineWidth = 1.3; c.beginPath(); for (const [x, y] of [[187, 219], [191, 226], [198, 229], [200, 236], [208, 238], [216, 239], [224, 235], [229, 228], [184, 211]]) { c.moveTo(x, y); c.lineTo(x + 1.6, y + 3.4); } c.stroke(); }
      olhos(c, est, COR.pele);
      c.save(); if (e === 'susto' || e === 'tonto') c.translate(0, -3.5);
      cheio(c, v.manso ? F.mansaE : F.sobrancelhaE, COR.cabeloEscuro); cheio(c, v.manso ? F.mansaD : F.sobrancelhaD, COR.cabeloEscuro); c.restore();
      cheio(c, F.narizSombra, COR.rostoSombra); traco(c, F.nariz, '#7a3b2c', 1.7);
      if (v.queixo) cheio(c, F.queixo, COR.barba);
      if (!bocaExpressiva(c, e, 0, 0.6)) {
        if (v.barba) cheio(c, F.vaoBoca, COR.barba);
        cheio(c, F.labios, COR.labios); traco(c, v.sorriso ? F.sorriso : F.serio, '#7c332b', 1.7); if (v.queixo) cheio(c, F.mosca, COR.barba);
      }
      if (v.bigode) cheio(c, F[v.bigode], COR.barba);
      c.save(); c.translate(200, 190); c.transform(1, 0, b * (v.preso ? 0 : 1), 1, 0, 0); c.translate(-200, -190); v.cabelo(c, COR); c.restore();
      cheio(c, F.orelha, COR.pele); cheio(c, F.orelhaDentro, COR.peleSombra);
      if (v.brinco) { c.strokeStyle = TRACO; c.lineWidth = 3.4; c.beginPath(); c.arc(175.4, 218, 3, 0, 7); c.stroke(); c.strokeStyle = v.brinco; c.lineWidth = 1.7; c.stroke(); }
      if (v.oculos) oculos(c, v.oculos, e);
      if (v.naCabeca) v.naCabeca(c);
      c.restore();
    }

    function corpo(c, est = {}) {
      c.lineCap = 'round';
      traco(c, F.pescoco, TRACO, 5); traco(c, F.camiseta, TRACO, 6); cheio(c, F.camiseta, COR.camisa);
      c.save(); c.clip(F.camiseta); if (v.estampa) v.estampa(c, true, true); cheio(c, F.camisetaSombra, COR.sombraLeve); c.restore();
      v.corpo(c, COR, est);
    }
    function corpoRetrato(c) {
      corpo(c);
      if (manga) manga(c, [172, 247], -1.24, true); else membro(c, [[171, 248], [146, 257]], [11.5, 10], COR.pele, COR.peleSombra, TRACO);
    }
    function detalheBermuda(c, L, perto) {
      c.strokeStyle = perto ? COR.bermudaSombra : COR.bermuda2Sombra; c.lineWidth = 1.8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-6, -8); c.quadraticCurveTo(-1, 2, 1, 10); c.stroke();
      if (v.bermuda) v.bermuda(c, L, perto);
    }
    function tiras(c) {
      c.strokeStyle = COR.sandalia; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, 8); c.quadraticCurveTo(9, -0.5, 20, 2.6); c.lineTo(21, 8); c.stroke();
    }
    return Boneco.criar({ COR, cabeca, corpo, corpoRetrato, manga, pulso: v.pulso, tiras, tenis: v.tenis, detalheBermuda });
  }

  const relogio = (pulseira, visor) => c => {
    c.fillStyle = TRACO; c.beginPath(); c.roundRect(-10.5, -6.6, 21, 8.6, 2.5); c.fill(); c.fillStyle = pulseira; c.beginPath(); c.roundRect(-8.6, -5, 17.2, 5.4, 1.6); c.fill();
    c.fillStyle = TRACO; c.beginPath(); c.arc(0, -2.2, 6.4, 0, 7); c.fill(); c.fillStyle = visor; c.beginPath(); c.arc(0, -2.2, 4.4, 0, 7); c.fill();
  };
  const gola = (c, cor) => { const g = curva([[181, 235], [187, 243.6], [197, 249], [207, 246], [211.6, 240]], false); traco(c, g, TRACO, 8); traco(c, g, cor, 4.4); };
  const fios = (c, cor, larg, lista) => { for (const f of lista) traco(c, f, cor, larg); };
  const cabelo = (c, COR, forma, mechas, riscos) => { traco(c, forma, COR.cabeloEscuro, 3.4); cheio(c, forma, COR.cabelo); for (const m of mechas) cheio(c, m, COR.cabeloMeio); fios(c, COR.cabeloBrilho, 1.6, riscos); };
  const PRETO = { cabelo: '#29211f', cabeloEscuro: '#140e0f', cabeloMeio: '#40352f', cabeloBrilho: '#76655a' };

  /* ---------- César: durag preta, óculos na cabeça, barba, corrente e regatão cinza ---------- */
  const DU = {
    touca: curva([[169, 199], [164.6, 184], [167.6, 168], [177, 155], [190, 147.6], [205, 145], [220, 147.4], [232, 155.6], [238.4, 167], [238.6, 179], [230, 172.4], [216, 168], [203, 169.6], [192.6, 175.6], [186.6, 186], [183, 199], [176, 201.6]]),
    ponta1: curva([[168, 191], [161, 199], [152, 207], [144, 217], [149, 222], [159, 217], [168, 207], [175, 199]]),
    ponta2: curva([[170, 193], [167, 206], [161, 219], [157, 231], [163, 234], [170, 222], [175, 208], [177, 199]]),
    dobras: [curva([[171, 182], [181, 165], [197, 156], [214, 155]], false), curva([[168, 190], [172, 176], [180, 166]], false), curva([[222, 153], [231, 160], [235, 170]], false)],
    barra: curva([[181, 197], [185.4, 184], [192, 174], [203, 167.6], [216, 166], [230, 170.6], [237.6, 176.6]], false)
  };
  const Cesar = criar({
    COR: Object.assign({}, PRETO, {
      pele: '#d6976a', peleLuz: '#efb98a', peleSombra: '#a4613f', pele2: '#b87850', pele2Sombra: '#844b34', rostoSombra: '#b87449', labios: '#c4695c', barba: '#33241f', barbaLuz: '#5d463b',
      camisa: '#c3c6c9', camisaSombra: '#92979d', bermuda: '#2d3340', bermudaLuz: '#4a5366', bermudaSombra: '#191d27', bermuda2: '#20252f', bermuda2Sombra: '#12151c'
    }),
    preso: true, regata: true, barba: true, bigode: 'bigode', brinco: '#dfe4e8',
    atras(c, b) {
      c.save(); c.translate(174, 192); c.transform(1, 0, b * 5, 1, 0, 0); c.translate(-174, -192);
      for (const p of [DU.ponta2, DU.ponta1]) { traco(c, p, '#0d0e13', 4.4); cheio(c, p, '#23262f'); } c.fillStyle = '#0d0e13'; c.beginPath(); c.arc(170, 194, 7, 0, 7); c.fill(); c.fillStyle = '#353a47'; c.beginPath(); c.arc(169.6, 193.6, 4.6, 0, 7); c.fill(); c.restore();
    },
    cabelo(c) { traco(c, DU.touca, '#0d0e13', 3.6); cheio(c, DU.touca, '#23262f'); fios(c, '#474d5c', 2, DU.dobras); traco(c, DU.barra, '#10121a', 2.2); },
    naCabeca(c) { // óculos estreitos apoiados na testa
      c.save(); c.translate(212, 160); c.rotate(-0.04);
      const l = new Path2D(); l.roundRect(-20, -6.5, 22, 12.4, 4); l.roundRect(7, -6, 17.4, 12, 4);
      c.fillStyle = '#8f9cc4'; c.fill(l); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(-14, -5); c.lineTo(-8, -5); c.lineTo(-13, 5); c.lineTo(-18, 5); c.moveTo(11, -5); c.lineTo(15, -5); c.lineTo(11, 5); c.lineTo(8, 5); c.fill();
      c.strokeStyle = '#0d1020'; c.lineWidth = 5; c.stroke(l); c.strokeStyle = '#27345c'; c.lineWidth = 2.8; c.stroke(l);
      c.lineWidth = 3.4; c.beginPath(); c.moveTo(2, -2); c.quadraticCurveTo(4.6, -4, 7, -2); c.moveTo(-20, -2); c.quadraticCurveTo(-32, 6, -38, 24); c.stroke(); c.restore();
    },
    estampa(c, perto, tronco) { if (!tronco) return; c.fillStyle = 'rgba(255,255,255,.34)'; for (const [x, y, a, b] of [[190, 262, 9, 14], [206, 284, 7, 13], [174, 282, 8, 9], [210, 254, 4, 8]]) { c.beginPath(); c.ellipse(x, y, a, b, 0.5, 0, 7); c.fill(); } },
    corpo(c, COR) {
      c.strokeStyle = COR.camisaSombra; c.lineWidth = 1.8; c.beginPath(); c.moveTo(159, 288); c.quadraticCurveTo(184, 298, 214, 294); c.stroke();
      cheio(c, F.pescoco, COR.pele2); gola(c, '#a9adb2');
      const k = curva([[184, 238], [189, 254], [199, 265], [206, 258], [210, 243]], false); traco(c, k, '#6d747c', 3); traco(c, k, '#eef2f5', 1.6);
    }
  });

  /* ---------- Felipe: cachos pretos, óculos escuros, barba cheia, camiseta preta e tênis azul ---------- */
  const FE = {
    forma: curva([[172, 200], [167, 194], [164, 184], [164.6, 175], [168, 169], [167.6, 162.6], [173.6, 159.6], [175.6, 153], [183, 152.6], [187.6, 147], [195, 149], [201.6, 144.6], [208, 147.6], [215, 144], [221, 148], [228.6, 147], [232, 153],
      [238.6, 155.6], [238.6, 162.4], [243, 168], [240, 174], [240, 181], [236, 187], [233, 180], [228, 178.6], [225, 183], [220, 178], [214, 179.6], [209, 175.6], [203, 180], [196.6, 177], [191, 184], [189, 193], [186, 204], [183, 210], [180, 204], [177, 198]], true, 0.2),
    m: [curva([[175, 170], [181, 160], [190, 157], [193, 162], [185, 166], [180, 174]]), curva([[199, 153], [208, 152], [215, 156], [212, 161], [203, 160]]), curva([[221, 154], [230, 156], [235, 164], [229, 166], [224, 161]]), curva([[200, 170], [208, 165], [217, 169], [212, 173], [204, 174]])],
    r: [[180, 166, 5], [191, 157, 5.6], [204, 154, 5.4], [217, 153, 5], [229, 161, 5], [172, 181, 4.6], [197, 169, 5.4], [212, 168, 5.2], [225, 172, 4.6]].map(([x, y, q]) => curva([[x - q, y + 1], [x - q * 0.5, y - q * 0.8], [x + q * 0.5, y - q * 0.7], [x + q * 0.7, y + q * 0.2], [x, y + q * 0.4]], false, 0.2)),
    cacho: curva([[222, 176], [226.6, 180], [225.4, 186], [220.6, 185.6], [221, 181.6]], false, 0.2)
  };
  const Felipe = criar({
    COR: Object.assign({}, PRETO, {
      pele: '#efb184', peleLuz: '#ffd2a6', peleSombra: '#c37956', pele2: '#d78e68', pele2Sombra: '#a35a43', rostoSombra: '#d18a62', labios: '#d27264', barba: '#2b201d', barbaLuz: '#57443b',
      camisa: '#2b2d36', camisaSombra: '#1b1c24', bermuda: '#f1ede2', bermudaLuz: '#fffdf6', bermudaSombra: '#c9c1b2', bermuda2: '#cfc8ba', bermuda2Sombra: '#a59c8d'
    }),
    barba: true, bigode: 'bigode',
    oculos: { escuros: true, alt: 16.4, canto: [4, 4, 7.4, 7.4], lente: '#2a2130', luz: 'rgba(166,130,170,.42)', armacao: '#17141a', grosso: 3 },
    cabelo(c, COR) { cabelo(c, COR, FE.forma, FE.m, FE.r); traco(c, FE.cacho, COR.cabeloEscuro, 2.6); },
    estampaManga(c) { c.fillStyle = '#8d929b'; c.fillRect(-15, -15, 30, 11); c.fillStyle = '#15161c'; c.fillRect(-15, -4.4, 30, 1.8); },
    corpo(c) {
      c.strokeStyle = '#4a4d5a'; c.lineWidth = 3; c.beginPath(); c.moveTo(190, 257); c.quadraticCurveTo(203, 260, 213, 254); c.moveTo(183, 280); c.quadraticCurveTo(198, 282, 210, 277); c.stroke();
      cheio(c, F.pescoco, '#d78e68'); gola(c, '#1b1c24');
    },
    tenis: criarTenis('#2f55c8', '#ff6a32', '#f3f1ea')
  });

  /* ---------- Caio: lateral raspada, óculos esverdeados, camisa estampada aberta e colar de contas ---------- */
  const CA = {
    raspado: curva([[171, 199], [166.4, 190], [166, 178], [170, 167], [180, 160], [190, 166], [190, 178], [187.4, 190], [184.6, 203], [181.6, 207], [178, 200]]),
    topo: curva([[178, 178], [173.6, 169], [176, 159], [184, 152], [192, 146.6], [203, 143.6], [214, 145.6], [220, 142.6], [229, 145.6], [236.6, 152], [241, 161], [239.6, 171], [235, 176], [229, 171], [220, 173.6], [210, 170.4], [200, 174], [191, 177], [186, 184]], true, 0.15),
    m: [curva([[184, 165], [193, 154], [206, 151], [200, 157], [192, 166]]), curva([[207, 161], [218, 153], [230, 155], [224, 161], [214, 166]])],
    r: [curva([[182, 168], [190, 156.6], [202, 150.6]], false), curva([[198, 166], [207, 157], [219, 151]], false), curva([[216, 167], [226, 160], [232, 153.6]], false)]
  };
  const Caio = criar({
    COR: Object.assign({}, PRETO, {
      pele: '#dd9d6d', peleLuz: '#f6c191', peleSombra: '#ab6844', pele2: '#c07e56', pele2Sombra: '#8c503a', rostoSombra: '#c07d52', labios: '#c96c5e', barba: '#33251f', barbaLuz: '#5d463b',
      camisa: '#f1ede4', camisaSombra: '#bdb6ad', bermuda: '#ecdcc0', bermudaLuz: '#fbf0db', bermudaSombra: '#c2a988', bermuda2: '#c9b596', bermuda2Sombra: '#9c8468'
    }),
    manso: true, bigode: 'bigodeFino', queixo: true, sorriso: true, brinco: '#dfe4e8',
    oculos: { escuros: true, alt: 12.4, canto: 5.4, lente: '#3d5a3a', luz: 'rgba(196,226,130,.5)', armacao: '#1d211c', grosso: 2.4 },
    cabelo(c, COR) { traco(c, CA.raspado, TRACO, 5); cheio(c, CA.raspado, COR.pele); cheio(c, CA.raspado, 'rgba(41,33,31,.66)'); cabelo(c, COR, CA.topo, CA.m, CA.r); },
    estampa(c, perto, tronco) { // trama preta e branca
      const [x0, y0, x1, y1] = tronco ? [150, 230, 222, 306] : [-16, -16, 17, 24];
      c.strokeStyle = '#2b2a30'; c.lineWidth = 2.1; c.lineJoin = 'miter'; c.beginPath();
      for (let y = y0, l = 0; y < y1; y += 6.2, l++) for (let x = x0 + (l % 2) * 4; x < x1; x += 8) { c.moveTo(x, y); c.lineTo(x + 4, y + 2.6); c.lineTo(x, y + 4.6); }
      c.stroke(); c.lineJoin = 'round';
    },
    corpo(c, COR) {
      traco(c, F.decote, TRACO, 4.6); cheio(c, F.decote, COR.pele); cheio(c, F.pescoco, COR.pele2);
      c.strokeStyle = COR.pele2; c.lineWidth = 1.6; c.beginPath(); c.moveTo(204, 252); c.lineTo(204.6, 262); c.stroke();
      c.strokeStyle = '#2b2a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(205, 271); c.quadraticCurveTo(206, 286, 204, 301); c.stroke();
      for (const p of [[[180, 231], [187, 245], [197, 262], [204, 272]], [[211.6, 238], [213.6, 248], [210, 261], [205.6, 272]]]) { const k = curva(p, false); traco(c, k, TRACO, 6.4); traco(c, k, '#55525a', 3); }
      c.fillStyle = '#3b211b'; for (const [x, y] of [[186, 243], [188.4, 248], [191.4, 252.6], [195, 256.6], [199.4, 258.8], [203.6, 257.4], [206.8, 253.6], [209, 249], [210.2, 244]]) { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); }
      c.fillStyle = '#8a5648'; for (const [x, y] of [[191, 251.8], [199, 258], [206.4, 252.8]]) { c.beginPath(); c.arc(x, y, 0.9, 0, 7); c.fill(); }
    },
    pulso: relogio('#c9cfd6', '#eef6fa'), tenis: criarTenis('#f6f4ee', '#3a3a40', '#d8d3c8')
  });

  /* ---------- Joel: cabelo ondulado, óculos retangulares, cavanhaque e camisa listrada de gola azul ---------- */
  const JO = {
    forma: curva([[173, 201], [167, 196], [162.6, 187], [161, 176], [164.6, 168], [168.6, 162], [169.6, 154], [177.6, 150.6], [183.6, 144.4], [193, 145], [201, 141], [210, 143.6], [219, 140.6], [228, 143], [235, 148], [241.6, 153.6], [243, 162], [246.6, 169.6], [243.4, 178], [239.6, 182.6], [237, 188],
      [233.6, 180.6], [227.6, 175.6], [220, 178.4], [211, 174], [202, 178.4], [194, 176.4], [189.6, 185], [187.4, 195], [184.4, 206], [181, 205], [178, 198.6]], true, 0.18),
    m: [curva([[172, 172], [178, 160], [189, 153], [196, 156], [186, 162], [179, 174]]), curva([[199, 160], [209, 150], [223, 150], [219, 156], [208, 163]]), curva([[227, 154], [236, 158], [240, 168], [233, 170], [229, 162]])],
    r: [curva([[174, 170], [180, 159], [191, 151]], false), curva([[193, 166], [202, 156], [215, 148.6]], false), curva([[212, 169], [222, 163], [230, 150.6]], false), curva([[167, 186], [170, 178], [176, 174]], false)]
  };
  const Joel = criar({
    COR: Object.assign({}, PRETO, {
      pele: '#cf8d5f', peleLuz: '#eab184', peleSombra: '#9c5b3a', pele2: '#b17049', pele2Sombra: '#7f4631', rostoSombra: '#b16f45', labios: '#bd6455', barba: '#30221d', barbaLuz: '#5d463b',
      camisa: '#f3e2b4', camisaSombra: '#c9b080', bermuda: '#f7f4ec', bermudaLuz: '#ffffff', bermudaSombra: '#cfc8ba', bermuda2: '#d6d0c4', bermuda2Sombra: '#aaa294', sandalia: '#5b3524', sola: '#3b2219', sandaliaLuz: '#a8764c'
    }),
    rosto: F.cheioRosto, manso: true, bigode: 'bigodeFino', queixo: true, sorriso: true,
    oculos: { alt: 13.4, canto: 4, lente: 'rgba(92,98,122,.3)', luz: 'rgba(255,255,255,.26)', armacao: '#1e1c22', grosso: 2.8 },
    cabelo(c, COR) { cabelo(c, COR, JO.forma, JO.m, JO.r); },
    estampa(c, perto, tronco) {
      c.strokeStyle = 'rgba(150,118,66,.5)'; c.lineWidth = 1.2; c.beginPath();
      if (tronco) for (let x = 156; x < 222; x += 4.4) { c.moveTo(x + 4, 228); c.quadraticCurveTo(x + 1, 266, x - (190 - x) * 0.16, 306); } else for (let x = -13; x < 15; x += 4.2) { c.moveTo(x, -15); c.lineTo(x, 22); }
      c.stroke();
    },
    corpo(c, COR) {
      const v = curva([[190, 242], [200, 247], [208, 241], [206, 250], [203, 259], [197, 251]], true, 0.06);
      traco(c, v, TRACO, 3.4); cheio(c, v, COR.pele); cheio(c, F.pescoco, COR.pele2);
      c.strokeStyle = '#8b8f98'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(203, 259); c.lineTo(203.4, 268); c.stroke();
      c.strokeStyle = COR.camisaSombra; c.lineWidth = 1.7; c.strokeRect(206, 266, 7, 10);
      for (const g of [curva([[180, 229], [188, 239], [198, 248], [190, 255], [181, 247], [176, 237]], true, 0.05), curva([[208.6, 236], [214.6, 243], [213, 254], [205.4, 248]], true, 0.05)]) { traco(c, g, TRACO, 4.4); cheio(c, g, '#c6dcf1'); }
      c.strokeStyle = '#93b2d2'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(182, 238); c.lineTo(190.6, 250); c.stroke();
    },
    bermuda(c, L, perto) { c.strokeStyle = perto ? '#ddd6c8' : '#bdb5a6'; c.lineWidth = 1; c.beginPath(); for (let x = -10; x < 16; x += 4.4) { c.moveTo(x, 4); c.lineTo(x, L - 6); } c.stroke(); }
  });

  return { Cesar, Felipe, Caio, Joel };
})();
