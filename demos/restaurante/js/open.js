/* Aviso de "fechado" (cartão no cardápio e no carrinho) e bloqueio do pedido fora do horário. Depende de hours.js e app.js. */
const LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function closedHtml(st){
  const esc = s => String(s).replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));
  return `<span class="cc-ic">${LOCK_SVG}</span><div><b>${esc(st.title)}</b><span class="cc-sub">${esc(st.sub ? st.sub + ' ' : '')}Por enquanto, dá para ver o cardápio.</span></div>`;
}
let wasOpen = getStatus(STORE.schedule).open;
function updateOpen(){
  const st = getStatus(STORE.schedule);
  if (st.open !== wasOpen) { wasOpen = st.open; renderMenu(); renderCart(); }   // abriu ou fechou com a página aberta
  ['closedcard', 'closedcart'].forEach(id => {
    const el = document.getElementById(id); if (!el) return;
    el.hidden = st.open; if (!st.open) el.innerHTML = closedHtml(st);
  });
  return st;
}
updateOpen();
setInterval(updateOpen, 30000);
