/* ===== ESTADO ===== */
let lines = [];
try { lines = JSON.parse(sessionStorage.getItem('casa-cart2') || '[]').filter(l => byId[l.id] && Array.isArray(l.sel) && l.q > 0); } catch(e){ lines = []; }

const $ = s => document.querySelector(s);
const brl = n => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const save = () => { try { sessionStorage.setItem('casa-cart2', JSON.stringify(lines)); } catch(e){} };
const totals = () => {
  let n = 0, t = 0;
  for (const l of lines) { n += l.q; t += l.q * l.unit; }
  return {n, t};
};
const qtyOf = id => lines.filter(l => l.id === id).reduce((a,l) => a + l.q, 0);
const lineKey = (id, sel, note) => id + '|' + sel.map(s => `${s.g}:${s.n}:${s.q}`).join(',') + '|' + note;
/* fora do horário o cardápio é só para ver: nada entra nem aumenta no carrinho */
function shut(){
  const st = getStatus(STORE.schedule);
  if (st.open) return false;
  toast(st.text); return true;
}
function addLine(i, sel, q, note){
  const unit = (i.price || 0) + sel.reduce((a,x) => a + x.p * x.q, 0);
  const k = lineKey(i.id, sel, note);
  const f = lines.find(l => l.k === k);
  if (f) { f.q += q; return f; }
  const nl = {k, id:i.id, q, sel, note, unit}; lines.push(nl); return nl;
}
const groupSel = sel => { const by = {}; sel.forEach(x => (by[x.g] = by[x.g] || []).push(x.q > 1 ? `${x.n} x${x.q}` : x.n)); return Object.entries(by); };

/* ===== CARDÁPIO ===== */
function renderChips(){
  const cats = [{id:'destaques', name:'Destaques'}, ...MENU];
  $('#chips').innerHTML = '<i class="chip-ind" aria-hidden="true"></i>' + cats.map((c,i) => `<a class="chip${i?'':' on'}" href="#${c.id}" data-c="${c.id}">${esc(c.name)}</a>`).join('');
  requestAnimationFrame(() => moveInd(true));
}
/* pílula que desliza até a categoria ativa */
function moveInd(instant){
  const box = $('#chips'), ind = box && box.querySelector('.chip-ind'), on = box && box.querySelector('.chip.on');
  if (!ind || !on) return;
  if (instant) ind.style.transition = 'none';
  ind.style.width = on.offsetWidth + 'px'; ind.style.height = on.offsetHeight + 'px';
  ind.style.transform = `translateX(${on.offsetLeft}px)`;
  if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
}
const ICONS = {
  entradinhas:'<path d="M7 9l1.5 11h7L17 9"/><path d="M8 9c0-3 1-5 1-5M12 9V3M16 9c0-3-1-5-1-5"/>',
  pratos:'<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M3 4v6M5 4v6M3 7h2M21 4c-1.5 1-2 3-2 6h2z"/>',
  gelados:'<rect x="8" y="3" width="8" height="12" rx="4"/><path d="M12 15v6"/>',
  sobremesas:'<path d="M4 18h16M5 18c0-5 3-9 7-9s7 4 7 9"/><path d="M12 9V6M10.5 6h3"/>',
  bebidas:'<path d="M7 4h10l-1.2 16H8.2z"/><path d="M7.5 9h9M13 4l2-2"/>',
  embalagens:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>'
};
function card(i){
  const q = qtyOf(i.id), opts = !!i.opts, priced = i.price != null;
  const ctrl = (!priced && !opts)
    ? `<button class="add" disabled>Consulte no balcão</button>`
    : `<button class="add" type="button" data-open="${i.id}">${!getStatus(STORE.schedule).open ? 'Ver detalhes' : q ? `Adicionar mais (${q})` : 'Adicionar'}</button>`;
  const photo = `<img src="${photoUrl(i)}" alt="${esc(i.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`;
  const label = priced ? brl(i.price) + (i.was ? ` <s class="was">${brl(i.was)}</s>` : '') : i.from ? 'A partir de ' + brl(i.from) : 'Preço no balcão';
  const cls = priced ? '' : i.from ? ' from' : ' ask';
  return `<article class="card" data-card="${i.id}">
    <div class="ph${isPk(i)?' pk':''}"${pkStyle(i)} data-open="${i.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[i.catId]||ICONS.pratos}</svg>${photo}
      ${i.tag?`<span class="tag">${esc(i.tag)}</span>`:''}
      <span class="price${cls}">${label}</span>
    </div>
    <div class="body"><h3 data-open="${i.id}">${esc(i.name)}</h3><p>${esc(i.desc)}</p><div class="foot"><span class="pb${cls}">${label}</span>${ctrl}</div></div>
  </article>`;
}
function renderMenu(){
  const term = $('#q').value.trim().toLowerCase();
  const match = i => !term || (i.name + ' ' + i.desc).toLowerCase().includes(term);
  let html = '';
  const feat = ALL.filter(i => i.tag === 'Destaque' && match(i));
  if (feat.length) html += `<section class="sec" id="destaques"><h2>Destaques</h2><div class="feat">${feat.map(card).join('')}</div><div class="fdots" aria-hidden="true">${feat.map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</div></section>`;
  for (const c of MENU) {
    let list = c.items.map(i => byId[i.id]).filter(match);
    if (c.id === 'ofertas') { const have = new Set(list.map(i => i.id)); list = list.concat(ALL.filter(i => i.was && i.catId !== 'ofertas' && !have.has(i.id) && match(i))); }
    if (list.length) html += `<section class="sec" id="${c.id}"><h2>${esc(c.name)}</h2><div class="grid">${list.map(card).join('')}</div></section>`;
  }
  $('#menu').innerHTML = html || '<p class="empty">Nenhum item encontrado para essa busca.</p>';
  observe();
}

