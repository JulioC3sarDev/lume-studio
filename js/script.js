const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Textos gerais
// Primeira palavra do nome (Lume) em amarelo, o resto em branco
const [primeira, ...resto] = SITE.nome.split(" ");
// O "L" do nome é o símbolo da logo; o resto ("ume Studio") é texto
const comL = /^L/i.test(primeira) && primeira.length > 1;
const simboloL = `<svg class="logo-l" viewBox="0 0 108 114" fill="none" aria-hidden="true"><defs><linearGradient id="nv-b" x1="10" y1="0" x2="40" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#fff"/><stop offset="1" stop-color="#dfe4f7"/></linearGradient><linearGradient id="nv-y" x1="30" y1="58" x2="90" y2="112" gradientUnits="userSpaceOnUse"><stop stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a21c"/></linearGradient></defs><path d="M46 0Q50 0 50 5V50Q50 56 45 61L21 89Q17 98 11 98Q3 97 1 87L0 42Q0 14 38 1Q42 0 46 0Z" fill="url(#nv-b)"/><path d="M16 108Q12 106 15 102L47 62Q50 58 56 58H99Q108 58 107 68Q104 92 76 106Q62 112 44 111Z" fill="url(#nv-y)"/></svg>`;
$("#logo-nome").innerHTML = comL
  ? `${simboloL}<span class="lume">${esc(primeira.slice(1))}</span>${resto.length ? " " + esc(resto.join(" ")) : ""}`
  : `<span class="lume">${esc(primeira)}</span>${resto.length ? " " + esc(resto.join(" ")) : ""}`;
$("#slogan").textContent = SITE.slogan;
$("#descricao").textContent = SITE.descricao;
$("#copy").textContent = `© ${new Date().getFullYear()} ${SITE.nome}. Todos os direitos reservados.`;
document.title = SITE.nome;

$("#stats").innerHTML = SITE.stats
  .map((s) => `<div class="glass"><dt>${esc(s.valor)}</dt><dd>${esc(s.rotulo)}</dd></div>`)
  .join("");

$("#servicos-lista").innerHTML = SITE.servicos
  .map((s, i) => `<article class="service glass"><span class="num">0${i + 1}</span><h3>${esc(s.titulo)}</h3><p>${esc(s.texto)}</p></article>`)
  .join("");

// Contato
const msg = encodeURIComponent("Olá, " + SITE.nome + "! Vi o portfólio de vocês e gostaria de um orçamento para o meu site. Podemos conversar?");
$("#btn-whats").href = `https://wa.me/${SITE.whatsapp}?text=${msg}`;
$("#btn-email").href = `mailto:${SITE.email}?subject=Orçamento`;
if (!matchMedia("(hover: none)").matches) { // computador: abre o Gmail (mailto não funciona sem programa de e-mail)
  const e = $("#btn-email"); e.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE.email)}&su=Or%C3%A7amento`; e.target = "_blank"; e.rel = "noopener";
}
$("#social").innerHTML = [["Instagram", SITE.instagram], ["GitHub", SITE.github], ["LinkedIn", SITE.linkedin]]
  .filter(([, url]) => url)
  .map(([nome, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${nome}</a>`)
  .join("");

// Projetos
const ICONES = {
  restaurante: `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 8v14a5 5 0 0 0 10 0V8M25 8v48M44 56V8c-6 4-9 12-9 22 0 4 3 6 9 6"/></svg>`,
  igreja: `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 4v12M26 9h12M32 16 14 30v26h36V30L32 16ZM26 56V42a6 6 0 0 1 12 0v14M14 30 6 36v20M50 30l8 6v20"/></svg>`,
  manicure: `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="19" y="30" width="26" height="26" rx="7"/><path d="M26 30v-6h12v6M29 24V8h6v16"/><path d="M26 42h12"/></svg>`,
  barbearia: `<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="48" r="7"/><circle cx="16" cy="16" r="7"/><path d="M22 20 54 46M22 44 54 18"/></svg>`,
};

