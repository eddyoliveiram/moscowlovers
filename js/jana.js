'use strict';
/* Jana: cabelo preto comprido e liso, blusa creme de gola alta e ombros de fora,
   short jeans, tatuagens nos braços e batom rosado. */

const Jana = (() => {
  const { curva, traco, cheio, membro, olhosCilios, bocaExpressiva } = Boneco;

  const COR = {
    traco: '#2a1a1c',
    pele: '#e8a877', peleLuz: '#fbc79a', peleSombra: '#bd704f',
    pele2: '#cc8560', pele2Sombra: '#98533f',
    blusa: '#f8efdc', blusaLuz: '#fffaf0', blusaSombra: '#d9c6a8', blusaFundo: '#b89f82',
    bermuda: '#4f7fb0', bermudaLuz: '#83acd2', bermudaSombra: '#315b8a', bermuda2: '#3c6796', bermuda2Sombra: '#27486f',
    cabelo: '#2a2126', cabeloEscuro: '#150f14', cabeloMeio: '#40343c', cabeloBrilho: '#77666f',
    tinta: 'rgba(58,44,56,.82)', sola: '#5b3524', sandalia: '#a8653a', sandaliaLuz: '#d9a06a'
  };

  const F = {
    rosto: curva([[184, 192], [189, 174], [200, 167], [225, 168], [235, 181], [235.6, 196], [233.8, 201], [234.6, 212], [231.4, 225], [224, 235.4],
      [217, 239.6], [209, 239.4], [198, 234], [188, 225.6], [183, 215], [181.5, 204]]),
    lado: curva([[183, 206], [187, 216], [193, 226], [202, 233], [211, 237], [220, 235.6], [228, 229], [224, 235.4], [217, 239.6], [209, 239.4], [198, 234], [188, 225.6], [183, 215]]),
    sombraTesta: curva([[184, 200], [187, 184], [198, 172], [214, 165], [228, 172], [236, 186], [235, 196], [230, 181], [216, 171.5], [203, 178], [192, 190], [188, 206]]),
    // cabelo solto nas costas, mecha do outro lado e as duas cortinas da frente
    costas: curva([[214, 144.5], [198, 142.5], [181, 148], [168, 161], [161.5, 180], [160, 204], [157, 230], [152, 254], [147, 276], [150, 289], [158, 287], [163, 293], [171, 288],
      [179, 291], [187, 279], [191, 258], [192, 236], [200, 200], [236, 170], [239, 158], [228, 147]]),
    alem: curva([[228, 150], [239, 159], [244.5, 176], [244.6, 198], [242.4, 216], [241, 232], [235.4, 242], [228, 238], [226, 220], [228, 190]]),
    cortinaE: curva([[214, 146], [199, 144.5], [183, 150], [171, 163], [165.5, 182], [165, 208], [162.5, 234], [160, 254], [166, 263], [174, 258], [180, 244], [183.5, 226], [183.6, 208], [187, 193], [196, 178], [207, 168], [215, 161]]),
    cortinaD: curva([[213, 146], [227, 148], [238.5, 158], [243.5, 174], [244, 192], [241.5, 210], [238.4, 204], [237, 190], [231, 176], [222, 167], [214, 161]]),
    mecha1: curva([[206, 150], [191, 154], [178, 168], [172, 188], [171, 214], [176, 190], [184, 172], [196, 160]]),
    mecha2: curva([[168, 226], [166, 246], [170, 256], [174, 240], [174, 222]]),
    mecha3: curva([[219, 151], [230, 156], [238, 170], [240, 186], [234, 172], [226, 162]]),
    fio1: curva([[203, 152], [187, 160], [177, 178], [174.5, 202]], false), fio2: curva([[210, 155], [196, 166], [186, 182], [180, 204]], false),
    fio3: curva([[219, 153], [231, 162], [238, 178]], false), fio4: curva([[155, 262], [158, 238], [161, 214]], false),
    sobrancelhaE: curva([[190.5, 193], [195, 188.4], [202, 186.6], [210, 189.6], [212, 192], [203, 190.6], [196, 191.4]]),
    sobrancelhaD: curva([[219.6, 191.8], [224, 188.2], [230, 186.8], [234, 189.4], [229, 190.2], [224, 191.4]]),
    nariz: curva([[219.6, 204], [221.6, 209], [223.4, 213], [222, 215.6], [218.8, 216]], false),
    labios: curva([[206.4, 226.6], [211.6, 225], [215.4, 226], [219.4, 224.8], [224.6, 225.4], [222, 229.6], [216, 231.4], [210, 230]]),
    boca: curva([[204.6, 225.6], [210, 227.6], [217, 227.8], [226, 224.6]], false),
    pescoco: curva([[185, 224], [186, 238], [192, 246], [202, 248], [207, 243], [208, 234], [200, 226]]),
    tronco: curva([[181, 235], [190, 246], [205, 248], [211, 243], [214.6, 252], [215, 264], [211, 280], [209, 296], [190, 297], [164, 290], [167, 272], [168, 256], [173, 242]], true, 0.12),
    blusa: curva([[184, 236], [190, 245], [204, 247], [209.6, 240], [214, 251], [217, 264], [215.6, 280], [213.4, 298], [197, 301], [178, 299.6], [157.6, 292.6], [163, 276], [169.6, 259], [177.6, 246]], true, 0.12),
    blusaSombra: curva([[177, 252], [183, 262], [181, 280], [184, 300], [157.6, 292.6], [163, 276], [169.6, 259]]),
    gola: curva([[184, 230], [189, 238.4], [198, 242.6], [205.4, 240.6], [209.6, 234.6], [211, 241], [206, 248], [196, 249.6], [187, 245], [182, 237]])
  };

  function cabeca(c, est) {
    const e = est.rosto, b = est.balanco || 0;
    c.save(); c.translate(-198, -236);
    // o cabelo comprido balança mais nas pontas
    const solto = (k, f) => { c.save(); c.translate(200, 165); c.transform(1, 0, b * k, 1, 0, 0); c.translate(-200, -165); f(); c.restore(); };
    solto(3.2, () => { traco(c, F.alem, COR.cabeloEscuro, 4); cheio(c, F.alem, COR.cabeloEscuro); traco(c, F.costas, COR.cabeloEscuro, 4.4); cheio(c, F.costas, COR.cabelo); traco(c, F.fio4, COR.cabeloMeio, 2.4); });
    traco(c, F.rosto, COR.traco, 5.4); cheio(c, F.rosto, COR.pele); cheio(c, F.lado, '#cf8259'); cheio(c, F.sombraTesta, '#cb8059');
    c.fillStyle = 'rgba(232,112,96,.34)'; c.beginPath(); c.ellipse(195.5, 215, 6.6, 4.2, 0.2, 0, 7); c.ellipse(230, 214, 3.4, 3.8, 0, 0, 7); c.fill();

    olhosCilios(c, est, { traco: COR.traco, pele: COR.pele, iris: '#5a3420', abre: 0.9 });
    c.save(); if (e === 'susto' || e === 'tonto') c.translate(0, -3.5);
    cheio(c, F.sobrancelhaE, COR.cabeloEscuro); cheio(c, F.sobrancelhaD, COR.cabeloEscuro); c.restore();
    c.lineCap = 'round'; traco(c, F.nariz, '#8a4632', 1.7);
    if (!bocaExpressiva(c, e, 0, 0)) { cheio(c, F.labios, '#b25f68'); traco(c, F.boca, '#74303a', 1.7); }

    solto(1.6, () => {
      traco(c, F.cortinaD, COR.cabeloEscuro, 3); cheio(c, F.cortinaD, COR.cabelo); cheio(c, F.mecha3, COR.cabeloMeio);
      traco(c, F.cortinaE, COR.cabeloEscuro, 3); cheio(c, F.cortinaE, COR.cabelo); cheio(c, F.mecha1, COR.cabeloMeio); cheio(c, F.mecha2, COR.cabeloMeio);
      traco(c, F.fio1, COR.cabeloBrilho, 1.8); traco(c, F.fio2, '#594a53', 1.5); traco(c, F.fio3, COR.cabeloBrilho, 1.5);
    });
    c.restore();
  }

  function corpo(c, est = {}) {
    traco(c, F.tronco, COR.traco, 6); cheio(c, F.tronco, COR.pele);
    traco(c, F.pescoco, COR.traco, 5); cheio(c, F.pescoco, COR.pele2);
    c.save(); c.translate(195, 240); c.transform(1, 0, -(est.balanco || 0) * 1.2, 1, 0, 0); c.translate(-195, -240);
    traco(c, F.blusa, COR.traco, 5.6); cheio(c, F.blusa, COR.blusa);
    c.save(); c.clip(F.blusa); cheio(c, F.blusaSombra, COR.blusaSombra);
    // franzido que desce da gola
    c.lineCap = 'round'; c.strokeStyle = COR.blusaSombra; c.lineWidth = 2.4; c.beginPath();
    for (const [x, y] of [[188, 183], [193, 194], [198, 204], [203, 211]]) { c.moveTo(x, 247); c.quadraticCurveTo((x + y) / 2 - 1, 270, y, 300); } c.stroke();
    c.strokeStyle = COR.blusaLuz; c.lineWidth = 3; c.beginPath(); c.moveTo(196, 249); c.quadraticCurveTo(200, 272, 200, 298); c.moveTo(206, 248); c.quadraticCurveTo(212, 264, 211, 284); c.stroke();
    c.strokeStyle = COR.blusaFundo; c.lineWidth = 2; c.beginPath(); c.moveTo(158, 288); c.quadraticCurveTo(182, 297, 215, 293); c.stroke();
    c.restore(); c.restore();
    traco(c, F.gola, COR.traco, 4); cheio(c, F.gola, COR.blusaLuz);
    c.strokeStyle = COR.blusaSombra; c.lineWidth = 1.4; c.beginPath(); c.moveTo(185, 240); c.quadraticCurveTo(196, 248, 208.6, 241); c.stroke();
  }
  function corpoRetrato(c) {
    corpo(c);
    membro(c, [[171, 249], [147, 259]], [10, 8.6], COR.pele, COR.peleSombra, COR.traco);
    c.save(); c.translate(171, 249); c.rotate(1.18); tatuagem(c, true); c.restore();
  }

  // Rosa no ombro e borboleta no braço; eixo y ao longo do braço.
  function tatuagem(c, perto) {
    c.strokeStyle = c.fillStyle = COR.tinta; c.lineWidth = 1.1; c.lineCap = 'round';
    if (!perto) c.globalAlpha = 0.7;
    c.beginPath(); c.arc(1, 2, 4.6, 0, 7); c.moveTo(3.4, 2); c.arc(1, 2, 2.4, 0, 5); c.moveTo(-3.6, 4); c.quadraticCurveTo(1, 9, 5.6, 3); c.stroke();
    c.beginPath(); c.ellipse(-5.6, 5, 3, 1.4, 0.9, 0, 7); c.ellipse(6.4, 7, 2.8, 1.3, 2, 0, 7); c.fill();
    c.save(); c.translate(0.6, 18.5);
    for (const l of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * 3, -7, l * 8.4, -6.6, l * 6.8, -1); c.quadraticCurveTo(l * 5, 1.4, 0, 0.6); c.bezierCurveTo(l * 5.6, 1.4, l * 6, 7, l * 2.6, 6.4); c.quadraticCurveTo(l * 0.8, 5, 0, 1); c.globalAlpha *= 0.55; c.fill(); c.globalAlpha /= 0.55; c.stroke(); }
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -3); c.lineTo(0, 5); c.stroke(); c.restore();
    c.globalAlpha = 1;
  }

  // Pulseiras douradas.
  function pulso(c) {
    c.strokeStyle = COR.traco; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7.4, -3); c.lineTo(8, -3); c.stroke();
    c.strokeStyle = '#f2c04c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-7, -3); c.lineTo(7.6, -3); c.stroke();
  }
  function tiras(c) {
    c.strokeStyle = COR.sandalia; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 1); c.quadraticCurveTo(0, -1, 7, -2.6);
    c.moveTo(12, 8); c.quadraticCurveTo(14, 3, 13, 0.6); c.moveTo(18, 8); c.quadraticCurveTo(20, 4, 19, 2); c.stroke();
  }
  // Short jeans: costura lateral, bolso e barra desfiada.
  function detalheBermuda(c, L, perto) {
    c.lineCap = 'round'; c.strokeStyle = perto ? '#e9d9a4' : '#a9a58a'; c.lineWidth = 1.2; c.setLineDash([2.6, 2.4]);
    c.beginPath(); c.moveTo(-8, -8); c.quadraticCurveTo(-3, 3, 7, 3.6); c.stroke(); c.setLineDash([]);
    c.strokeStyle = perto ? '#dbe8f2' : '#9db4ca'; c.lineWidth = 1.5; c.beginPath(); for (let x = -15; x < 16; x += 3.4) { c.moveTo(x, L - 3); c.lineTo(x + (x % 2 ? 1 : -0.6), L + 1.4); } c.stroke();
  }

  return Boneco.criar({ COR, cabeca, corpo, corpoRetrato, pulso, tiras, detalheBermuda, tatuagem, fino: true });
})();