/* ===== SACOLA ===== */
function renderCart(){
  const {n,t} = totals();
  const html = lines.map((l,idx) => {
    const i = byId[l.id];
    const det = groupSel(l.sel).map(([g,a]) => `<span class="ld"><i>${esc(g)}:</i> ${esc(a.join(', '))}</span>`).join('') + (l.note ? `<span class="ld"><i>Obs:</i> ${esc(l.note)}</span>` : '');
    return `<div class="line"><div class="th"><img src="${photoUrl(i)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()"></div><div><b>${esc(i.name)}</b>${det}<small>${brl(l.unit)} cada</small></div>
      <div class="stepper"><button type="button" data-ldec="${idx}" aria-label="Remover um">−</button><span>${l.q}</span><button type="button" data-linc="${idx}" aria-label="Adicionar um">+</button></div></div>`;
  }).join('');
  const sugIds = ['coca-lata','h2o','antartica-lata','agua','brownie','pudim','picole'].filter(id => byId[id] && !lines.some(l => l.id === id)).slice(0,5);
  const sug = lines.length && sugIds.length && getStatus(STORE.schedule).open ? `<div class="sug"><b>Peça também</b><div class="sugwrap"><button type="button" class="sugnav prev" data-sugnav="-1" aria-label="Anterior" hidden>‹</button><div class="sugrow">${sugIds.map(id => { const x = byId[id]; return `<button type="button" class="sugc" data-sug="${id}"><span class="sugi"><img src="${photoUrl(x)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><i>+</i></span><span class="sugn">${esc(x.name)}</span><span class="sugp">${x.price != null ? brl(x.price) : 'a partir de ' + brl(x.from)}</span></button>`; }).join('')}</div><button type="button" class="sugnav next" data-sugnav="1" aria-label="Próximo" hidden>›</button></div></div>` : '';
  $('#lines').innerHTML = (html + sug) || `<div class="cempty"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ic-cart"/></svg><b>Seu carrinho está vazio</b><span>Escolha um prato no cardápio para começar.</span><button class="btn-alt" type="button" data-shop>Ver cardápio</button></div>`;
  const low = n && t < STORE.minOrder;
  $('#sum').innerHTML = n ? `
    <div class="row total"><span>Subtotal</span><span>${brl(t)}</span></div>
    ${low?`<p class="warn">Faltam ${brl(STORE.minOrder - t)} para o pedido mínimo de ${brl(STORE.minOrder)}.</p>`:''}
    ${STORE.taxaEntrega > 0 ? `<p class="note">Entrega: ${brl(STORE.taxaEntrega)}, somada ao finalizar.</p>` : ''}
    <button class="btn" id="go" type="button" ${low?'disabled':''}>Finalizar pedido</button>
    <button class="link" id="wipe" type="button">Esvaziar carrinho</button>` : '';
  $('#dfoot').hidden = !n;
  document.querySelectorAll('.cb').forEach(b => b.textContent = n);
}
function refreshCard(id){
  document.querySelectorAll(`[data-card="${id}"]`).forEach(el => { el.outerHTML = card(byId[id]); });
  document.querySelectorAll(`[data-card="${id}"] .stepper`).forEach(el => el.classList.add('pop'));
}
function afterChange(id, d){
  save(); refreshCard(id); renderCart();
  document.querySelectorAll('#mn,.cb').forEach(nEl => { nEl.classList.remove('bump'); void nEl.offsetWidth; nEl.classList.add('bump'); });
  if (d > 0) toast(`${byId[id].name} no carrinho`);
}
function change(id, d){            /* itens sem opções */
  if (d > 0 && shut()) return;
  const k = lineKey(id, [], '');
  const l = lines.find(x => x.k === k);
  if (l) { l.q += d; if (l.q <= 0) lines.splice(lines.indexOf(l), 1); }
  else if (d > 0) addLine(byId[id], [], 1, '');
  afterChange(id, d);
}
function changeLine(idx, d){
  const l = lines[idx]; if (!l || (d > 0 && shut())) return;
  l.q += d; if (l.q <= 0) lines.splice(idx, 1);
  afterChange(l.id, d);
}

