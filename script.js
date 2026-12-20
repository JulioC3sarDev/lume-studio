const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Textos gerais
$("#logo-nome").textContent = SITE.nome;
$("#slogan").textContent = SITE.slogan;
$("#descricao").textContent = SITE.descricao;
$("#copy").textContent = `© ${new Date().getFullYear()} ${SITE.nome}. Todos os direitos reservados.`;
document.title = `${SITE.nome} | ${SITE.slogan}`;

$("#stats").innerHTML = SITE.stats
  .map((s) => `<div class="glass"><dt>${esc(s.valor)}</dt><dd>${esc(s.rotulo)}</dd></div>`)
  .join("");

$("#servicos-lista").innerHTML = SITE.servicos
  .map((s, i) => `<article class="service glass"><span class="num">0${i + 1}</span><h3>${esc(s.titulo)}</h3><p>${esc(s.texto)}</p></article>`)
  .join("");

// Contato
const msg = encodeURIComponent("Olá! Vi o portfólio de vocês e gostaria de um orçamento.");
$("#btn-whats").href = `https://wa.me/${SITE.whatsapp}?text=${msg}`;
$("#btn-email").href = `mailto:${SITE.email}?subject=Orçamento`;
$("#social").innerHTML = [["Instagram", SITE.instagram], ["GitHub", SITE.github], ["LinkedIn", SITE.linkedin]]
  .filter(([, url]) => url)
  .map(([nome, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${nome}</a>`)
  .join("");

// Projetos
const ICONES = {
  restaurante: `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 8v14a5 5 0 0 0 10 0V8M25 8v48M44 56V8c-6 4-9 12-9 22 0 4 3 6 9 6"/></svg>`,
  igreja: `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 4v12M26 9h12M32 16 14 30v26h36V30L32 16ZM26 56V42a6 6 0 0 1 12 0v14M14 30 6 36v20M50 30l8 6v20"/></svg>`,
  barbearia: `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="48" r="7"/><circle cx="16" cy="16" r="7"/><path d="M22 20 54 46M22 44 54 18"/></svg>`,
};

function card(p, i) {
  const media = ICONES[p.icone] || "";
  const lista = (p.destaques || []).map((d) => `<li>${esc(d)}</li>`).join("");
  const botao = p.link
    ? `<a class="btn btn-ghost" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.botao || "Ver o site no ar")}</a>`
    : "";
  const orcamento = `<a class="btn" href="#contato">${p.link ? "Quero um assim" : esc(p.botao || "Pedir orçamento")}</a>`;
  return `
  <article class="projeto glass${i % 2 ? " inverso" : ""}" style="--c:${esc(p.cor || "#ffc60a")}">
    ${p.link ? `
    <a class="vitrine" href="${esc(p.link)}" target="_blank" rel="noopener" aria-label="Abrir o exemplo: ${esc(p.titulo)}">
      <span class="num-proj" aria-hidden="true">0${i + 1}</span>
      <div class="janela" aria-hidden="true">
        <div class="janela-topo"><i></i><i></i><i></i><span>${esc(p.endereco || "seusite.com.br")}</span></div>
        <div class="tela"><iframe src="${esc(p.link)}" title="" loading="lazy" tabindex="-1" sandbox="allow-scripts allow-same-origin"></iframe></div>
      </div>
      <div class="celular" aria-hidden="true">
        <div class="tela-cel"><iframe src="${esc(p.link)}" title="" loading="lazy" tabindex="-1" sandbox="allow-scripts allow-same-origin"></iframe></div>
      </div>
      <span class="ver">Abrir o exemplo ↗</span>
    </a>` : `
    <div class="vitrine">
      <span class="num-proj">0${i + 1}</span>
      <div class="aparelho">${media}</div>
    </div>`}
    <div class="info">
      <span class="cat">${esc(p.categoria)}${p.cliente ? " · " + esc(p.cliente) : ""}</span>
      <h3>${esc(p.titulo)}</h3>
      <p class="desc">${esc(p.descricao)}</p>
      <ul class="lista">${lista}</ul>
      <div class="acoes">${orcamento}${botao}</div>
    </div>
  </article>`;
}

// As prévias são os próprios exemplos; a abertura do restaurante não deve cobrir a prévia
try { sessionStorage.setItem("casa-intro", "1"); } catch (e) {}
$("#grid").innerHTML = PROJETOS.map(card).join("");

// Encolhe cada exemplo para caber na moldura (computador 1280 px, celular 390 px de largura)
const ajustar = (el, base) => { const k = el.clientWidth / base; el.firstElementChild.style.transform = `scale(${k})`; el.style.setProperty("--h", `${el.firstElementChild.offsetHeight * k}px`); };
const molduras = [];
document.querySelectorAll(".tela").forEach((el) => molduras.push([el, 1280]));
document.querySelectorAll(".tela-cel").forEach((el) => molduras.push([el, 390]));
const obs = new ResizeObserver(() => molduras.forEach(([el, base]) => ajustar(el, base)));
molduras.forEach(([el]) => obs.observe(el));

// Brilho do fundo acompanha o mouse (só onde existe mouse)
if (matchMedia("(hover: hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const luz = document.querySelector(".bg");
  let raf = 0, px = 50, py = 30;
  addEventListener("pointermove", (e) => {
    px = (e.clientX / innerWidth) * 100; py = (e.clientY / innerHeight) * 100;
    if (!raf) raf = requestAnimationFrame(() => { luz.style.setProperty("--mx", px + "%"); luz.style.setProperty("--my", py + "%"); raf = 0; });
  }, { passive: true });
}
