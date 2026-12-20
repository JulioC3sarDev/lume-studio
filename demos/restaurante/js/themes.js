/* Temas promocionais. Protótipo visual: o tema escolhido fica salvo só neste navegador (localStorage).
   No lançamento, o admin grava no servidor e todos os clientes passam a ver. */
const PROMO_KEY = 'casa-promo';
const THEMES = [
  {id:'padrao',    nome:'Padrão',          emoji:'🍽️', cores:['#ffc60a','#141100'], titulo:'', texto:''},
  {id:'natal',     nome:'Natal',           emoji:'🎄', cores:['#c4000f','#ffffff'], titulo:'Especial de Natal', texto:'Feliz Natal com muito sabor!', deco:{type:'bulb', colors:['#ff4343','#ffd23f','#3aa0ff','#2ecc71'], top:'pine', edge:'scallop'}, badge:'FELIZ NATAL • BOAS FESTAS •', fx:{e:['❄','❅','❆'],dir:'down',n:26,min:10,max:20,dur:[9,16]}},
  {id:'blackfriday',nome:'Black Friday',   emoji:'🖤', cores:['#e0b030','#1a1608'], titulo:'Black Friday', texto:'Ofertas imperdíveis só hoje!', deco:{top:'tape'}, badge:'BLACK FRIDAY • SUPER OFERTAS •'},
  {id:'maes',      nome:'Dia das Mães',    emoji:'💐', cores:['#ec6fa5','#3a0a20'], titulo:'Dia das Mães', texto:'Um almoço especial para quem merece!', deco:{top:'flowers'}, badge:'FELIZ DIA DAS MÃES • COM AMOR •'},
  {id:'pascoa',    nome:'Páscoa',          emoji:'🐰', cores:['#7b4a2c','#fff1de'], titulo:'Páscoa', texto:'Sobremesas de chocolate para adoçar o dia!', badge:'FELIZ PÁSCOA • SABOR DE VERDADE •'},
  {id:'saojoao',   nome:'São João',        emoji:'🌽', cores:['#ff9f1c','#2a1200'], titulo:'Arraiá', texto:'Comidas juninas e muito forró!', deco:{colors:['#d62828','#ffd23f','#2a9d8f'], top:'varal', fire:true}, badge:'ARRAIÁ DA CASA • FORRÓ •'}
];
const getPromo = () => { try { const p = localStorage.getItem(PROMO_KEY); return THEMES.some(t => t.id === p) ? p : 'padrao'; } catch (e) { return 'padrao'; } };
const DECO_SVG = {
  bulb: '<svg viewBox="0 0 16 22"><rect x="5" y="0" width="6" height="5" rx="1" fill="#222"/><path d="M3 7Q2 18 8 21Q14 18 13 7Z" fill="currentColor"/><ellipse cx="6" cy="11" rx="1.3" ry="3" fill="#fff" opacity=".5"/></svg>',
  flag: '<svg viewBox="0 0 20 24"><path d="M0 0H20L10 24Z" fill="currentColor"/></svg>',
  egg: '<svg viewBox="0 0 18 24"><ellipse cx="9" cy="13" rx="8" ry="10.5" fill="currentColor"/><path d="M1.5 12Q9 16.5 16.5 12M3 7Q9 10.5 15 7" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85"/></svg>',
  heart: '<svg viewBox="0 0 24 22"><path d="M12 21C-4 9 4 -3 12 5C20 -3 28 9 12 21Z" fill="currentColor"/></svg>',
  lantern: '<svg viewBox="0 0 20 28"><rect x="6" y="0" width="8" height="3" rx="1" fill="#333"/><path d="M4 4Q1 14 5 22Q10 25 15 22Q19 14 16 4Z" fill="currentColor"/><path d="M10 3V24M6.5 4Q4.5 14 7 23M13.5 4Q15.5 14 13 23" stroke="rgba(0,0,0,.28)" stroke-width="1" fill="none"/><rect x="7" y="23" width="6" height="3" rx="1" fill="#333"/></svg>',
  tag: '<svg viewBox="0 0 22 26"><path d="M3 4h16a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" fill="currentColor"/><circle cx="11" cy="9" r="2" fill="#000"/><text x="11" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#000" font-family="Arial,sans-serif">%</text></svg>'
};
const FIRE_SVG = '<svg viewBox="0 0 80 92" aria-hidden="true"><rect x="6" y="74" width="68" height="10" rx="5" transform="rotate(-12 40 79)" fill="#6b3f1d"/><rect x="6" y="74" width="68" height="10" rx="5" transform="rotate(12 40 79)" fill="#85502a"/><path class="fl1" d="M40 6C52 27 67 42 63 61C60 73 48 78 40 78C32 78 20 73 17 61C13 42 29 29 40 6Z" fill="#e53935"/><path class="fl2" d="M40 25C49 40 58 50 55 63C53 72 46 77 40 77C34 77 27 72 25 63C22 50 31 40 40 25Z" fill="#ff7a00"/><path class="fl3" d="M40 45C45 54 50 60 48 68C47 73 43 76 40 76C37 76 33 73 32 68C30 60 35 54 40 45Z" fill="#ffd54a"/><circle class="sp s1" cx="34" cy="40" r="1.7" fill="#ffd54a"/><circle class="sp s2" cx="47" cy="34" r="1.4" fill="#ffb300"/><circle class="sp s3" cx="41" cy="30" r="1.2" fill="#ffd54a"/></svg>';
const DECO_H = [14, 26, 18, 32, 22, 28, 16, 30];
const svgUri = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
function pineTile(){
  const W = 96, H = 30, y = x => 12 + 5 * Math.sin(2 * Math.PI * x / W);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="M0 12Q24 22 48 12T96 12" fill="none" stroke="#4a2f14" stroke-width="2.6"/>`;
  for (let x = 1; x < W; x += 3.2) {
    const py = y(x), c1 = '#1b6b34', c2 = '#2f9a52';
    s += `<path d="M${x.toFixed(1)} ${py.toFixed(1)}l5 8M${x.toFixed(1)} ${py.toFixed(1)}l-4 8" stroke="${c1}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<path d="M${x.toFixed(1)} ${py.toFixed(1)}l5 -7M${x.toFixed(1)} ${py.toFixed(1)}l-4 -7" stroke="${c2}" stroke-width="2.3" stroke-linecap="round"/>`;
  }
  [24, 72].forEach(x => { const py = y(x); s += `<circle cx="${x - 3}" cy="${py + 1}" r="2.8" fill="#d62d2d"/><circle cx="${x + 3}" cy="${py + 1}" r="2.8" fill="#e8403f"/><circle cx="${x}" cy="${py - 2.5}" r="2.8" fill="#d62d2d"/><circle cx="${x - 1}" cy="${py - 3.4}" r=".9" fill="#fff" opacity=".7"/>`; });
  s += `<circle cx="48" cy="${y(48) + 2}" r="4.6" fill="#f3c93b"/><circle cx="46.5" cy="${y(48) + .6}" r="1.3" fill="#fff" opacity=".75"/><rect x="46.2" y="${y(48) - 3.4}" width="3.6" height="2.6" rx=".8" fill="#9a7a12"/></svg>`;
  return s;
}
function flowersTile(){
  const W = 96, H = 36, y = x => 11 + 3 * Math.sin(2 * Math.PI * x / W);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="M0 11Q24 17 48 11T96 11" fill="none" stroke="#2f6b3a" stroke-width="3" stroke-linecap="round"/>`;
  for (let x = 2, i = 0; x < W; x += 5, i++) {
    const py = y(x), g = i % 2 ? '#3f8f4f' : '#5db06a';
    s += `<ellipse cx="${(x + 3).toFixed(1)}" cy="${(py + 7).toFixed(1)}" rx="2.7" ry="7" transform="rotate(${i % 3 === 0 ? -35 : -18} ${(x + 3).toFixed(1)} ${(py + 7).toFixed(1)})" fill="${g}"/>`;
    s += `<ellipse cx="${(x - 2).toFixed(1)}" cy="${(py - 3.5).toFixed(1)}" rx="2.2" ry="4.6" transform="rotate(28 ${(x - 2).toFixed(1)} ${(py - 3.5).toFixed(1)})" fill="${i % 2 ? '#5db06a' : '#3f8f4f'}"/>`;
  }
  const flower = (x, py, col, r, pr) => {
    let f = '';
    for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180; f += `<circle cx="${(x + r * Math.sin(a)).toFixed(1)}" cy="${(py - r * Math.cos(a)).toFixed(1)}" r="${pr}" fill="${col}" stroke="rgba(120,20,70,.22)" stroke-width=".6"/>`; }
    return f + `<circle cx="${x}" cy="${py.toFixed(1)}" r="${(pr * .62).toFixed(1)}" fill="#ffd23f"/>`;
  };
  [[14, '#ff7eb6'], [48, '#ffffff'], [82, '#ff4f9a']].forEach(([x, c]) => { s += flower(x, y(x), c, 5.2, 4.4); });
  [[31, '#ffc2dd'], [65, '#ffffff']].forEach(([x, c]) => { s += flower(x, y(x), c, 3, 2.6); });
  [6, 22, 40, 56, 74, 90].forEach((x, i) => { s += `<circle cx="${x}" cy="${(y(x) - 6 - (i % 2) * 3).toFixed(1)}" r="1.2" fill="#fff" opacity=".9"/>`; });
  return s + '</svg>';
}
/* São João: um varal de bandeirinhas em arcos (repetido em Themes.java) */
const VARAL = ['#d62828', '#ffd23f', '#2a9d8f', '#3a86ff', '#ff5d8f', '#ff9f1c'];
function varal(w, passo){
  const q = Math.round(passo / 22); let s = '';
  for (let x0 = 0, i = 0; x0 < w; x0 += passo) {
      s += `<path d="M${x0} 1Q${x0 + passo / 2} 55 ${x0 + passo} 1" fill="none" stroke="#8a6a45" stroke-width="1.4"/>`;
      for (let k = 0; k < q; k++, i++) {
        const u = .06 + .88 * (k + .5) / q, a = Math.atan(108 * (1 - 2 * u) / passo) * 180 / Math.PI;
        s += `<g transform="translate(${(x0 + passo * u).toFixed(1)} ${(1 + 108 * u * (1 - u)).toFixed(1)}) rotate(${a.toFixed(1)})"><path class="bd" style="animation-delay:-${((i * .23) % 4.8).toFixed(2)}s" d="M-7 0H7V19L0 13L-7 19Z" fill="${VARAL[i % VARAL.length]}"/></g>`;
      }
  }
  return `<svg width="${w}" height="56">${s}</svg>`;
}
const EDGE_MASK = {
  scallop: ['<svg xmlns="http://www.w3.org/2000/svg" width="30" height="16"><path d="M0 0H30A15 15 0 0 1 0 0Z"/></svg>', '30px 16px', 16],
  zigzag: ['<svg xmlns="http://www.w3.org/2000/svg" width="26" height="12"><path d="M0 0H26L13 12Z"/></svg>', '26px 12px', 12],
  wave: ['<svg xmlns="http://www.w3.org/2000/svg" width="44" height="14"><path d="M0 0H44V7Q33 19 22 7T0 7Z"/></svg>', '44px 14px', 14]
};
function applyDeco(t){
  const box = document.getElementById('drips'); if (!box) return;
  const host = box.parentElement;
  box.querySelectorAll('.deco').forEach(e => e.remove());
  host.querySelectorAll('.deco-top,.deco-edge').forEach(e => e.remove());
  document.querySelectorAll('.fire-corner').forEach(e => e.remove());
  const d = t.deco; if (!d) return;
  if (d.fire) ['l', 'r'].forEach(s => { const f = document.createElement('div'); f.className = 'fire-corner ' + s; f.setAttribute('aria-hidden', 'true'); f.innerHTML = FIRE_SVG; document.body.appendChild(f); });
  if (d.type) {
    const pitch = innerWidth < 700 ? 34 : 44, n = Math.ceil(innerWidth / pitch) + 1, svg = DECO_SVG[d.type], cols = d.colors, size = 15;
    let h = '';
    for (let k = 0; k < n; k++) {
      if (d.every && k % d.every !== 1) continue;
      const hh = d.type === 'lantern' ? 36 + (k % 3) * 8 : DECO_H[k % DECO_H.length];
      h += `<i class="od" style="left:${((k + .5) * pitch).toFixed(1)}px;--h:${hh}px;--s:${d.type === 'lantern' ? 19 : size}px;--c:${cols[k % cols.length]};--sw:${(2.2 + (k % 4) * .5).toFixed(1)}s;--dl:-${((k * .37) % 3).toFixed(2)}s"><u></u>${svg}</i>`;
    }
    const e = document.createElement('div'); e.className = 'deco ' + d.type; e.setAttribute('aria-hidden', 'true'); e.innerHTML = h;
    box.insertBefore(e, box.firstChild);
  }
  if (d.edge) {
    const [svg, size, h] = EDGE_MASK[d.edge], e = document.createElement('div'), m = svgUri(svg);
    e.className = 'deco-edge'; e.setAttribute('aria-hidden', 'true');
    e.style.cssText = `height:${h}px;-webkit-mask:${m} repeat-x 0 0/${size};mask:${m} repeat-x 0 0/${size}`;
    host.appendChild(e);
  }
  if (d.top) {
    const e = document.createElement('div'); e.className = 'deco-top ' + d.top; e.setAttribute('aria-hidden', 'true');
    if (d.top === 'pine') e.style.backgroundImage = svgUri(pineTile());
    if (d.top === 'flowers') e.style.backgroundImage = svgUri(flowersTile());
    if (d.top === 'varal') e.innerHTML = varal(Math.max(innerWidth, screen.width), innerWidth < 700 ? innerWidth / 2 : 300);
    host.appendChild(e);
  }
}
function applyFx(t){
  let box = document.getElementById('fx');
  if (box) box.remove();
  let reduce = false; try { reduce = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
  if (!t.fx || reduce || !document.body) return;
  const f = t.fx, r = (a, b) => a + Math.random() * (b - a);
  box = document.createElement('div'); box.id = 'fx'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < f.n; i++) {
    const s = document.createElement('span');
    s.textContent = f.e[i % f.e.length];
    s.className = 'fxp ' + f.dir;
    s.style.cssText = `left:${r(0, 100).toFixed(1)}%;font-size:${r(f.min, f.max).toFixed(0)}px;animation-duration:${r(f.dur[0], f.dur[1]).toFixed(1)}s;animation-delay:-${r(0, f.dur[1]).toFixed(1)}s;--sw:${r(-40, 40).toFixed(0)}px;opacity:${f.op || .8}`;
    box.appendChild(s);
  }
  document.body.appendChild(box);
}
/* ícone da aba e do atalho: o "D" do logo escorrendo, nas cores do tema (o app usa estes mesmos traços; assets/ = tema padrão) */
const ICON_D = 'M100 36A52 52 0 1 0 100 102L82 88A29 29 0 1 1 82 50Z';
const ICON_DRIP = 'M11 121H92C84 123 77 128 76 136V142A9 9 0 0 1 58 142V136C57 130 53 127 48 127C43 127 39 129 38 133V134A7 7 0 0 1 24 134V133C23 129 18 127 11 127Z';
const ICON_GLOSS = 'M58 20H80C94 21 102 31 104 45V66';
const mix = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('');
function iconPng(t, size, radius){
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), k = size * .68 / 140.5, [bg, ink] = t.cores;
  const luz = g.createLinearGradient(0, 0, size, size);
  luz.addColorStop(0, mix(bg, '#ffffff', .24)); luz.addColorStop(.5, bg); luz.addColorStop(1, mix(bg, '#000000', .16));
  g.fillStyle = luz; g.beginPath();
  if (radius && g.roundRect) g.roundRect(0, 0, size, size, radius); else g.rect(0, 0, size, size);
  g.fill();
  g.translate(size / 2 - 59.5 * k, size / 2 - 78 * k); g.scale(k, k);
  g.fillStyle = ink; g.fill(new Path2D(ICON_D), 'evenodd'); g.fill(new Path2D(ICON_DRIP));
  const claro = parseInt(ink.slice(1, 3), 16) > 128;
  g.strokeStyle = claro ? bg : '#ffffff'; g.globalAlpha = .55; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(new Path2D(ICON_GLOSS));
  return c.toDataURL('image/png');
}
function applyIcon(t){
  [['link[rel="icon"]', 64, 14], ['link[rel="apple-touch-icon"]', 180, 0]].forEach(([sel, size, radius]) => {
    const l = document.querySelector(sel); if (!l) return;
    const href = iconPng(t, size, radius);
    if (l.getAttribute('href') !== href) l.setAttribute('href', href);
  });
}
function applyPromo(id){
  const t = THEMES.find(x => x.id === id) || THEMES[0];
  const r = document.documentElement;
  if (t.id === 'padrao') r.removeAttribute('data-promo'); else r.dataset.promo = t.id;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.cores[0];
  const b = document.getElementById('promobar');
  if (b) { b.textContent = ''; b.hidden = !t.titulo; }
  const pc = document.getElementById('promocard');
  if (pc) {
    pc.hidden = !t.titulo;
    if (t.titulo) pc.innerHTML = `<span class="pc-ic" aria-hidden="true">${t.emoji}</span><div><b>${t.titulo}</b><span class="pc-t">${t.texto}</span></div>${t.deco && t.deco.fire ? `<span class="pc-fire" aria-hidden="true">${FIRE_SVG}</span>` : ''}`;
  }
  applyIcon(t);
  applyDeco(t);
  applyFx(t);
}
/* troca de tema com a página aberta: a cor nova desce escorrendo, mostra o nome e sobe já com o visual novo */
let swapT;
function swapPromo(id){
  const t = THEMES.find(x => x.id === id) || THEMES[0];
  document.querySelectorAll('.swap').forEach(e => e.remove()); clearTimeout(swapT);
  if (document.hidden || !document.body.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return applyPromo(t.id);
  const el = document.createElement('div');
  el.className = 'swap'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `--c:${t.cores[0]};--ink:${t.cores[1]}`;
  el.innerHTML = `<b>${t.titulo || 'Casa do Sabor'}</b>`;
  document.body.appendChild(el);
  const fora = 'translateY(calc(-100% - 90px))', ease = 'cubic-bezier(.6,0,.2,1)';
  el.animate([{transform: fora, easing: ease}, {transform: 'none', offset: .32}, {transform: 'none', offset: .68, easing: ease}, {transform: fora}],
    {duration: 1900, fill: 'both'}).onfinish = () => el.remove();
  el.firstChild.animate([{opacity: 0, transform: 'scale(.8)'}, {opacity: 1, transform: 'none'}], {duration: 380, delay: 520, fill: 'both', easing: 'cubic-bezier(.2,1.4,.4,1)'});
  swapT = setTimeout(applyPromo, 700, t.id);
}
function setPromo(id){
  const mudou = id !== getPromo();
  try { localStorage.setItem(PROMO_KEY, id); } catch (e) {}
  if (mudou) swapPromo(id); else applyPromo(id);
}
applyPromo(getPromo());
document.addEventListener('DOMContentLoaded', () => applyPromo(getPromo()));
window.addEventListener('storage', e => { if (e.key === PROMO_KEY) swapPromo(getPromo()); });
