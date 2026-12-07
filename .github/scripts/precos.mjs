// Preços do Grand Theft Auto VI nas lojas Xbox e PlayStation (6 regiões).
// Node 20+, sem dependências. Grava precos.json ao lado do script (ou em PRECOS_OUT).
// À prova de falhas: cada pedido tem timeout; se algo falhar mantém-se o valor anterior;
// o processo termina sempre com código 0; só reescreve o ficheiro se algo mudou.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

process.exitCode = 0;
process.on('uncaughtException', (e) => { console.error('erro:', e?.message || e); process.exitCode = 0; });
process.on('unhandledRejection', (e) => { console.error('erro:', e?.message || e); process.exitCode = 0; });

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.PRECOS_OUT || path.join(HERE, 'precos.json');
const TIMEOUT = 15000;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const REGIONS = [
  { key: 'PT', lang: 'pt-PT' },
  { key: 'US', lang: 'en-US' },
  { key: 'GB', lang: 'en-GB' },
  { key: 'ES', lang: 'es-ES' },
  { key: 'FR', lang: 'fr-FR' },
  { key: 'DE', lang: 'de-DE' },
];

// Xbox: o produto "pai" 9P3H4968GRSM não tem preço; as edições vendem-se nestes ProductIds
// (obtidos de emerald.xboxservices.com/xboxcomfd/productActions -> EditionSelector).
const XBOX_STANDARD = '9NP019G7NZXT';
const XBOX_ULTIMATE = '9PN8DW2WTFF8';
const XBOX_PARENT = '9P3H4968GRSM';
const PS_CONCEPT = '10000730';

async function get(url, headers = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en', ...headers }, signal: ctrl.signal, redirect: 'follow' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally {
    clearTimeout(t);
  }
}

const round2 = (n) => Math.round(n * 100) / 100;

// ---------- Xbox ----------
async function edicoesXbox() {
  // Tenta descobrir as edições atuais; se falhar usa as conhecidas.
  try {
    const txt = await get(`https://emerald.xboxservices.com/xboxcomfd/productActions/${XBOX_PARENT}?locale=en-US`,
      { 'MS-CV': 'DGU1mcuYo0WMMp+F.1', 'x-ms-api-version': '1.0' });
    const j = JSON.parse(txt);
    for (const pa of j.productActions || [])
      for (const a of pa.productActions || [])
        if (a.actionType === 'EditionSelector' && a.actionArguments?.EditionIdsList) {
          const ids = a.actionArguments.EditionIdsList.split(';').filter((id) => id && id !== XBOX_PARENT);
          if (ids.length) return [...new Set([XBOX_STANDARD, XBOX_ULTIMATE, ...ids])];
        }
  } catch (e) { console.error('xbox edições:', e.message); }
  return [XBOX_STANDARD, XBOX_ULTIMATE];
}

function precoCompraXbox(prod) {
  for (const d of prod.DisplaySkuAvailabilities || [])
    for (const a of d.Availabilities || [])
      if ((a.Actions || []).includes('Purchase')) {
        const p = a.OrderManagementData?.Price;
        if (p && p.ListPrice > 0) return { price: round2(p.ListPrice), msrp: round2(p.MSRP), currency: p.CurrencyCode };
      }
  return null;
}

async function xbox(reg, ids) {
  const url = `https://displaycatalog.mp.microsoft.com/v7.0/products?bigIds=${ids.join(',')}&market=${reg.key}&languages=${reg.lang}&MS-CV=DGU1mcuYo0WMMp+F.1`;
  const j = JSON.parse(await get(url));
  let std = null, ult = null;
  for (const p of j.Products || []) {
    const pr = precoCompraXbox(p);
    if (!pr) continue;
    const title = p.LocalizedProperties?.[0]?.ProductTitle || '';
    const isUlt = p.ProductId === XBOX_ULTIMATE || /ultimate|ultime|ultimativ|definitiv/i.test(title);
    if (p.ProductId === XBOX_STANDARD) std = { ...pr, id: p.ProductId };
    else if (isUlt) { if (!ult) ult = { ...pr, id: p.ProductId }; }
    else if (!std && /^grand theft auto vi$/i.test(title.trim())) std = { ...pr, id: p.ProductId };
  }
  const base = std || ult;
  if (!base) throw new Error('sem preço de compra');
  const out = {
    price: base.price,
    currency: base.currency,
    edition: std ? 'Standard' : 'Ultimate',
    url: `https://www.xbox.com/${reg.lang}/games/store/grand-theft-auto-vi/${base.id.toLowerCase()}`,
  };
  if (base.msrp && base.msrp !== base.price) out.regular = base.msrp;
  if (std && ult) out.ultimate = ult.price;
  return out;
}

// ---------- PlayStation ----------
// A página do conceito traz JSON embutido com o preço de cada edição (skuId + basePriceValue/discountedValue).
function precosPsDoHtml(html) {
  const res = {};
  const re = /"skuId","value":"([^"]+)"\}[\s\S]{0,1500}?"basePriceValue":(\d+),"discountedValue":(\d+),"currencyCode":"([A-Z]{3})"/g;
  let m;
  while ((m = re.exec(html))) {
    const [, sku, base, disc, cur] = m;
    const ed = /STANDARD/i.test(sku) ? 'Standard' : /ULTIMATE/i.test(sku) ? 'Ultimate' : null;
    if (!ed || res[ed]) continue;
    res[ed] = { price: Number(disc) / 100, base: Number(base) / 100, currency: cur };
  }
  return res;
}

