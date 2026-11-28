// Tira os prints reais do app Dashboard Financeiro (repo matheuslorransilv/dashboard-financeiro)
// com dados de exemplo, para montar as imagens da LP.
// Uso: node design/prints.js <pasta-do-app> <pasta-saida>
const { chromium } = require('playwright');
const path = require('path');
const APP = 'file://' + path.resolve(process.argv[2] || '../dashboard-financeiro', 'index.html');
const OUT = process.argv[3] || '.';

/* ---------------- dados de exemplo ---------------- */
const P1 = 'pf', P2 = 'pp', CID = 'nu', CID2 = 'it', KID = 'k1';
const d = (y, m, dia) => `${y}-${String(m).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
let n = 0; const id = () => 'x' + (n++);
const meses = [[2025, 12], [2026, 1], [2026, 2], [2026, 3], [2026, 4], [2026, 5], [2026, 6], [2026, 7], [2026, 8], [2026, 9], [2026, 10], [2026, 11]];
const projeto = [4200, 4800, 5100, 4600, 5900, 6400, 6100, 7200, 6800, 7900, 8400, 9300];
const E = [], D = [];
const pago = data => ({_: data});
meses.forEach(([y, m], i) => {
  E.push({id: id(), descricao: 'Projeto de identidade visual', contaId: CID, valor: projeto[i], categoria: 'Projeto', subcat: '', data: d(y, m, 5), parcelas: 1, fixa: false, pagos: pago(d(y, m, 5)), valoresMes: {}, excluidos: [], forma: 'pix'});
  E.push({id: id(), descricao: 'Consultoria mensal', contaId: CID, valor: 1500 + (i % 4) * 150, categoria: 'Consultoria', subcat: '', data: d(y, m, 18), parcelas: 1, fixa: false, pagos: pago(d(y, m, 18)), valoresMes: {}, excluidos: [], forma: 'pix'});
  if (i % 3 === 1) E.push({id: id(), descricao: 'Turma do curso', contaId: CID, valor: 1200, categoria: 'Curso', subcat: '', data: d(y, m, 22), parcelas: 1, fixa: false, pagos: pago(d(y, m, 22)), valoresMes: {}, excluidos: [], forma: 'pix'});
  const gastos = [['Aluguel do estúdio', 1450, 'Moradia', 6], ['Mercado', 620 + (i * 37) % 180, 'Alimentação', 9], ['Uber e combustível', 210 + (i * 23) % 90, 'Transporte', 12],
    ['Adobe e Notion', 289, 'Ferramentas/Software', 14], ['Anúncios', 400 + (i * 51) % 300, 'Marketing', 16], ['Lazer', 260 + (i * 41) % 200, 'Lazer', 21]];
  gastos.forEach(([ds, v, c, dia]) => D.push({id: id(), descricao: ds, contaId: CID, valor: v, categoria: c, subcat: '', data: d(y, m, dia), parcelas: 1, fixa: false, pagos: pago(d(y, m, dia)), valoresMes: {}, excluidos: [], forma: 'pix'}));
});
// parcelados no cartão e contas a pagar no mês atual
D.push({id: id(), descricao: 'Notebook', contaId: CID, valor: 312, categoria: 'Ferramentas/Software', subcat: '', data: d(2026, 9, 12), parcelas: 10, fixa: false, pagos: {}, valoresMes: {}, excluidos: [], forma: 'credito', cartaoId: KID});
D.push({id: id(), descricao: 'Cadeira ergonômica', contaId: CID, valor: 89.9, categoria: 'Moradia', subcat: '', data: d(2026, 10, 10), parcelas: 6, fixa: false, pagos: {}, valoresMes: {}, excluidos: [], forma: 'credito', cartaoId: KID});
D.push({id: id(), descricao: 'Internet fibra', contaId: CID, valor: 119.9, categoria: 'Contas', subcat: '', data: d(2026, 11, 30), parcelas: 1, fixa: false, pagos: {}, valoresMes: {}, excluidos: [], forma: 'boleto'});

const CFG = {nome: 'Marina Souza', foto: '', dark: false,
  catsEnt: ['Projeto', 'Mensalidade aluno', 'Curso', 'Consultoria', 'Investimento', 'Outros'],
  catsDesp: ['Moradia', 'Alimentação', 'Transporte', 'Contas', 'Marketing', 'Ferramentas/Software', 'Lazer', 'Saúde', 'Educação', 'Impostos', 'Outros'],
  subcats: {}, coresCat: {}, tetos: {}, metasEnt: {}, metaInvest: 0, notifLidas: [], ultimaConta: ''};
const conta = saldoInicial => ({id: CID, nome: 'Nubank', cor: '#8A05BE', saldoInicial, metaMensal: 6000, pix: true, debito: true, credito: true,
  cartoes: [{id: KID, nome: 'Ultravioleta', fechamento: 3, vencimento: 10, limite: 8000}]});
const estado = saldoInicial => ({config: CFG, contas: [conta(saldoInicial), {id: CID2, nome: 'Inter', cor: '#FF7A00', saldoInicial: 0, metaMensal: 0, pix: true, debito: true, credito: false, cartoes: []}],
  entradas: E, despesas: D, transferencias: [],
  metas: [{id: 'm1', nome: 'Reserva de emergência', alvo: 15000, guardado: 6200, prazo: '2027-06-30'}],
  investimentos: [{id: 'i1', nome: 'CDB liquidez diária', alvo: 80000, contaId: CID, aportes: meses.map(([y, m], i) => ({id: 'a' + i, valor: 4500, data: d(y, m, 20)}))}], faturaPag: {}});
const master = {perfis: [{id: P1, nome: 'Profissional', emoji: '💼', cor: '#1846E1'}, {id: P2, nome: 'Pessoal', emoji: '🏠', cor: '#008AF9'}], ativo: P1};
const pessoal = {...estado(2400), config: {...CFG}, contas: [], entradas: [], despesas: [], investimentos: [], metas: []};

async function abrir(b, vp, si, dsf = 2) {
  const p = await b.newPage({viewport: vp, deviceScaleFactor: dsf});
  await p.addInitScript(([m, s, s2]) => {
    localStorage.setItem('df_master_v1', JSON.stringify(m));
    localStorage.setItem('df_perfil_v1_pf', JSON.stringify(s));
    localStorage.setItem('df_perfil_v1_pp', JSON.stringify(s2));
    localStorage.setItem('df_ui_v1', JSON.stringify({tab: 'dashboard'}));
  }, [master, estado(si), pessoal]);
  await p.goto(APP, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({content: '*{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}'});
  await p.waitForTimeout(900);
  return p;
}
const shot = (p, nome, opt = {}) => p.screenshot({path: path.join(OUT, nome + '.png'), ...opt});

(async () => {
  const b = await chromium.launch();
  // ajusta o saldo inicial para o card mostrar R$ 6.336,48, o mesmo número da LP
  let p = await abrir(b, {width: 1334, height: 834}, 0, 1);
  const lido = await p.evaluate(() => document.querySelector('.kpi.saldo .val').textContent);
  const atual = Number(lido.replace(/[^\d,-]/g, '').replace(',', '.'));
  const SI = Math.round((6336.48 - atual) * 100) / 100;
  await p.close();

  // hero (tela do MacBook)
  p = await abrir(b, {width: 1334, height: 834}, SI);
  await shot(p, 'hero-tela'); await p.close();

  // janela dos cards: dashboard, relatórios, perfis, importação
  p = await abrir(b, {width: 1280, height: 884}, SI);
  await shot(p, 'dash');
  const solto = await p.addStyleTag({content: '.filters{position:static!important}'});
  await p.evaluate(() => { const c = document.querySelector('#chLine').closest('.card'); scrollTo(0, c.getBoundingClientRect().top + scrollY - 96); });
  await p.waitForTimeout(400); await shot(p, 'relatorios');
  await solto.evaluate(n => n.remove());
  await p.evaluate(() => scrollTo(0, 0)); await p.click('#btnAcct'); await p.waitForTimeout(400);
  const menu = await p.evaluate(() => { const r = document.querySelector('#acctWrap .menu, #acctWrap > div:last-child').getBoundingClientRect(); return {x: r.x, y: r.y, w: r.width, h: r.height}; });
  const W = 560, H = Math.round(W / 1.448), x = Math.min(1280 - W, Math.max(0, menu.x + menu.w - W + 20));
  await shot(p, 'perfis', {clip: {x, y: 0, width: W, height: H}});
  await p.keyboard.press('Escape'); await p.reload({waitUntil: 'networkidle'}); await p.waitForTimeout(800);
  await p.evaluate(([CID, KID]) => {
    const L = [['06/11/2026', 'SUPERMERCADO BOM PRECO', 230.4], ['07/11/2026', 'UBER *TRIP', 24.9], ['08/11/2026', 'NETFLIX.COM', 39.9], ['09/11/2026', 'IFOOD *RESTAURANTE', 58], ['10/11/2026', 'AMAZON MARKETPLACE', 89.9], ['12/11/2026', 'DROGARIA SAO PAULO', 47.35], ['14/11/2026', 'POSTO SHELL', 180], ['15/11/2026', 'SPOTIFY', 21.9]]
      .map(([dt, ds, v]) => ({data: dt.split('/').reverse().join('-'), descricao: ds, valor: v, sinal: -1}));
    previewImport(L, {tipo: 'fatura', conta: CID, cartao: KID, cat: 'Outros'});
  }, [CID, KID]);
  await p.waitForTimeout(500); await shot(p, 'importacao'); await p.close();

  // tablet (transações) e celular (dashboard)
  p = await abrir(b, {width: 1260, height: 801}, SI);
  await p.click('#sidebar [data-tab="transacoes"]'); await p.waitForTimeout(400);
  await p.click('.subtabs [data-sub="despesas"]'); await p.waitForTimeout(500);
  await shot(p, 'tablet'); await p.close();

  p = await abrir(b, {width: 390, height: 850}, SI);
  await p.addStyleTag({content: 'body{padding-top:50px}.topbar{top:50px}#sb{position:fixed;inset:0 0 auto;height:50px;z-index:999;background:var(--card);display:flex;align-items:center;justify-content:space-between;padding:6px 30px 0 34px;font:700 16px Satoshi,sans-serif;color:var(--text)}#sb i{position:absolute;left:50%;top:11px;width:122px;height:34px;border-radius:20px;background:#000;transform:translateX(-50%)}'});
  await p.evaluate(() => document.body.insertAdjacentHTML('afterbegin', '<div id="sb"><span>14:57</span><i></i><span style="display:flex;gap:6px;align-items:center"><svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5" width="3" height="7" rx="1" fill="currentColor"/><rect x="10" y="2.5" width="3" height="9.5" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg><svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor"/><rect x="23" y="4" width="1.5" height="4" rx=".7" fill="currentColor"/></svg></span></div>'));
  await p.waitForTimeout(300); await shot(p, 'celular'); await p.close();

  await b.close();
  console.log('saldo inicial usado:', SI);
})();
