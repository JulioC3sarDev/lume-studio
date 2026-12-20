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
    '<header class="chat-topo"><div class="chat-av" aria-hidden="true"><svg viewBox="-4 -2 116 118" fill="none" aria-hidden="true"><defs><linearGradient id="ch-b" x1="10" y1="0" x2="40" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#dfe4f7"/></linearGradient><linearGradient id="ch-y" x1="30" y1="58" x2="90" y2="112" gradientUnits="userSpaceOnUse"><stop stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a21c"/></linearGradient></defs><path d="M46 0Q50 0 50 5V50Q50 56 45 61L21 89Q17 98 11 98Q3 97 1 87L0 42Q0 14 38 1Q42 0 46 0Z" fill="url(#ch-b)"/><path d="M16 108Q12 106 15 102L47 62Q50 58 56 58H99Q108 58 107 68Q104 92 76 106Q62 112 44 111Z" fill="url(#ch-y)"/></svg></div><div><b>Lume Studio</b><small>' + (usaIA() ? "Assistente com IA" : "Resposta na hora") + '</small></div>' +
    '<button type="button" class="chat-fechar" aria-label="Fechar conversa"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></header>' +
    '<div class="chat-msgs" id="chat-msgs" aria-live="polite"></div>' +
    '<form class="chat-form" id="chat-form"><input id="chat-in" type="text" autocomplete="off" placeholder="Escreva sua mensagem" maxlength="400" aria-label="Sua mensagem"><button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>' +
    (usaIA() ? '<p class="chat-aviso">As respostas são geradas por IA e podem errar. Não envie senhas nem dados pessoais sensíveis.</p>' : "");

  const dica = el("div", "chat-dica", "Posso ajudar? 👋"); dica.hidden = true; dica.setAttribute("aria-hidden", "true");
  document.body.append(botao, dica, janela);
  // convite discreto, uma vez por visita, só se a conversa ainda não foi aberta
  const toque = matchMedia("(hover: none)").matches; // celular/tablet: não abre o teclado sozinho
  let dicaVista = false; try { dicaVista = sessionStorage.getItem("chat-dica") === "1"; } catch (e) {}
  if (!dicaVista) setTimeout(() => { if (janela.hidden) { dica.hidden = false; try { sessionStorage.setItem("chat-dica", "1"); } catch (e) {} setTimeout(() => (dica.hidden = true), 7000); } }, 6000);
  const msgs = janela.querySelector("#chat-msgs"), ops = el("div", "chat-opcoes"),
        form = janela.querySelector("#chat-form"), inp = janela.querySelector("#chat-in");

  msgs.appendChild(ops); // os botões de resposta ficam dentro da conversa, logo abaixo da última mensagem (nada pula quando eles aparecem)
  const novaMsg = (no) => msgs.insertBefore(no, ops);
  new MutationObserver(() => rolar()).observe(ops, { childList: true });

  const dados = { nome: "", tipo: "", precisa: "", telefone: "", email: "" };
  let etapa = "inicio", iniciou = false, ocupado = false, gen = 0; // gen muda quando a conversa é reiniciada: respostas atrasadas da conversa antiga são descartadas
  const hist = []; // últimas mensagens, enviadas à IA para ela lembrar da conversa

  function rolar() { msgs.scrollTop = msgs.scrollHeight; requestAnimationFrame(() => { msgs.scrollTop = msgs.scrollHeight; }); }
  // Quando os botões de resposta mudam de tamanho, a área de mensagens encolhe: mantém o fim da conversa à vista
  if (window.ResizeObserver) new ResizeObserver(() => { msgs.scrollTop = msgs.scrollHeight; }).observe(msgs);
  function pontos() { const d = el("div", "msg bot digitando"); d.setAttribute("aria-label", "Digitando"); d.append(el("i"), el("i"), el("i")); return d; }
  function bot(texto, depois) {
    const digitando = pontos(), g = gen;
    novaMsg(digitando); rolar();
    // quanto maior o texto, mais tempo "digitando"; a bolinha dá lugar à mensagem, que entra animada
    setTimeout(() => {
      if (g !== gen) { digitando.remove(); return; }
      const m = el("div", "msg bot", texto); digitando.replaceWith(m); rolar(); hist.push({ de: "bot", texto }); // nova bolha: entra com a animação "sobe"
      if (depois) setTimeout(() => { if (g === gen) depois(); }, 180);
    }, Math.min(1100, 380 + texto.length * 7));
  }
  function eu(texto) { novaMsg(el("div", "msg eu", texto)); rolar(); hist.push({ de: "eu", texto }); }
  function opcoes(lista) {
    ops.textContent = "";
    lista.forEach(([rotulo, fn, destaque]) => {
      const b = el("button", "chat-op" + (destaque ? " chat-op--principal" : ""), rotulo); b.type = "button";
      b.onclick = () => { eu(rotulo); ops.textContent = ""; fn(rotulo); };
      ops.appendChild(b);
    });
  }
  // E-mail: no celular abre o app de e-mail; no computador abre o Gmail já preenchido (mailto não funciona sem programa de e-mail instalado)
  function emailLink(rotulo, assunto, corpo) {
    const q = (assunto ? "&su=" + encodeURIComponent(assunto) : "") + (corpo ? "&body=" + encodeURIComponent(corpo) : "");
    const a = el("a", "chat-op chat-op--forte", rotulo);
    a.href = "mailto:" + SITE.email + "?" + q.slice(1).replace("su=", "subject=");
    if (!toque) {
      a.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(SITE.email) + q;
      a.target = "_blank"; a.rel = "noopener";
    }
    return a;
  }
  // Texto do pedido (WhatsApp e e-mail). neg = como destacar os rótulos. Telefone e e-mail só entram se a pessoa informou.
  // Sem emoji de propósito: no WhatsApp para computador ele aparece como "�"
  function montar(neg) {
    const l = [
      neg("Novo pedido de orçamento"),
      "Vim pelo site do " + SITE.nome + ".",
      "",
      "• " + neg("Cliente:") + " " + dados.nome,
      "• " + neg("Negócio:") + " " + dados.tipo,
      "• " + neg("O que preciso:") + " " + dados.precisa,
    ];
    if (dados.telefone) l.push("• " + neg("Telefone:") + " " + dados.telefone);
    if (dados.email) l.push("• " + neg("E-mail:") + " " + dados.email);
    return l.join("\n");
  }
  const negrito = (t) => "*" + t + "*", simples = (t) => t;
  // Envio direto: o pedido vai para o e-mail do estúdio sem sair do chat (precisa de SITE.emailEnvio; sem ele, abre o e-mail como antes).
  // Antes de enviar, o chat pergunta telefone e e-mail, os dois opcionais.
  function enviarPedido(rotulo, assunto) {
    if (!SITE.emailEnvio) return emailLink(rotulo, assunto, montar(simples));
    const b = el("button", "chat-op chat-op--forte", rotulo); b.type = "button";
    b.onclick = () => { eu(rotulo); ops.textContent = ""; perguntarTelefone(); };
    return b;
  }
  function perguntarTelefone() {
    etapa = "telefone";
    bot("Quer deixar um WhatsApp ou telefone para a gente te responder? É opcional e usamos só para responder ao seu pedido.", () => {
      opcoes([["Pular", perguntarEmail]]);
      if (!toque) inp.focus();
    });
  }
  function perguntarEmail() {
    etapa = "email";
    bot("E o seu e-mail? Também é opcional.", () => {
      opcoes([["Pular", enviarEmail]]);
      if (!toque) inp.focus();
    });
  }
  async function enviarEmail() {
    etapa = "fim";
    const g = gen, assunto = "Orçamento de site: " + dados.tipo, corpo = montar(simples);
    let ok = false;
    try {
      const r = await fetch(SITE.emailEnvio, {
        method: "POST",
        // sem cabeçalhos extras de propósito: assim o navegador não faz a checagem prévia, que o Google não aceita
        body: JSON.stringify({ _subject: assunto, message: corpo, cliente: dados.nome, negocio: dados.tipo, preciso: dados.precisa, telefone: dados.telefone, email: dados.email }),
      });
      ok = r.ok;
    } catch (e) {}
    if (g !== gen) return;
    if (ok) {
      bot("Pronto, enviado! Recebemos o seu pedido e vamos responder o mais rápido possível. Obrigado, " + dados.nome + "!");
    } else {
      bot("Não consegui enviar agora. Você pode mandar pelo WhatsApp ou abrir o e-mail por aqui:", () => {
        ops.textContent = "";
        ops.appendChild(link("Enviar pelo WhatsApp", "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(montar(negrito)), "chat-op--zap"));
        ops.appendChild(emailLink("Abrir o e-mail", assunto, corpo));
      });
    }
  }
  function link(rotulo, href, extra) {
    const a = el("a", "chat-op chat-op--forte", rotulo); a.href = href; a.target = "_blank"; a.rel = "noopener";
    if (extra) a.classList.add(extra); return a;
  }

  const MENU = () => opcoes([
    ["Quero um site", comecarPedido, true],
    ["Ver exemplos", exemplos],
    ["Falar com uma pessoa", humano],
  ]);

  function inicio() {
    etapa = "inicio";
    bot("Oi! 👋 Eu sou o assistente do " + SITE.nome + ". Fazemos sites para restaurantes, igrejas, barbearias, studios de manicure e outros negócios. Como posso ajudar?", MENU);
  }
  function exemplos() {
    bot("Temos quatro sites de exemplo para você ver funcionando: restaurante, igreja, barbearia e manicure.", () => {
      ops.textContent = "";
      [["Restaurante", "demos/restaurante/index.html"], ["Igreja", "demos/igreja/index.html"], ["Barbearia", "demos/barbearia/index.html"], ["Manicure", "demos/manicure/index.html"]]
        .forEach(([r, h]) => ops.appendChild(link(r, h)));
    });
  }
  function preco() {
    bot("Cada projeto é feito sob medida, então o valor depende do que você precisa. Para pedir uma proposta, sem compromisso, é só escrever “quero um site”.");
  }
  function humano() {
    bot("Perfeito! Você pode falar direto com a gente:", () => {
      ops.textContent = "";
      ops.appendChild(link("Abrir WhatsApp", "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent("Olá! Vim pelo site do " + SITE.nome + "."), "chat-op--zap"));
      ops.appendChild(emailLink("Enviar e-mail", "Contato pelo site do " + SITE.nome, ""));
    });
  }

  function comecarPedido() {
    etapa = "nome";
    bot("Ótimo! Vou fazer algumas perguntas rápidas. Qual é o seu nome?");
    inp.focus();
  }
  function perguntarTipo() {
    etapa = "tipo";
    bot("Prazer, " + dados.nome + "! Qual é o nome do seu negócio?", () => { if (!toque) inp.focus(); });
  }
  function perguntarNecessidade() {
    etapa = "precisa";
    bot("O que você gostaria de ter no site? Escreva com suas palavras. Se ainda não sabe, pode dizer “ainda não sei”.", () => { if (!toque) inp.focus(); });
  }
  /* Botões "Chamar no WhatsApp" e "Enviar e-mail" do cartão final: abrem o chat e já começam o pedido */
  function pedidoDoCartao() {
    // conversa nova e limpa: não mistura com o que a pessoa já tinha escrito
    gen++;
    msgs.querySelectorAll(".msg").forEach((m) => m.remove());
    ops.textContent = ""; hist.length = 0; inp.value = "";
    dados.nome = dados.tipo = dados.precisa = dados.telefone = dados.email = "";
    ocupado = false; form.classList.remove("ocupado");
    iniciou = true; // sem a saudação padrão: vai direto às perguntas
    abrir();
    comecarPedido();
  }
  function resumo() {
    etapa = "fim";
    const negocio = dados.tipo;
    const zap = montar(negrito);
    bot("Anotado! Veja como a sua mensagem vai ficar:\n\n• Cliente: " + dados.nome + "\n• Negócio: " + negocio + "\n• Preciso de: " + dados.precisa + "\n\nÉ só enviar para a nossa equipe, que responde o mais rápido possível.", () => {
      ops.textContent = "";
      ops.appendChild(link("Enviar pelo WhatsApp", "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(zap), "chat-op--zap"));
      ops.appendChild(enviarPedido("Enviar por e-mail", "Orçamento de site: " + negocio));
    });
  }

  /* Pergunta digitada → Gemini (pelo servidor). Se falhar, usa as respostas prontas. */
  async function perguntarIA(t) {
    ocupado = true; form.classList.add("ocupado");
    const digitando = pontos(), g = gen;
    novaMsg(digitando); rolar();
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(SITE.chatIA, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ mensagens: hist.slice(-10) }) });
      if (!r.ok) throw new Error("ia");
      const d = await r.json();
      if (!d.resposta) throw new Error("vazio");
      digitando.remove();
      if (g !== gen) return;
      const m = el("div", "msg bot"); m.textContent = d.resposta; novaMsg(m); rolar(); hist.push({ de: "bot", texto: d.resposta });
      if (d.acao === "pedir_orcamento") opcoes([["Pedir proposta", comecarPedido, true]]);
      else if (d.acao === "falar_com_pessoa") humano();
      else if (d.acao === "ver_exemplos") exemplos();
      else MENU();
    } catch (e) {
      digitando.remove();
      if (g === gen) respostaPronta(t);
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
    if (tem("prazo", "demora", "quanto tempo")) return bot("O prazo depende do tamanho do projeto. Na proposta já informamos a data de entrega. Para pedir uma, escreva “quero um site”.");
    if (tem("app", "aplicativo")) return bot("Por enquanto fazemos sites, que funcionam muito bem no celular e no computador. Aplicativos para baixar na loja ainda não fazemos. Se quiser um site, escreva “quero um site”.");
    if (tem("quero", "proposta", "criar um site", "fazer um site")) return comecarPedido();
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
    else if (etapa === "precisa") {
      const semIdeia = /^(ainda )?n[aã]o sei|n[aã]o fa[cç]o ideia|sem ideia|n[aã]o tenho certeza|indeciso/i.test(t.normalize("NFC").trim()) && t.length < 40;
      dados.precisa = semIdeia ? "Ainda não sei o que preciso, quero ajuda para escolher" : t.slice(0, 400);
      resumo();
    }
    else if (etapa === "telefone") { dados.telefone = t.slice(0, 30); perguntarEmail(); }
    else if (etapa === "email") {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) { dados.email = t.slice(0, 80); enviarEmail(); }
      else bot("Esse e-mail parece incompleto. Escreva de novo ou toque em Pular.", () => { opcoes([["Pular", enviarEmail]]); });
    }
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
    fechando = setTimeout(() => { janela.hidden = true; janela.classList.remove("fechando"); fechando = 0; }, 450);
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

  ["btn-email", "btn-whats"].forEach((id) => {
    const b = document.getElementById(id);
    if (b) b.addEventListener("click", (e) => { e.preventDefault(); pedidoDoCartao(); });
  });

  /* os botões "Orçamento" e "Falar com a gente" também abrem a conversa */
  document.querySelectorAll('a[href="#contato"].btn, a[href="#contato"].btn-ghost').forEach((a) => {
    if (a.id === "btn-email" || a.id === "btn-whats") return;
    a.addEventListener("click", (e) => { if (a.closest(".projeto, .nav, .hero")) { e.preventDefault(); abrir(); } });
  });
})();