// Recurso: API GraphQL (só devolve o produto por omissão do conceito, normalmente a Ultimate).
async function psGraphql(reg) {
  const q = new URLSearchParams({
    operationName: 'metGetPricingDataByConceptId',
    variables: JSON.stringify({ conceptId: PS_CONCEPT }),
    extensions: JSON.stringify({ persistedQuery: { version: 1, sha256Hash: 'abcb311ea830e679fe2b697a27f755764535d825b24510ab1239a4ca3092bd09' } }),
  });
  const j = JSON.parse(await get(`https://web.np.playstation.com/api/graphql/v1/op?${q}`,
    { 'x-psn-store-locale-override': reg.lang, 'content-type': 'application/json' }));
  const prod = j?.data?.conceptRetrieve?.defaultProduct;
  const s = JSON.stringify(prod || {});
  const m = s.match(/"basePriceValue":(\d+)[\s\S]*?"currencyCode":"([A-Z]{3})"[\s\S]*?"discountedValue":(\d+)/)
    || s.match(/"basePriceValue":(\d+)[\s\S]*?"discountedValue":(\d+)[\s\S]*?"currencyCode":"([A-Z]{3})"/);
  if (!prod || !m) throw new Error('graphql sem preço');
  let base, disc, cur;
  if (/^[A-Z]{3}$/.test(m[2])) [base, cur, disc] = [m[1], m[2], m[3]]; else [base, disc, cur] = [m[1], m[2], m[3]];
  const ed = /STANDARD/i.test(prod.id) ? 'Standard' : /ULTIMATE/i.test(prod.id) ? 'Ultimate' : 'Standard';
  return { [ed]: { price: Number(disc) / 100, base: Number(base) / 100, currency: cur } };
}

async function playstation(reg, anterior) {
  const loc = reg.lang.toLowerCase();
  const url = `https://store.playstation.com/${loc}/concept/${PS_CONCEPT}`;
  let eds = {};
  try { eds = precosPsDoHtml(await get(url, { 'Accept-Language': reg.lang })); }
  catch (e) { console.error(`ps ${reg.key} html:`, e.message); }
  if (!eds.Standard && !eds.Ultimate) eds = await psGraphql(reg);
  // GraphQL só deu a Ultimate: não troca a Standard já conhecida, só atualiza o campo ultimate.
  if (!eds.Standard && eds.Ultimate && anterior?.edition === 'Standard') {
    return { ...semTempo(anterior), ultimate: round2(eds.Ultimate.price) };
  }
  const main = eds.Standard || eds.Ultimate;
  if (!main) throw new Error('sem preço');
  const out = { price: round2(main.price), currency: main.currency, edition: eds.Standard ? 'Standard' : 'Ultimate', url };
  if (main.base && main.base !== main.price) out.regular = round2(main.base);
  if (eds.Standard && eds.Ultimate) out.ultimate = round2(eds.Ultimate.price);
  return out;
}

// ---------- principal ----------
const semTempo = (e) => { if (!e) return e; const { checked, ...r } = e; return r; };

async function main() {
  let prev = {};
  try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch { /* primeira execução */ }
  const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const next = { updated: prev.updated || null, xbox: { ...(prev.xbox || {}) }, playstation: { ...(prev.playstation || {}) } };

  let ids = [XBOX_STANDARD, XBOX_ULTIMATE];
  try { ids = await edicoesXbox(); } catch { /* usa as conhecidas */ }

  const tarefas = [];
  for (const reg of REGIONS) {
    tarefas.push(['xbox', reg, () => xbox(reg, ids)]);
    tarefas.push(['playstation', reg, () => playstation(reg, prev.playstation?.[reg.key])]);
  }
  const fresh = { xbox: {}, playstation: {} };
  await Promise.all(tarefas.map(async ([loja, reg, fn]) => {
    try {
      const v = await fn();
      if (v && typeof v.price === 'number' && v.price > 0 && v.currency) fresh[loja][reg.key] = v;
      else throw new Error('valor inválido');
    } catch (e) {
      console.error(`${loja} ${reg.key}: falhou (${e?.message || e}) — mantém valor anterior`);
    }
  }));

  let mudou = false, algumOk = false;
  for (const loja of ['xbox', 'playstation']) {
    for (const [k, v] of Object.entries(fresh[loja])) {
      algumOk = true;
      if (JSON.stringify(semTempo(prev[loja]?.[k])) !== JSON.stringify(v)) mudou = true;
    }
  }
  if (!prev.xbox || !prev.playstation) mudou = mudou || algumOk;

  // O site mostra "atualizado há X": grava sempre que houve pelo menos uma leitura bem-sucedida (um commit a cada 6 h).
  if (!algumOk) { console.log('Nenhuma leitura bem-sucedida — ficheiro não alterado.'); return; }
  if (!mudou) console.log('Preços iguais — só a hora da verificação muda.');
  // grava, marcando "checked" nas entradas lidas agora.
  for (const loja of ['xbox', 'playstation'])
    for (const [k, v] of Object.entries(fresh[loja])) next[loja][k] = { ...v, checked: now };
  next.updated = now;
  const ordenar = (o) => Object.fromEntries(REGIONS.filter((r) => o[r.key]).map((r) => [r.key, o[r.key]]));
  next.xbox = ordenar(next.xbox);
  next.playstation = ordenar(next.playstation);
  await writeFile(OUT, JSON.stringify(next, null, 2) + '\n', 'utf8');
  console.log(`precos.json atualizado (${now}).`);
}

try { await main(); } catch (e) { console.error('erro geral:', e?.message || e); }
process.exitCode = 0;