/* ===== JANELA DO PRATO (opções, quantidade e observação) ===== */
let IS = null;
const gHint = g => g.type === 'one' ? 'Escolha 1 item' : g.min ? `Escolha de ${g.min} a ${g.max} itens` : `Escolha até ${g.max} itens`;
const gcount = gi => Object.values(IS.sel[gi] || {}).reduce((a,b) => a + b, 0);
function openItem(id){
  const i = byId[id]; IS = {i, q:1, sel:{}};
  (i.opts || []).forEach((g,gi) => { IS.sel[gi] = {}; if (g.def != null) IS.sel[gi][g.def] = 1; });
  const price = i.price != null ? brl(i.price) + (i.was ? ` <s class="was">${brl(i.was)}</s>` : '') : i.from ? 'A partir de ' + brl(i.from) : '';
  const groups = (i.opts || []).map((g,gi) => `<section class="igrp"><div class="igh"><div><b>${esc(g.t)}</b><small>${gHint(g)}</small></div><span class="req" data-req="${gi}"></span></div>` +
    g.c.map((c,ci) => g.type === 'qty'
      ? `<div class="opt" data-o="${gi}:${ci}"><span class="nm">${esc(c.n)}</span>${c.p?`<span class="pr">+ ${brl(c.p)}</span>`:''}<div class="stepper sm"><button type="button" data-qd="${gi}:${ci}:-1" aria-label="Menos">−</button><span class="qv">0</span><button type="button" data-qd="${gi}:${ci}:1" aria-label="Mais">+</button></div></div>`
      : `<button type="button" class="opt ${g.type}" data-pick="${gi}:${ci}" data-o="${gi}:${ci}"><span class="ind"></span><span class="nm">${esc(c.n)}</span>${c.p?`<span class="pr">+ ${brl(c.p)}</span>`:''}</button>`).join('') + `</section>`).join('');
  $('#idlg').innerHTML = `
    <div class="dhead"><div class="dph"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[i.catId]||ICONS.pratos}</svg><img src="${bigUrl(i)}" alt="${esc(i.name)}" referrerpolicy="no-referrer" onerror="this.remove()"></div>
      <div class="dinfo"><h2>${esc(i.name)}</h2>${price?`<div class="iprice">${price}</div>`:''}</div>
      <button class="ix" type="button" data-close="item" aria-label="Fechar">×</button></div>
    <div class="ibody">
      ${i.desc?`<p class="idesc">${esc(i.desc)}</p>`:''}
      ${groups}
      <div class="field"><label for="inote">Observações</label><textarea id="inote" maxlength="200" placeholder="${i.catId==='bebidas'?'Ex.: sem gelo, copo com limão':'Ex.: sem vinagrete, farofa à parte'}"></textarea></div>
    </div>
    <div class="ifoot"><div class="stepper"><button type="button" data-iq="-1" aria-label="Menos">−</button><span id="iq">1</span><button type="button" data-iq="1" aria-label="Mais">+</button></div><button class="btn" id="iadd" type="button" data-iadd></button></div>`;
  $('#item').showModal();
  $('#idlg .ibody').scrollTop = 0;
  refreshItem();
}
function refreshItem(){
  let ok = true, u = IS.i.price || 0;
  (IS.i.opts || []).forEach((g,gi) => {
    const sel = IS.sel[gi], cnt = gcount(gi);
    g.c.forEach((c,ci) => {
      const q = sel[ci] || 0; u += (c.p || 0) * q;
      const el = $(`#item [data-o="${gi}:${ci}"]`);
      el.classList.toggle('on', q > 0);
      if (g.type === 'qty') el.querySelector('.qv').textContent = q;
    });
    const good = cnt >= g.min; if (!good) ok = false;
    const rq = $(`#item [data-req="${gi}"]`);
    rq.classList.toggle('ok', good && g.min > 0);
    rq.textContent = g.min ? (good ? 'Ok' : 'Obrigatório') : 'Opcional';
  });
  IS.unit = u;
  $('#iq').textContent = IS.q;
  const open = getStatus(STORE.schedule).open;
  const b = $('#iadd'); b.disabled = !ok || !open;
  b.textContent = !open ? 'Fechado agora' : ok ? `Adicionar ${brl(u * IS.q)}` : 'Escolha as opções obrigatórias';
}
function pick(gi, ci){
  const g = IS.i.opts[gi], sel = IS.sel[gi];
  if (g.type === 'one') { if (sel[ci] && g.min === 0) delete sel[ci]; else IS.sel[gi] = {[ci]:1}; }
  else {
    if (sel[ci]) delete sel[ci];
    else {
      if (g.ex) {
        const exi = g.c.findIndex(c => c.n === g.ex);
        if (ci === exi) IS.sel[gi] = {}; else delete sel[exi];
      }
      if (gcount(gi) >= g.max) return;
      IS.sel[gi][ci] = 1;
    }
  }
  refreshItem();
}
function qd(gi, ci, d){
  const g = IS.i.opts[gi], sel = IS.sel[gi], q = (sel[ci] || 0) + d;
  if (q < 0 || (d > 0 && gcount(gi) >= g.max)) return;
  if (q) sel[ci] = q; else delete sel[ci];
  refreshItem();
}
function addFromItem(){
  if (shut()) return;
  const sel = [];
  (IS.i.opts || []).forEach((g,gi) => Object.entries(IS.sel[gi]).forEach(([ci,q]) => sel.push({g:g.t, n:g.c[ci].n, p:g.c[ci].p || 0, q})));
  const ln = addLine(IS.i, sel, IS.q, $('#inote').value.trim());
  const id = IS.i.id; $('#item').close(); IS = null;
  afterChange(id, 0);
  showAdded(ln);
}

