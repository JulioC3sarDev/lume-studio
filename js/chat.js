/* Assistente de contato do Lume Studio.
   Funciona sozinho no navegador: conduz a conversa em perguntas simples e,
   no fim, monta o resumo do pedido e envia pelo WhatsApp ou e-mail. */
(function () {
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; };

  const usaIA = () => !!(SITE.chatIA && /^https:\/\//.test(SITE.chatIA));
  const botao = el("button", "chat-abrir glass");
  botao.type = "button";
  botao.setAttribute("aria-label", "Abrir conversa com o Lume Studio");
  botao.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg><span class="chat-ponto"></span>';

  const janela = el("section", "chat glass");
  janela.setAttribute("role", "dialog");
  janela.setAttribute("aria-label", "Conversa com o Lume Studio");
  janela.hidden = true;
  janela.innerHTML =
    '<header class="chat-topo"><div class="chat-av" aria-hidden="true"><svg viewBox="-4 -2 116 118" fill="none" aria-hidden="true"><defs><linearGradient id="ch-b" x1="10" y1="0" x2="40" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#dfe4f7"/></linearGradient><linearGradient id="ch-y" x1="30" y1="58" x2="90" y2="112" gradientUnits="userSpaceOnUse"><stop stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a21c"/></linearGradient></defs><path d="M46 0Q50 0 50 5V50Q50 56 45 61L21 89Q17 98 11 98Q3 97 1 87L0 42Q0 14 38 1Q42 0 46 0Z" fill="url(#ch-b)"/><path d="M16 108Q12 106 15 102L47 62Q50 58 56 58H99Q108 58 107 68Q104 92 76 106Q62 112 44 111Z" fill="url(#ch-y)"/></svg></div><div><b>Lume Studio</b><small>' + (usaIA() ? "Assistente com IA · pode errar" : "Resposta na hora") + '</small></div>' +
    '<button type="button" class="chat-fechar" aria-label="Fechar conversa">×</button></header>' +
    '<div class="chat-msgs" id="chat-msgs" aria-live="polite"></div>' +
    '<div class="chat-opcoes" id="chat-opcoes"></div>' +
    '<form class="chat-form" id="chat-form"><input id="chat-in" type="text" autocomplete="off" placeholder="Escreva sua mensagem" maxlength="400" aria-label="Sua mensagem"><button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>';

  const dica = el("div", "chat-dica", "Posso ajudar? 👋"); dica.hidden = true; dica.setAttribute("aria-hidden", "true");
  document.body.append(botao, dica, janela);
  // convite discreto, uma vez por visita, só se a conversa ainda não foi aberta
  const toque = matchMedia("(hover: none)").matches; // celular/tablet: não abre o teclado sozinho
  let dicaVista = false; try { dicaVista = sessionStorage.getItem("chat-dica") === "1"; } catch (e) {}
  if (!dicaVista) setTimeout(() => { if (janela.hidden) { dica.hidden = false; try { sessionStorage.setItem("chat-dica", "1"); } catch (e) {} setTimeout(() => (dica.hidden = true), 7000); } }, 6000);
  const msgs = janela.querySelector("#chat-msgs"), ops = janela.querySelector("#chat-opcoes"),
        form = janela.querySelector("#chat-form"), inp = janela.querySelector("#chat-in");

  const dados = { nome: "", tipo: "", precisa: "" };
  let etapa = "inicio", iniciou = false, ocupado = false;
  const hist = []; // últimas mensagens, enviadas à IA para ela lembrar da conversa

  function rolar() { msgs.scrollTop = msgs.scrollHeight; requestAnimationFrame(() => { msgs.scrollTop = msgs.scrollHeight; }); }
  // Quando os botões de resposta mudam de tamanho, a área de mensagens encolhe: mantém o fim da conversa à vista
  if (window.ResizeObserver) new ResizeObserver(() => { msgs.scrollTop = msgs.scrollHeight; }).observe(msgs);
  function pontos() { const d = el("div", "msg bot digitando"); d.setAttribute("aria-label", "Digitando"); d.append(el("i"), el("i"), el("i")); return d; }
  function bot(texto, depois) {
    const digitando = pontos();
    msgs.appendChild(digitando); rolar();
    setTimeout(() => {
      digitando.remove();
      const m = el("div", "msg bot"); m.textContent = texto; msgs.appendChild(m); rolar(); hist.push({ de: "bot", texto });
      if (depois) depois();
    }, 550);
  }
  function eu(texto) { msgs.appendChild(el("div", "msg eu", texto)); rolar(); hist.push({ de: "eu", texto }); }
  function opcoes(lista) {
    ops.textContent = "";
    lista.forEach(([rotulo, fn], k) => {
      const b = el("button", "chat-op" + (k === 0 ? " chat-op--principal" : ""), rotulo); b.type = "button";
      b.onclick = () => { eu(rotulo); ops.textContent = ""; fn(rotulo); };
      ops.appendChild(b);
    });
  }
  function link(rotulo, href, extra) {
    const a = el("a", "chat-op chat-op--forte", rotulo); a.href = href; a.target = "_blank"; a.rel = "noopener";
    if (extra) a.classList.add(extra); return a;
  }

  const MENU = () => opcoes([
    ["Quero um site", comecarPedido],
    ["Ver exemplos", exemplos],
    ["Quanto custa?", preco],
    ["Falar com uma pessoa", humano],
  ]);

  function inicio() {
    etapa = "inicio";
    bot("Oi! 👋 Eu sou o assistente do " + SITE.nome + ". Fazemos sites para restaurantes, igrejas, barbearias, studios de manicure e outros negócios. Como posso ajudar?" + (usaIA() ? " (Respondo com inteligência artificial; não envie senhas nem dados pessoais sensíveis.)" : ""), MENU);
  }
  function exemplos() {
    bot("Temos quatro sites de exemplo para você ver funcionando: restaurante, igreja, barbearia e manicure.", () => {
      ops.textContent = "";
      [["Restaurante", "demos/restaurante/index.html"], ["Igreja", "demos/igreja/index.html"], ["Barbearia", "demos/barbearia/index.html"], ["Manicure", "demos/manicure/index.html"]]
        .forEach(([r, h]) => ops.appendChild(link(r, h)));
      const b = el("button", "chat-op", "Quero um assim"); b.type = "button";
      b.onclick = () => { eu("Quero um assim"); ops.textContent = ""; comecarPedido(); };
      ops.appendChild(b);
    });
  }
  function preco() {
    bot("Cada projeto é feito sob medida, então o valor depende do que você precisa. Conte um pouco do seu negócio e enviamos uma proposta, sem compromisso.", () =>
      opcoes([["Pedir proposta", comecarPedido], ["Voltar", () => bot("Claro! Em que mais posso ajudar?", MENU)]]));
  }
  function humano() {
    bot("Perfeito! Você pode falar direto com a gente:", () => {
      ops.textContent = "";
      ops.appendChild(link("Abrir WhatsApp", "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent("Olá! Vim pelo site do " + SITE.nome + "."), "chat-op--zap"));
      ops.appendChild(link("Enviar e-mail", "mailto:" + SITE.email));
    });
  }

  function comecarPedido() {
    etapa = "nome";
    bot("Ótimo! Vou fazer algumas perguntas rápidas. Qual é o seu nome?");
    inp.focus();
  }
  function perguntarTipo() {
    etapa = "tipo";
    bot("Prazer, " + dados.nome + "! Qual é o seu tipo de negócio?", () => {
      opcoes(["Restaurante", "Igreja", "Barbearia", "Outro"].map((t) => [t, (r) => { dados.tipo = r; perguntarNecessidade(); }]));
    });
  }
  function perguntarNecessidade() {
    etapa = "precisa";
    bot("E o que você gostaria de ter? Por exemplo: cardápio com pedidos, agenda de horários, site com vídeos...");
    inp.focus();
  }
  function resumo() {
    etapa = "fim";
    const negocio = dados.tipo === "Outro" ? "Outro tipo de negócio" : dados.tipo;
    const linhas = (neg) => [
      "Olá, " + SITE.nome + "! 👋",
      "Vim pelo site de vocês e gostaria de um orçamento.",
      "",
      neg("Nome") + ": " + dados.nome,
      neg("Negócio") + ": " + negocio,
      neg("O que preciso") + ": " + dados.precisa,
      "",
      "Podemos conversar?",
    ].join("\n");
    const zap = linhas((t) => "*" + t + "*"), email = linhas((t) => t);
    bot("Anotado! Veja como a sua mensagem vai ficar:\n\n• Nome: " + dados.nome + "\n• Negócio: " + negocio + "\n• Preciso de: " + dados.precisa + "\n\nÉ só enviar para a nossa equipe, que responde o mais rápido possível.", () => {
      ops.textContent = "";
      ops.appendChild(link("Enviar pelo WhatsApp", "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(zap), "chat-op--zap"));
      ops.appendChild(link("Enviar por e-mail", "mailto:" + SITE.email + "?subject=" + encodeURIComponent("Orçamento de site: " + negocio) + "&body=" + encodeURIComponent(email)));
    });
  }

  /* Pergunta digitada → Gemini (pelo servidor). Se falhar, usa as respostas prontas. */
  async function perguntarIA(t) {
    ocupado = true; form.classList.add("ocupado");
    const digitando = pontos();
    msgs.appendChild(digitando); rolar();
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(SITE.chatIA, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ mensagens: hist.slice(-10) }) });
      if (!r.ok) throw new Error("ia");
      const d = await r.json();
      if (!d.resposta) throw new Error("vazio");
      digitando.remove();
      const m = el("div", "msg bot"); m.textContent = d.resposta; msgs.appendChild(m); rolar(); hist.push({ de: "bot", texto: d.resposta });
      if (d.acao === "pedir_orcamento") opcoes([["Pedir proposta", comecarPedido], ["Voltar", () => bot("Em que mais posso ajudar?", MENU)]]);
      else if (d.acao === "falar_com_pessoa") humano();
      else if (d.acao === "ver_exemplos") exemplos();
      else MENU();
    } catch (e) {
      digitando.remove();
      respostaPronta(t);
    } finally {
      clearTimeout(timer); ocupado = false; form.classList.remove("ocupado"); if (!toque) inp.focus();
    }
  }
  function responderLivre(t) { return usaIA() ? perguntarIA(t) : respostaPronta(t); }

  /* Respostas prontas para perguntas digitadas */
  function respostaPronta(t) {
    const x = t.toLowerCase();
    const tem = (...p) => p.some((w) => x.includes(w));
    if (tem("preço", "preco", "valor", "custa", "orçamento", "orcamento")) return preco();
    if (tem("prazo", "demora", "quanto tempo")) return bot("O prazo depende do tamanho do projeto. Na proposta já informamos a data de entrega.", () => opcoes([["Pedir proposta", comecarPedido], ["Voltar", () => bot("Em que mais posso ajudar?", MENU)]]));
    if (tem("app", "aplicativo")) return bot("Por enquanto fazemos sites, que funcionam muito bem no celular e no computador. Aplicativos para baixar na loja ainda não fazemos.", () => opcoes([["Quero um site", comecarPedido], ["Voltar", () => bot("Em que mais posso ajudar?", MENU)]]));
    if (tem("exemplo", "portfólio", "portfolio", "trabalhos", "projeto")) return exemplos();
    if (tem("whats", "telefone", "contato", "falar", "humano", "pessoa", "atendente")) return humano();
    if (tem("oi", "olá", "ola", "bom dia", "boa tarde", "boa noite")) return bot("Oi! Como posso ajudar?", MENU);
    bot("Não tenho certeza se entendi, mas posso te ajudar com estas opções:", MENU);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = inp.value.trim(); if (!t || ocupado) return;
    inp.value = ""; eu(t); ops.textContent = "";
    if (etapa === "nome") { dados.nome = t.slice(0, 60); perguntarTipo(); }
    else if (etapa === "tipo") { dados.tipo = t.slice(0, 60); perguntarNecessidade(); }
    else if (etapa === "precisa") { dados.precisa = t.slice(0, 400); resumo(); }
    else responderLivre(t);
  });

  function abrir() {
    if (fechando) { clearTimeout(fechando); fechando = 0; janela.classList.remove("fechando"); }
    janela.hidden = false; dica.hidden = true; botao.classList.add("aberto");
    botao.querySelector(".chat-ponto").hidden = true;
    if (!iniciou) { iniciou = true; inicio(); }
    document.documentElement.classList.add("chat-aberto");
    if (!toque) inp.focus();
  }
  let fechando = 0;
  function fechar() {
    if (janela.hidden || fechando) return;
    botao.classList.remove("aberto"); document.documentElement.classList.remove("chat-aberto"); botao.focus();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { janela.hidden = true; return; }
    janela.classList.add("fechando");
    fechando = setTimeout(() => { janela.hidden = true; janela.classList.remove("fechando"); fechando = 0; }, 300);
  }

  /* Celular: a janela acompanha a área visível (com o teclado aberto) */
  const vv = window.visualViewport;
  if (vv) {
    const ajustar = () => { janela.style.setProperty("--vt", vv.offsetTop + "px"); janela.style.setProperty("--vh", vv.height + "px"); };
    vv.addEventListener("resize", ajustar); vv.addEventListener("scroll", ajustar); ajustar();
  }
  botao.addEventListener("click", () => (janela.hidden || fechando ? abrir() : fechar()));
  janela.querySelector(".chat-fechar").addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !janela.hidden) fechar(); });

  /* os botões "Orçamento" e "Falar com a gente" também abrem a conversa */
  document.querySelectorAll('a[href="#contato"].btn, a[href="#contato"].btn-ghost').forEach((a) => {
    if (a.id === "btn-email" || a.id === "btn-whats") return;
    a.addEventListener("click", (e) => { if (a.closest(".projeto, .nav, .hero")) { e.preventDefault(); abrir(); } });
  });
})();
