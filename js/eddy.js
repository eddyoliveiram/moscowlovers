'use strict';
/* Eddy: regata azul-marinho, bermuda cargo verde, relógio e sandálias pretas.
   Contornos traçados sobre a imagem de referência (coordenadas dela). */

const Eddy = (() => {
  const { curva, traco, cheio, membro, olhosTontos, olhosDor, bocaExpressiva } = Boneco;

  const COR = {
    traco: '#2a1a1c',
    pele: '#f4b483', peleLuz: '#ffd3a2', peleSombra: '#c9775a',
    pele2: '#dc8c69', pele2Sombra: '#a9543f',
    camisa: '#27395c', camisaSombra: '#16213c', camisaLuz: '#43587f',
    bermuda: '#7b8449', bermudaLuz: '#a0a65e', bermudaSombra: '#4b5130',
    bermuda2: '#585f36', bermuda2Sombra: '#3d4227',
    cabelo: '#2f2620', cabeloEscuro: '#1b1412', cabeloLuz: '#5d4c3e', cabeloBrilho: '#8a725c',
    sola: '#2a1a1c', sandalia: '#191b24', sandaliaLuz: '#454d63'
  };

  const F = {
    rosto: curva([[184, 192], [189, 174], [200, 168], [225, 169], [235, 182], [235.5, 195], [233.5, 200], [234.5, 214],
      [231.5, 226], [225, 237], [218, 241], [206, 241], [195, 236], [184, 227], [180.5, 216], [181, 204]]),
    barba: curva([[181, 207], [186, 209], [189, 217], [196, 222], [202, 230], [207, 235], [219, 236], [226, 231], [232, 221],
      [231, 227], [225, 237], [218, 241], [206, 241], [195, 236], [184, 227], [180.5, 216]]),
    sombraTesta: curva([[186, 194], [190, 176], [201, 171], [213, 173], [227, 173], [234, 182], [234, 187], [229, 178], [214, 177], [202, 176],
      [195, 180], [193, 188], [188, 194], [187, 206], [184, 206]]),
    orelha: curva([[167.5, 203], [168.5, 198], [172.5, 195], [177, 198], [180, 205], [181, 212], [178, 216], [173, 212.5], [169, 208.5]]),
    orelhaDentro: curva([[171, 201], [173.5, 199], [176.5, 203], [178, 210], [174.5, 209.5], [174.5, 205]]),
    cabelo: curva([[166, 199], [161.5, 190], [159.5, 180], [160.5, 174], [165, 169], [170, 166.5], [166.5, 161], [167, 157.5], [170, 154],
      [171, 159.5], [173, 161], [175.5, 155], [181, 150], [188, 145], [198, 143.5], [206, 145], [211, 148], [219.5, 148.5], [217, 141.5],
      [226, 141.5], [231.5, 148], [236, 149], [240.5, 156], [240.5, 165], [243, 162], [245, 168], [243.5, 175], [239.5, 178], [239, 184],
      [236, 191], [233.5, 188], [232.5, 181], [229, 175], [222, 173.5], [214, 173.5], [207, 171], [200, 172.5], [192, 176], [190.5, 185],
      [186.5, 190], [185, 199], [184.5, 207.5], [181, 207], [179, 200], [175.5, 196], [170.5, 194.5]], true, 0.12),
    mecha1: curva([[182, 158], [190, 150], [201, 148], [212, 152], [204, 154], [194, 156], [187, 163]]),
    mecha2: curva([[196, 163], [207, 157], [218, 158], [223, 152], [221, 146], [228, 150], [230, 158], [225, 165], [214, 165], [205, 165]]),
    mecha3: curva([[233, 153], [237.5, 158], [237, 168], [233, 174], [234.5, 163]]),
    mecha4: curva([[164, 177], [171, 171], [180, 172], [187, 178], [181, 180], [172, 178], [166, 184]]),
    fio1: curva([[184, 157], [193, 151], [203, 151.5]], false),
    fio2: curva([[205, 161], [215, 160], [224, 155], [225, 148]], false),
    fio3: curva([[200, 166], [212, 168], [224, 167], [230, 160]], false),
    fio4: curva([[166, 180], [173, 175], [181, 176]], false),
    fio5: curva([[176, 164], [181, 157], [189, 153]], false),
    sobrancelhaE: curva([[191.5, 192], [195, 188], [201, 187.5], [208, 190.5], [212, 192.5], [215.5, 191], [215.5, 196], [212.5, 198], [206, 195.5], [199, 193]]),
    sobrancelhaD: curva([[220.5, 194], [226, 190], [231.5, 188], [235, 189], [235, 194], [229, 195], [224.5, 198.5], [221, 199]]),
    olhoE: curva([[194.5, 202], [197, 198.5], [202, 197.5], [207, 199.5], [208.5, 203], [205, 206.5], [198.5, 206.5]]),
    olhoD: curva([[221, 202], [223.5, 199.5], [228, 198.5], [231, 200.5], [230.5, 205], [226, 206.8], [222, 205.5]]),
    nariz: curva([[220.5, 200], [221.5, 206], [224, 211], [224, 215], [221.5, 217.5]], false),
    narizSombra: curva([[211, 215], [216, 216.5], [222, 215], [223.5, 217], [219, 220], [212, 219.5]]),
    bigode: curva([[200, 226], [203, 221.5], [208.5, 218.5], [215, 219.8], [221.5, 218.8], [226.5, 221.8], [228.5, 226], [225, 227], [220, 225], [214.5, 224.8], [208, 225.8], [203, 227.2]]),
    cavanhaque: curva([[211.5, 231.5], [215.5, 230.8], [219.5, 231.5], [218, 235], [213.5, 235]]),
    camisa: curva([[181, 231], [184, 240], [191, 247], [203, 249], [209, 244], [211.5, 240.5], [215.5, 247], [216.5, 258], [213, 275], [209, 294],
      [198, 295.5], [180, 294], [159.5, 288], [163, 272], [166.5, 256], [172, 240]], true, 0.12),
    camisaSombra: curva([[166, 256], [174, 258], [186, 266], [200, 267], [209, 262], [201, 270], [186, 272], [176, 271], [172, 279], [190, 288], [178, 293], [159, 288]]),
    camisaLuz1: curva([[188, 252], [200, 253], [212, 249], [213, 256], [201, 257]]),
    camisaLuz2: curva([[174, 274], [190, 271], [209, 274], [202, 278], [186, 278]]),
    pescoco: curva([[182, 224], [185, 237], [192, 245], [202, 247.5], [207.5, 243], [209, 236], [200, 226]])
  };

  function cabeca(c, est) {
    c.save();
    c.translate(-198, -236);
    traco(c, F.rosto, COR.traco, 6);
    traco(c, F.orelha, COR.traco, 6);
    cheio(c, F.rosto, COR.pele);
    cheio(c, F.sombraTesta, '#dd9266');
    cheio(c, F.barba, 'rgba(98,80,70,.5)');
    // maçã do rosto
    c.fillStyle = 'rgba(255,214,166,.55)';
    c.beginPath(); c.ellipse(196, 213, 6.5, 4, 0.3, 0, 7); c.fill();

    // cabelo com leve balanço
    c.save();
    c.translate(200, 190); c.transform(1, 0, est.balanco || 0, 1, 0, 0); c.translate(-200, -190);
    traco(c, F.cabelo, COR.cabeloEscuro, 3.4);
    cheio(c, F.cabelo, COR.cabelo);
    cheio(c, F.mecha1, '#46392f'); cheio(c, F.mecha2, '#46392f'); cheio(c, F.mecha3, '#46392f'); cheio(c, F.mecha4, '#46392f');
    traco(c, F.fio1, COR.cabeloBrilho, 1.7); traco(c, F.fio2, COR.cabeloBrilho, 1.7);
    traco(c, F.fio3, COR.cabeloLuz, 1.5); traco(c, F.fio4, COR.cabeloBrilho, 1.5); traco(c, F.fio5, COR.cabeloLuz, 1.5);
    c.restore();

    cheio(c, F.orelha, COR.pele); cheio(c, F.orelhaDentro, COR.peleSombra);

    // olhos
    const e = est.rosto;
    if (e === 'tonto') olhosTontos(c, est, [[201.5, 202, 1], [226, 202.5, 0.85]], COR.traco);
    else if (e === 'dor') olhosDor(c, 0, 0, COR.traco);
    else {
      const susto = e === 'susto';
      cheio(c, F.olhoE, '#fbfdfd'); cheio(c, F.olhoD, '#fbfdfd');
      if (susto) {
        c.fillStyle = '#fbfdfd'; c.beginPath(); c.ellipse(202, 202, 7.6, 7.2, 0, 0, 7); c.ellipse(226, 202, 5.8, 6.8, 0, 0, 7); c.fill();
      }
      const r = susto ? 0.6 : 1;
      c.fillStyle = '#1d1311';
      c.beginPath(); c.ellipse(204, 202, 4.1 * r, 4.7 * r, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(227.3, 202.2, 3 * r, 4.5 * r, 0, 0, 7); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(205.4, 200, 1.2, 0, 7); c.arc(228.2, 200.2, 1, 0, 7); c.fill();
      c.strokeStyle = COR.traco; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(194, 202.5); c.quadraticCurveTo(200, 195.5, 208.5, 200);
      c.moveTo(221, 200.5); c.quadraticCurveTo(227, 196.5, 231.5, 200.5); c.stroke();
      if (est.piscar) {
        cheio(c, F.olhoE, COR.pele); cheio(c, F.olhoD, COR.pele);
        c.beginPath(); c.moveTo(195, 203); c.quadraticCurveTo(201, 206, 208, 203);
        c.moveTo(221.5, 203); c.quadraticCurveTo(226, 206, 231, 203); c.stroke();
      }
    }
    c.save();
    if (e === 'susto' || e === 'tonto') c.translate(0, -3.5);
    cheio(c, F.sobrancelhaE, COR.cabeloEscuro); cheio(c, F.sobrancelhaD, COR.cabeloEscuro);
    c.restore();

    cheio(c, F.narizSombra, '#cf7f5b');
    c.lineCap = 'round'; traco(c, F.nariz, '#7a3b2c', 1.7);
    // boca
    if (!bocaExpressiva(c, e, 0, 0)) {
      c.strokeStyle = '#a34d38'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(209, 227.8); c.quadraticCurveTo(215, 229, 221.5, 227.6); c.stroke();
      cheio(c, F.cavanhaque, '#4d3a30');
    }
    cheio(c, F.bigode, '#2b201b');
    c.strokeStyle = '#594638'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(205, 223); c.quadraticCurveTo(209, 220.5, 214, 222); c.moveTo(218, 221.6); c.quadraticCurveTo(222, 220.8, 225, 223.6); c.stroke();
    c.restore();
  }

  function corpo(c) {
    traco(c, F.camisa, COR.traco, 6); cheio(c, F.camisa, COR.camisa);
    cheio(c, F.camisaSombra, COR.camisaSombra); cheio(c, F.camisaLuz1, COR.camisaLuz); cheio(c, F.camisaLuz2, '#354970');
    traco(c, F.pescoco, COR.traco, 5); cheio(c, F.pescoco, COR.pele2);
  }
  function corpoRetrato(c) {
    traco(c, F.camisa, COR.traco, 6); cheio(c, F.camisa, COR.camisa); cheio(c, F.camisaLuz1, COR.camisaLuz);
    membro(c, [[172, 247], [146, 256]], [12, 10], COR.pele, COR.peleSombra, COR.traco);
    traco(c, F.pescoco, COR.traco, 5); cheio(c, F.pescoco, COR.pele2);
  }

  // Relógio, no espaço do pulso.
  function pulso(c) {
    c.fillStyle = COR.traco; c.beginPath(); c.roundRect(-10.5, -7, 21, 9.5, 2.5); c.fill();
    c.beginPath(); c.arc(0, -2.2, 7, 0, 7); c.fill();
    c.fillStyle = '#5f9fbe'; c.beginPath(); c.arc(0, -2.2, 4.9, 0, 7); c.fill();
    c.fillStyle = '#c9f0fb'; c.beginPath(); c.moveTo(-3.5, -3); c.lineTo(0.8, -6.4); c.lineTo(0, -2); c.lineTo(-2, 0.4); c.fill();
  }
  function tiras(c) {
    c.fillStyle = COR.sandalia;
    c.beginPath(); c.moveTo(-9.5, -1); c.lineTo(3, -3.5); c.lineTo(12, 9); c.lineTo(5, 9); c.lineTo(0, 2.5); c.lineTo(-9.5, 4); c.fill();
    c.beginPath(); c.moveTo(12, -0.5); c.lineTo(20, 0.5); c.lineTo(20, 9); c.lineTo(11, 9); c.quadraticCurveTo(14.5, 4, 12, -0.5); c.fill();
  }
  function detalheBermuda(c, L, perto) {
    if (!perto) return;
    // bolso cargo
    c.beginPath(); c.roundRect(-7, 7, 15, 17, 2.5); c.fillStyle = '#69713d'; c.fill();
    c.strokeStyle = COR.traco; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.roundRect(-8.5, 5.5, 18, 7, 2); c.fillStyle = '#8b9353'; c.fill(); c.stroke();
    c.fillStyle = COR.traco; c.beginPath(); c.arc(0.5, 10, 1.1, 0, 7); c.fill();
  }

  return Boneco.criar({ COR, cabeca, corpo, corpoRetrato, pulso, tiras, detalheBermuda });
})();