function openCart(on){
  const c = $('#cart');
  c.classList.toggle('open', on);
  c.classList.toggle('entering', on); clearTimeout(c.entT); if (on) c.entT = setTimeout(() => c.classList.remove('entering'), 600);
  c.setAttribute('aria-hidden', String(!on));
  $('#shade').classList.toggle('on', on);
  renderCart();
  if (on) setTimeout(() => $('#closeCart').focus({preventScroll:true}), 60);
}

/* ===== EVENTOS ===== */
document.addEventListener('click', e => {
  const op = e.target.closest('[data-open]');
  if (op && !e.target.closest('button,a')) { openItem(op.dataset.open); return; }
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.tagName === 'A' && t.getAttribute('href')?.startsWith('#')) {
    e.preventDefault();
    const id = t.getAttribute('href').slice(1);
    if (id === 'top') { t.blur(); window.scrollTo({top:0, behavior:'smooth'}); return; }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({behavior:'smooth', block:'start'});
    return;
  }
  if (t.dataset.inc) change(t.dataset.inc, 1);
  else if (t.dataset.dec) change(t.dataset.dec, -1);
  else if (t.dataset.linc !== undefined) changeLine(+t.dataset.linc, 1);
  else if (t.dataset.ldec !== undefined) changeLine(+t.dataset.ldec, -1);
  else if (t.dataset.open) openItem(t.dataset.open);
  else if (t.dataset.pick) { const [gi,ci] = t.dataset.pick.split(':'); pick(+gi, +ci); }
  else if (t.dataset.qd) { const [gi,ci,d] = t.dataset.qd.split(':'); qd(+gi, +ci, +d); }
  else if (t.dataset.iq) { IS.q = Math.min(20, Math.max(1, IS.q + +t.dataset.iq)); refreshItem(); }
  else if (t.dataset.iadd !== undefined) addFromItem();
  else if (t.id === 'wipe' || t.id === 'clear') { lines.length = 0; save(); renderMenu(); renderCart(); $('#done').close(); }
  else if (t.id === 'go') { openCart(false); openCheckout(); }
  else if (t.dataset.ad) adjAdded(+t.dataset.ad);
  else if (t.id === 'adGo') { $('#added').close(); openCart(true); }
  else if (t.id === 'adMore') $('#added').close();
  else if (t.id === 'ckPrev') { if (pulouId) $('#checkout').close(); else ckStep(1); }   // quem já estava identificado volta ao carrinho, não à identificação
  else if (t.dataset.sug) addSug(t.dataset.sug);
  else if (t.dataset.sugnav) { const r = t.parentElement.querySelector('.sugrow'); r.scrollBy({left: +t.dataset.sugnav * Math.max(200, r.clientWidth * .75), behavior:'smooth'}); }
  else if (t.dataset.close) $('#' + t.dataset.close).close();
  else if (t.id === 'openInfo' || t.dataset.info !== undefined) $('#info').showModal();
  else if (t.dataset.themeToggle !== undefined) {
    const root = document.documentElement, next = root.dataset.theme === 'light' ? 'dark' : 'light';
    const apply = () => { root.dataset.theme = next; };
    try { localStorage.setItem('casa-theme', next); } catch(e){}
    const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (document.startViewTransition && !rm) {
      const b = t.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => root.animate(
        {clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`]},
        {duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)'}
      )).catch(() => {});
    } else apply();
  }
  else if (t.dataset.cart !== undefined || t.id === 'mbar') openCart(true);
  else if (t.dataset.shop !== undefined) { openCart(false); (document.getElementById('destaques') || $('#menu')).scrollIntoView({behavior:'smooth', block:'start'}); }
  else if (t.id === 'closeCart') openCart(false);
});
$('#shade').addEventListener('click', () => openCart(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#cart').classList.contains('open')) openCart(false); });
$('#q').addEventListener('input', () => { activeId=''; renderMenu(); });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

/* chip ativo conforme a rolagem */
let io, activeId = '';
function setActive(id){
  if (id === activeId) return;
  activeId = id;
  const box = $('#chips');
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.c === id));
  const on = box.querySelector('.chip.on');
  moveInd();
  if (on) box.scrollTo({left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
}
/* chips: roda do mouse e arrastar rolam na horizontal; fade só onde há mais chips */
(() => {
  const box = $('#chips'); if (!box) return;
  const fade = () => {
    const max = box.scrollWidth - box.clientWidth;
    box.style.setProperty('--fl', box.scrollLeft > 4 ? '28px' : '0px');
    box.style.setProperty('--fr', box.scrollLeft < max - 4 ? '28px' : '0px');
  };
  box.addEventListener('scroll', fade, {passive:true}); window.addEventListener('resize', fade); fade(); setTimeout(fade, 300);
  box.addEventListener('wheel', e => {
    if (box.scrollWidth <= box.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault(); box.scrollLeft += e.deltaY;
  }, {passive:false});
  let sx = 0, sl = 0, down = false, moved = false;
  box.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = box.scrollLeft; });
  window.addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 5) { moved = true; box.classList.add('drag'); } if (moved) box.scrollLeft = sl - d; });
  window.addEventListener('pointerup', () => { down = false; setTimeout(() => box.classList.remove('drag'), 0); });
})();
/* categoria ativa acompanha a rolagem (calculada a cada quadro, sobe e desce sem falhas) */
let secs = [], spyOn = false, ticking = false;
function spy(){
  ticking = false;
  if (!secs.length) return;
  const bar = document.querySelector('.bar'), line = (bar ? bar.getBoundingClientRect().bottom : 0) + 32;
  let cur = secs[0].id;
  for (const s of secs) { if (s.getBoundingClientRect().top <= line) cur = s.id; else break; }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1].id;
  setActive(cur);
}
function observe(){
  secs = [...document.querySelectorAll('.sec')];
  if (!spyOn) {
    spyOn = true;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, {passive:true});
    addEventListener('resize', () => { moveInd(true); spy(); });
  }
  spy();
}

/* ===== PEDIDO ===== */
const form = $('#form');
form.addEventListener('change', () => {
  const tipo = form.tipo.value, pag = form.pag.value;
  $('#addrBox').hidden = tipo === 'Retirada';
  $('#trocoBox').hidden = pag !== 'Dinheiro';
});
form.addEventListener('submit', async e => {
  e.preventDefault();
  { const st = updateOpen(); if (!st.open) { $('#err').textContent = st.text; return; } }
  const f = form, err = $('#err');
  if (!f.nome.value.trim()) return err.textContent = 'Informe seu nome.';
  if (f.tel.value.replace(/\D/g,'').length < 10) return err.textContent = 'Informe um telefone com DDD.';
  if ($('#st2').hidden) { ckStep(2); return; }
  const entrega = f.tipo.value === 'Entrega';
  if (entrega && !f.end.value.trim()) return err.textContent = (window.enderecoErro && enderecoErro()) || 'Informe o endereço de entrega.';
  if (!lines.length) return err.textContent = 'Seu carrinho está vazio.';
  err.textContent = '';
  const dados = {
    name: f.nome.value.trim(), tel: f.tel.value.trim(), type: f.tipo.value, pay: f.pag.value,
    addr: entrega ? f.end.value.trim() : '',
    troco: f.pag.value === 'Dinheiro' ? f.troco.value.trim() : '',
    bandeira: $('#xbrand') && f.pag.value.startsWith('Cartão') ? $('#xbrand').value : '',
    obs: f.obs.value.trim(), total: totals().t,
    cupom: $('#xcup') ? $('#xcup').value.trim().toUpperCase() : '',
    usar_cashback: !!($('#xcash') && $('#xcash').checked),
    items: lines.map(l => `${l.q}x ${byId[l.id].name}`),
    lines: lines.map(l => ({id: l.id, q: l.q, unit: l.unit, sel: l.sel, note: l.note}))
  };
  /* só confirma depois que o servidor responde: o painel é o único caminho do pedido */
  if ('Notification' in window && Notification.permission === 'default') try { Notification.requestPermission(); } catch (x) {}
  const botoes = [...$('#act2').children], enviar = botoes[1];
  botoes.forEach(b => b.disabled = true); enviar.textContent = 'Enviando...';
  let feito;
  try { feito = await XT.send(dados); }
  catch (x) {
    err.textContent = x.aviso || (x.status === 400 ? 'O pedido não foi aceito. Revise o carrinho e tente de novo.' : 'O pedido não foi enviado. Confira a internet e tente de novo.');
    return;
  } finally { botoes.forEach(b => b.disabled = false); enviar.textContent = 'Fazer pedido'; }
  const ids = [...new Set(lines.map(l => l.id))];
  $('#checkout').close();
  $('#doneTitle').textContent = `Pedido nº ${feito.n} recebido`;
  $('#doneTxt').textContent = `Obrigado, ${dados.name.split(' ')[0]}! O restaurante já recebeu e vai preparar em instantes.`;
  { const linha = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`, ent = dados.type === 'Entrega';
    $('#doneSum').innerHTML = `<div class="its">${dados.items.map(i => `<span>${esc(i)}</span>`).join('')}</div>`
      + linha(ent ? 'Entrega em' : 'Retirada', ent ? esc(dados.addr) : 'no restaurante')
      + linha('Pagamento', esc(dados.pay))
      + linha('Total', `<b>${brl(feito.total)}</b>`);
    $('#doneSum').hidden = false; }
  $('#done').showModal();
  dispatchEvent(new CustomEvent('enviado', {detail: feito}));
  lines = []; save(); ids.forEach(refreshCard); renderCart(); f.obs.value = ''; f.troco.value = '';
});

let toastTimer;
function toast(msg){
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role','status');
  document.body.appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 1950);
}

renderChips(); renderMenu(); renderCart();

/* botões de tema e carrinho da barra de busca só aparecem quando a barra amarela saiu da tela */
(function(){
  const nav = document.querySelector('.topnav'); if (!nav || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => document.documentElement.classList.toggle('navgone', !e.isIntersecting)).observe(nav);
})();

/* indicador do carrossel de destaques (celular) */
document.addEventListener('scroll', e => {
  const f = e.target; if (!f.classList || !f.classList.contains('feat')) return;
  const cards = [...f.children], max = f.scrollWidth - f.clientWidth;
  let idx = 0;
  if (max > 0 && f.scrollLeft >= max - 4) idx = cards.length - 1;
  else { let best = 1e9; cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft - 16 - f.scrollLeft); if (d < best) { best = d; idx = k; } }); }
  f.parentElement.querySelectorAll('.fdots i').forEach((d, k) => d.classList.toggle('on', k === idx));
}, true);