function card(p, i) {
  const media = ICONES[p.icone] || "";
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
        <div class="tela"><img src="img/previas/${esc(p.previa)}-pc.jpg" alt="" width="960" height="600" loading="lazy" decoding="async"></div>
      </div>
      <div class="celular" aria-hidden="true">
        <div class="tela-cel"><img src="img/previas/${esc(p.previa)}-cel.jpg" alt="" width="320" height="656" loading="lazy" decoding="async"></div>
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
      <div class="acoes">${orcamento}${botao}</div>
    </div>
  </article>`;
}

$("#grid").innerHTML = PROJETOS.map(card).join("");

// Brilho que acompanha o mouse (só com mouse e sem "menos movimento")
if (matchMedia("(hover: hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const luz = document.querySelector(".bg");
  let raf = 0, px = 50, py = 30;
  addEventListener("pointermove", (e) => {
    px = (e.clientX / innerWidth) * 100; py = (e.clientY / innerHeight) * 100;
    if (!raf) raf = requestAnimationFrame(() => { luz.style.setProperty("--mx", px + "%"); luz.style.setProperty("--my", py + "%"); raf = 0; });
  }, { passive: true });
}

// Movimento: a barra do topo ganha corpo ao rolar e os exemplos inclinam na direção do mouse
(function () {
  const nav = document.querySelector(".nav");
  let rolou = false;
  const marca = () => { const r = scrollY > 24; if (r !== rolou) { rolou = r; nav.classList.toggle("rolou", r); } };
  addEventListener("scroll", marca, { passive: true }); marca();

  // Menu do celular: abre e fecha com o botão, ao escolher um item, com Esc ou ao tocar fora
  const botaoMenu = nav.querySelector(".menu-btn");
  const menu = (abrir) => { nav.classList.toggle("aberto", abrir); document.documentElement.classList.toggle("menu-aberto", abrir); if (abrir) nav.classList.remove("esconde"); botaoMenu.setAttribute("aria-expanded", String(abrir)); botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu"); };
  botaoMenu.addEventListener("click", () => menu(!nav.classList.contains("aberto")));
  nav.querySelectorAll("#menu a").forEach((a) => a.addEventListener("click", () => menu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) menu(false); });
  matchMedia("(min-width: 701px)").addEventListener("change", () => menu(false));
  // Celular: a barra some ao rolar para baixo e volta ao rolar para cima (sobra mais tela para o conteúdo)
  const pequeno = matchMedia("(max-width: 700px)");
  let ultimo = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    if (!pequeno.matches || nav.classList.contains("aberto")) { nav.classList.remove("esconde"); ultimo = y; return; }
    if (y > ultimo + 6 && y > 120) nav.classList.add("esconde");
    else if (y < ultimo - 6 || y < 60) nav.classList.remove("esconde");
    ultimo = y;
  }, { passive: true });

  // Marca no menu a seção que está na tela
  if ("IntersectionObserver" in window) {
    const links = [...nav.querySelectorAll("#menu a")];
    const alvo = new Map(links.map((a) => [document.querySelector(a.getAttribute("href")), a]));
    const io = new IntersectionObserver((lista) => lista.forEach(({ target, isIntersecting }) => {
      const a = alvo.get(target); if (!a) return;
      if (isIntersecting) { links.forEach((l) => l.removeAttribute("aria-current")); a.setAttribute("aria-current", "true"); }
      else if (a.getAttribute("aria-current")) a.removeAttribute("aria-current");
    }), { rootMargin: "-35% 0px -55% 0px" });
    alvo.forEach((_, sec) => sec && io.observe(sec));
  }


  if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
  document.querySelectorAll(".projeto").forEach((card) => {
    const v = card.querySelector("a.vitrine");
    if (!v) return;
    let r = null;
    v.addEventListener("pointerenter", () => { r = v.getBoundingClientRect(); });
    v.addEventListener("pointermove", (e) => {
      if (!r) r = v.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--ry", (x * 10).toFixed(2));
      card.style.setProperty("--rx", (-y * 8).toFixed(2));
    });
    addEventListener("scroll", () => { r = null; }, { passive: true });
    v.addEventListener("pointerleave", () => { r = null; card.style.setProperty("--ry", 0); card.style.setProperty("--rx", 0); });
  });
})();
