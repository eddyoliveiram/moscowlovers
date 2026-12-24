'use strict';
/* Ranking geral: função da Vercel que guarda um recorde por personagem no Upstash Redis.
   GET  /api/ranking                      -> { "eddy": 1234, "leko": 987 }
   POST /api/ranking {"id","metros"}      -> grava só se for maior e devolve o ranking atualizado
   O endereço e a senha do banco vêm das variáveis criadas pela Vercel ao conectar o Upstash. */

const IDS = ['eddy', 'leko', 'jana', 'gabi', 'cesar', 'felipe', 'caio', 'joel'];   // ao criar um personagem, inclua aqui o mesmo id de js/personagens.js
const MAXIMO = 50000;           // mais de duas horas de corrida sem errar; acima disso é recusado
const CHAVE = 'ariramba:ranking';

async function banco(comandos) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const senha = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !senha) throw new Error('banco não conectado ao projeto');
  const r = await fetch(url.replace(/\/+$/, '') + '/pipeline', {
    method: 'POST', headers: { Authorization: 'Bearer ' + senha, 'Content-Type': 'application/json' }, body: JSON.stringify(comandos)
  });
  if (!r.ok) throw new Error('o banco respondeu ' + r.status);
  const l = await r.json(), falha = l.find(x => x.error);
  if (falha) throw new Error(falha.error);
  return l.map(x => x.result);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const comandos = [['ZRANGE', CHAVE, '0', '-1', 'WITHSCORES']];
  if (req.method === 'POST') {
    let corpo;
    try { corpo = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch (e) { corpo = null; }
    const { id, metros } = corpo || {};
    if (!IDS.includes(id) || !Number.isInteger(metros) || metros < 1 || metros > MAXIMO) return res.status(400).json({ erro: 'recorde inválido' });
    comandos.unshift(['ZADD', CHAVE, 'GT', String(metros), id]);   // GT: nunca diminui, mesmo com dois envios juntos
  } else if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ erro: 'método não aceito' });
  }
  try {
    const l = (await banco(comandos)).pop(), ranking = {};
    for (let i = 0; i < l.length; i += 2) ranking[l[i]] = Number(l[i + 1]);
    res.status(200).json(ranking);
  } catch (e) {
    console.error('ranking:', e.message);
    res.status(503).json({ erro: 'ranking indisponível' });
  }
};
