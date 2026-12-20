/* Mantém o site igual ao painel: confere a versão no servidor a cada 5 s e aplica sem recarregar a página. */
(() => {
  let ocupado = false;
  /* o carrinho segue o preço novo; sai o que não existe mais */
  function acertarCarrinho(){
    lines = lines.filter(l => {
      const i = byId[l.id]; if (!i) return false;
      const ok = l.sel.every(s => { const c = ((i.opts || []).find(g => g.t === s.g) || {c: []}).c.find(c => c.n === s.n); if (c) s.p = c.p || 0; return !!c; });
      if (ok) l.unit = (i.price || 0) + l.sel.reduce((a, s) => a + s.p * s.q, 0);
      return ok;
    });
    save();
  }
  function aplicar(linha){
    const {tema, ...dados} = linha.dados, c = normalizar(dados);
    saveCatalog(c); NUVEM.marcar(linha.atualizado);
    const aberto = $('#item').open && IS ? JSON.stringify(IS.i) : '';
    applyCatalog(c); applyTexts(c); montarCatalogo(); acertarCarrinho();
    if (aberto && JSON.stringify(byId[IS.i.id]) !== aberto) { $('#item').close(); IS = null; toast('O cardápio mudou. Abra o prato de novo.'); }
    activeId = ''; renderChips(); renderMenu(); renderCart(); updateOpen();
    if (tema && tema !== getPromo()) setPromo(tema);
  }
  async function conferir(){
    if (ocupado || document.hidden) return;
    ocupado = true;
    try {
      const v = await NUVEM.versao();
      if (v && v !== NUVEM.marca()) aplicar(await NUVEM.baixar());
    } catch (e) {}   // sem internet: fica o último cardápio recebido
    ocupado = false;
  }
  conferir();
  setInterval(conferir, 5000);
  document.addEventListener('visibilitychange', conferir);
})();