/* ===== confirmação "adicionado ao carrinho" e etapas do pedido ===== */
let ADD = null;
/* ao continuar comprando, a foto do prato voa até o carrinho */
function flyToCart(id){
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const seen = el => { const b = el.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight && getComputedStyle(el).visibility !== 'hidden'; };
  const img = [...document.querySelectorAll(`[data-card="${id}"] .ph img`)].find(seen);
  const to = [...document.querySelectorAll('#mbar,.cartbtn')].find(seen);
  if (!img || !to) return;
  const a = img.getBoundingClientRect(), b = to.getBoundingClientRect();
  const f = img.cloneNode(); f.className = 'fly'; f.alt = '';
  Object.assign(f.style, {left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px'});
  document.body.appendChild(f);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  f.animate([
    {transform: 'none', opacity: 1},
    {transform: `translate(${x * .5}px,${Math.min(0, y) * .5 + y * .25 - 80}px) scale(.6)`, opacity: 1, offset: .5},
    {transform: `translate(${x}px,${y}px) scale(.12)`, opacity: .6}
  ], {duration: 700, easing: 'cubic-bezier(.45,0,.35,1)'}).onfinish = () => {
    f.remove(); to.classList.remove('bump'); void to.offsetWidth; to.classList.add('bump');
  };
}
$('#added').addEventListener('close', () => { if (ADD && lines.includes(ADD) && !$('#cart').classList.contains('open')) setTimeout(flyToCart, 180, ADD.id); });
function showAdded(ln){
  ADD = ln;
  const i = byId[ln.id];
  $('#addedBox').innerHTML = `
    <div class="adok" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg></div>
    <p class="adt"><b>${esc(i.name)}</b> adicionado ao carrinho!</p>
    <div class="adq"><span>Quantidade</span><div class="stepper sm"><button type="button" data-ad="-1" aria-label="Menos">−</button><span id="adn">${ln.q}</span><button type="button" data-ad="1" aria-label="Mais">+</button></div></div>
    <button class="btn" type="button" id="adGo">Avançar para o carrinho</button>
    <button class="link" type="button" id="adMore">Continuar comprando</button>`;
  $('#added').showModal();
}
function adjAdded(d){
  if (!ADD) return;
  ADD.q = Math.min(30, Math.max(1, ADD.q + d));
  $('#adn').textContent = ADD.q;
  save(); renderCart(); refreshCard(ADD.id);
}
let pulouId = false;
function ckStep(n){
  const two = n === 2;
  $('#st1').hidden = two; $('#act1').hidden = two;
  $('#st2').hidden = !two; $('#act2').hidden = !two;
  $('#ckTitle').textContent = two ? 'Finalizar pedido' : 'Identifique-se';
  $('#err').textContent = '';
  if (two) $('#who').textContent = form.nome.value.trim() + ' · ' + form.tel.value.trim();
  if (two) { try { const c = JSON.parse(localStorage.getItem('casa-cliente') || 'null') || {}; localStorage.setItem('casa-cliente', JSON.stringify({...c, n: form.nome.value.trim(), t: form.tel.value.trim()})); } catch(e){} }
}
function openCheckout(){
  { const st = updateOpen(); if (!st.open) { openCart(false); toast(st.text); window.scrollTo({top: 0, behavior: 'smooth'}); return; } }
  try { const c = JSON.parse(localStorage.getItem('casa-cliente') || 'null'); if (c) { if (!form.nome.value) form.nome.value = c.n || ''; if (!form.tel.value) form.tel.value = window.XT ? XT.fone(c.t) : (c.t || ''); if (!form.end.value) form.end.value = c.e || ''; } } catch(e){}
  /* cliente já identificado: vai direto para a entrega e o pagamento */
  pulouId = !!(form.nome.value.trim() && form.tel.value.replace(/\D/g,'').length >= 10);
  ckStep(pulouId ? 2 : 1); $('#checkout').showModal();
}

function addSug(id){
  if (shut()) return;
  const x = byId[id];
  if (x.opts || x.price == null) { openCart(false); openItem(id); return; }
  addLine(x, [], 1, ''); afterChange(id, 1);
}



/* setas da fileira "Peça também" (mouse) */
function sugArrows(r){
  const w = r.parentElement, max = r.scrollWidth - r.clientWidth;
  const p = w.querySelector('.prev'), n = w.querySelector('.next');
  if (p) p.hidden = max < 6 || r.scrollLeft < 6;
  if (n) n.hidden = max < 6 || r.scrollLeft > max - 6;
}
document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('sugrow')) sugArrows(e.target); }, true);
new MutationObserver(() => document.querySelectorAll('.sugrow').forEach(sugArrows)).observe(document.getElementById('lines'), {childList:true});
addEventListener('resize', () => document.querySelectorAll('.sugrow').forEach(sugArrows));

