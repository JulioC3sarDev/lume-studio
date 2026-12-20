/* Dados editáveis pelo administrador. Protótipo: ficam no localStorage deste navegador (chave casa-catalog).
   No lançamento, o mesmo formato passa a vir do servidor. Carregar depois de config/menu/photos/options e antes de catalog. */
const CATALOG_KEY = 'casa-catalog';
/* versão do cardápio padrão: ao subir, categorias e pratos novos entram no cardápio já salvo no navegador (sem apagar edições do admin) */
const MENU_VER = '2026-12-09';
function mergeMenuDefaults(c, d){
  const have = new Set(c.menu.flatMap(g => g.items.map(i => i.id)));
  let prev = -1;
  d.menu.forEach(dg => {
    let idx = c.menu.findIndex(g => g.id === dg.id);
    if (idx < 0) { idx = prev + 1; c.menu.splice(idx, 0, {id: dg.id, name: dg.name, items: []}); }
    dg.items.forEach(i => { if (!have.has(i.id)) { c.menu[idx].items.push(clone(i)); have.add(i.id); } });
    prev = idx;
  });
  Object.keys(d.opts).forEach(k => { if (!(k in c.opts)) c.opts[k] = clone(d.opts[k]); });
}
/* correções de texto em cardápios já salvos no navegador */
function fixSavedTexts(c){
  const fix = t => t.replace(/Goumert/g, 'Gourmet').replace(/ \(Black November\)/g, '').replace(/^Black November$/, 'Promoção');
  const walk = o => { for (const k in o) { if (typeof o[k] === 'string') { if (k !== 'id') o[k] = fix(o[k]); } else if (o[k] && typeof o[k] === 'object') walk(o[k]); } };
  walk(c.menu || []); walk(c.opts || {});
  if (c.texts && /^(Comida caseira feita na hora|Hambúrgueres.*pelo WhatsApp\.$|Hambúrgueres, pratos do dia, pizzas e sobremesas em Seu Bairro, Sua Cidade\.$)|Peça pelo WhatsApp, aqui de Seu Bairro\.$/.test(c.texts.lead)) delete c.texts.lead;
}
const clone = o => JSON.parse(JSON.stringify(o));
const DEFAULT_CATALOG = {
  store: Object.assign(clone(STORE), {ig: 'casadosabor', heroId: 'big-casa', schedule: defaultSchedule()}),
  menuVer: MENU_VER,
  menu: clone(MENU),
  opts: clone(OPTS),
  photos: {},
  texts: {
    nome: 'Casa do Sabor',
    kicker: 'Seu Bairro · Sua Cidade',
    lead: 'Hambúrguer, prato do dia, pizza e sobremesa.\nPeça por aqui, direto do restaurante.',
    endereco: 'Rua Exemplo, 123 - Seu Bairro, Sua Cidade - UF',
    funcionamento: 'Todos os dias: almoço das 10h às 15h e noite das 17h às 23h30',
    atendimento: 'Delivery, retirada e consumo no local',
    pagamento: 'Pix, dinheiro e cartões (Visa, Mastercard, Elo, American Express e Hipercard). Dinheiro e cartão são pagos na entrega.',
    rodape_endereco: 'Rua Exemplo, 123\nSeu Bairro, Sua Cidade - UF',
    rodape_horario: 'Todos os dias\nAlmoço 10h às 15h · Noite 17h às 23h30'
  }
};
function loadCatalog(){
  try {
    const s = localStorage.getItem(CATALOG_KEY);
    if (s) {
      return normalizar(JSON.parse(s));
    }
  } catch (e) {}
  return clone(DEFAULT_CATALOG);
}
/* completa um cardápio salvo (no navegador ou no servidor) com o que ele não tem */
function normalizar(c){
  const d = clone(DEFAULT_CATALOG);
  const st = Object.assign(d.store, c.store); st.schedule = Object.assign(defaultSchedule(), st.schedule || {}); st.schedule.closures = st.schedule.closures || []; delete st.schedule.manual;
      if (c.menuVer !== MENU_VER) fixSavedTexts(c);
      const out = {store: st, menu: c.menu || d.menu, opts: c.opts || d.opts, photos: c.photos || {}, texts: Object.assign(d.texts, c.texts), menuVer: c.menuVer};
      if (out.menuVer !== MENU_VER) { mergeMenuDefaults(out, d); out.menuVer = MENU_VER; saveCatalog(out); }
      return out;
}
function saveCatalog(c){ try { localStorage.setItem(CATALOG_KEY, JSON.stringify(c)); return true; } catch (e) { return false; } }
function resetCatalog(){ try { localStorage.removeItem(CATALOG_KEY); } catch (e) {} }
function applyCatalog(c){
  Object.assign(STORE, c.store);
  const hoje = recifeNow().dow;
  MENU.splice(0, MENU.length, ...c.menu.filter(g => !g.hide && (!g.days || g.days.includes(hoje))).map(g => ({...g, items: g.items.filter(i => !i.hide && (!i.days || i.days.includes(hoje)))})).filter(g => g.items.length));
  Object.keys(OPTS).forEach(k => delete OPTS[k]);
  Object.keys(c.opts).forEach(k => { if (c.opts[k] && c.opts[k].length) OPTS[k] = c.opts[k]; });
  Object.keys(CUSTOM).forEach(k => delete CUSTOM[k]);
  Object.assign(CUSTOM, c.photos);
}
function fmtFone(n){ const d = String(n).replace(/\D/g, '').replace(/^55/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : n; }
function applyTexts(c){
  const esc = s => s.replace(/[&<>]/g, x => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[x]));
  document.querySelectorAll('[data-txt]').forEach(el => { const v = c.texts[el.dataset.txt]; if (v) el.innerHTML = esc(v).replace(/\n/g, '<br>'); });
  document.querySelectorAll('[data-min]').forEach(el => el.textContent = Number(c.store.minOrder || 0).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'}));
  const num = String(c.store.whatsapp).replace(/\D/g, '');
  document.querySelectorAll('a[data-wa]').forEach(a => { a.href = 'https://wa.me/' + num; if (/^WhatsApp/.test(a.textContent)) a.textContent = 'WhatsApp ' + fmtFone(num); });
  const ig = String(c.store.ig || '').replace(/^@/, '').trim();
  if (ig) document.querySelectorAll('a[data-ig]').forEach(a => { a.href = 'https://www.instagram.com/' + ig + '/'; if (/^@/.test(a.textContent)) a.textContent = '@' + ig; });
  if (document.querySelector('[data-txt]') && c.texts.nome) document.title = c.texts.nome;
}
const CATALOG = loadCatalog();
applyCatalog(CATALOG);
document.addEventListener('DOMContentLoaded', () => applyTexts(CATALOG));
