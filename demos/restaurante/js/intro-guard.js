(function(){
  /* sempre abre no topo: o navegador não devolve a rolagem antiga ao recarregar */
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  var reduced = false, show = true;
  try { reduced = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
  try {
    var force = /[?&]intro\b/.test(location.search) || location.hash === '#intro';
    var seen = sessionStorage.getItem('casa-intro') === '1';
    show = force || !seen;
  } catch (e) { show = true; }
  if (show && !reduced) document.documentElement.classList.add('introing');
})();
