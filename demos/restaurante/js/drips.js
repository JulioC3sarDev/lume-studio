/* gotas escorrendo da barra amarela (efeito gosma: as gotas se fundem com a barra) */
(function(){
  const pitch = innerWidth < 700 ? 34 : 44, n = Math.ceil(innerWidth / pitch) + 1, pat = [34, 50, 40, 56, 38, 46];
  let out = '';
  for (let k = 0; k < n; k++) {
    const H = pat[k % pat.length], w = 26;
    out += `<div class="dp" style="left:${(k * pitch + (pitch - w) / 2 - pitch / 2).toFixed(1)}px;--w:${w}px;--H:${H}px;--dl:${(-k * 0.45).toFixed(2)}s"><i></i></div>`;
  }
  document.getElementById('drips').innerHTML = '<div class="g"><div class="gbar"></div>' + out + '</div>';
})();
