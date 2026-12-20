/* abertura: logo da marca na primeira visita (?intro ou #intro para rever) */
(function(){
  const el = document.getElementById('intro'), root = document.documentElement;
  if (!root.classList.contains('introing')) { el && el.remove(); return; }
  try { sessionStorage.setItem('casa-intro', '1'); } catch(e){}
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    el.classList.add('out'); root.classList.remove('introing');
    el.addEventListener('animationend', ev => { if (ev.target === el) el.remove(); });
    setTimeout(() => el.remove(), 1700);
  };
  setTimeout(finish, 2300);
  el.addEventListener('click', finish);
})();
