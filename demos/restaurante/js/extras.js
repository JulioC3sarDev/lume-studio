/* Conta, pedidos e vantagens no site (ver extras-data.js). O envio do pedido fica no app.js. */
(() => {
  const add = (parent, html, where = 'beforeend') => parent.insertAdjacentHTML(where, html);

  /* compartilhar prato ou loja (este funciona de verdade) */
  async function share(title, query){
    const url = location.origin + location.pathname + query;
    try {
      if (navigator.share) await navigator.share({title, url});
      else { await navigator.clipboard.writeText(url); toast('Link copiado'); }
    } catch (e) {}
  }
  new MutationObserver(() => {
    const info = $('#idlg .dinfo');
    if (info && !info.querySelector('.xshare')) add(info, '<button type="button" class="xlink xshare">Compartilhar</button>');
  }).observe($('#idlg'), {childList: true});
  $('#idlg').addEventListener('click', e => { if (e.target.closest('.xshare')) share(IS.i.name, '?prato=' + encodeURIComponent(IS.i.id)); });

  /* informações: mapa e compartilhar a loja */
  const infoBtn = $('#info [data-close]');
  infoBtn.insertAdjacentHTML('beforebegin', '<div class="xmap" id="xmap"></div><button type="button" class="btn-alt" id="xshareStore">Compartilhar a loja</button>');
  $('#xshareStore').addEventListener('click', () => share(STORE.name, ''));
  new MutationObserver(() => {
    if (!$('#info').open || $('#xmap').firstChild) return;
    const q = encodeURIComponent($('#info [data-txt="endereco"]').textContent);
    $('#xmap').innerHTML = `<iframe title="Mapa da loja" loading="lazy" src="https://www.google.com/maps?q=${q}&output=embed"></iframe>
      <a class="xlink" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Abrir no Google Maps</a>`;
  }).observe($('#info'), {attributes: true, attributeFilter: ['open']});

  const prato = new URLSearchParams(location.search).get('prato');
  if (prato && byId[prato]) openItem(prato);

  if (!EXTRAS_ON) return;

  document.querySelectorAll('#checkout .note').forEach(n => { n.textContent = n.textContent.replace('Eles ficam só neste aparelho e vão apenas na mensagem do pedido.', 'Eles vão para o restaurante junto com o pedido.'); });

  /* ---------- conta do cliente: pedidos, vantagens e dados ---------- */
  add(document.body, '<dialog id="conta" aria-label="Sua conta"><div class="xc" id="contaBox"></div></dialog>');
  let tab = 'pedidos';
  const DRIP = '<svg class="xdrip" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V5C388 5 386 14 376 14S366 4 352 4C340 4 342 22 330 22S320 6 304 6C292 6 290 12 278 12S264 3 246 3C232 3 234 17 222 17S212 5 192 5C176 5 178 10 164 10S150 4 132 4C120 4 122 24 109 24S99 6 82 6C68 6 70 13 56 13S40 3 24 3C12 3 10 9 0 9Z"/></svg>';

  /* pedidos antigos ou de exemplo só têm o nome do prato */
  const orderLines = o => o.lines || o.items.map(s => {
    const m = s.match(/^(\d+)x (.+)$/), i = m && Object.values(byId).find(x => x.name === m[2]);
    return i && {id: i.id, q: +m[1]};
  }).filter(Boolean);
  const thumbs = o => orderLines(o).slice(0, 3).filter(l => byId[l.id])
    .map(l => `<span><img src="${photoUrl(byId[l.id])}" alt="" referrerpolicy="no-referrer" onerror="this.remove()"></span>`).join('');

  function paintPerfil(){
    const b = $('.xperfil'), c = XT.client(); if (!b) return;
    const nome = c ? 'Minha conta: ' + c.n : 'Entrar na sua conta';
    b.setAttribute('aria-label', nome); b.title = nome;
    b.classList.toggle('nome', !!c);
    b.innerHTML = c ? `<b>${esc(c.n.trim().split(/\s+/)[0])}</b>` : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';
  }

  /* o que se ganha ao entrar (preenche a tela de quem é novo) */
  function why(p){
    const row = (art, title, text) => `<li><span class="xwart" aria-hidden="true">${art}</span><div><b>${title}</b><small>${text}</small></div></li>`;
    return '<ul class="xwhy">' + row(scene({step: 2}), 'Acompanhe o pedido', 'Veja quando entra no preparo e quando sai para entrega.') +
      (p.cashback.on ? row(p.cashback.pct + '%', 'Cashback', 'Parte do valor volta em crédito a cada pedido entregue.') : '') +
      (p.loyalty.on ? row(p.loyalty.off + '%', 'Cartão fidelidade', `A cada ${p.loyalty.goal} pedidos, desconto em um item.`) : '') + '</ul>';
  }

  function renderConta(){
    paintPerfil();
    const c = XT.client(), box = $('#contaBox'), p = XT.perks(), n = XT.orders().length;
    const x = '<button type="button" class="xclose" data-close="conta" aria-label="Fechar">×</button>';
    if (!c) {
      box.innerHTML = `<header class="xtop">${x}<h2>Seus pedidos e vantagens</h2><p>Entre com WhatsApp e nome, sem senha.</p>${DRIP}</header>
        <div class="xbody">
          <div class="field"><label for="xtel">WhatsApp com DDD</label><input id="xtel" inputmode="tel" autocomplete="tel" placeholder="(81) 90000-0000"></div>
          <div class="field"><label for="xnome">Seu nome</label><input id="xnome" autocomplete="name"></div>
          <div class="err" id="xerr" role="alert"></div>
          <button type="button" class="btn" data-x="login">Entrar</button>
          ${why(p)}
        </div>`;
      return;
    }
    const figures = (p.cashback.on ? `<div><strong>${brl(XT.balance())}</strong><span>de cashback</span></div>` : '') +
      (p.loyalty.on ? `<div><strong>${Math.min(XT.stamps(), p.loyalty.goal)} de ${p.loyalty.goal}</strong><span>pedidos para o prêmio</span></div>` : '');
    const tabs = [['pedidos', 'Pedidos'], ['vantagens', 'Vantagens'], ['dados', 'Meus dados']]
      .map(([id, name]) => `<button type="button" role="tab" aria-selected="${id === tab}" data-xtab="${id}" class="${id === tab ? 'on' : ''}">${name}</button>`).join('');
    box.innerHTML = `<header class="xtop">${x}<h2>Olá, ${esc(c.n.split(' ')[0])}</h2><div class="xfig">${figures}</div>${DRIP}</header>
      <div class="xtabs" role="tablist">${tabs}</div>
      <div class="xbody">${({pedidos, vantagens, dados}[tab])(c)}</div>`;
  }

  /* cena animada de cada etapa: recebido, preparando, a caminho (ou pronto para retirar) */
  const SCENES = {
    ticket: `<g class="a-ticket"><path class="paper" d="M72 14h56v80l-7-5-7 5-7-5-7 5-7-5-7 5-7-5-7 5z"/>
        <path class="ink a-l1" pathLength="1" d="M82 32h36"/><path class="ink a-l2" pathLength="1" d="M82 44h36"/><path class="ink a-l3" pathLength="1" d="M82 56h22"/></g>
      <g class="a-ok"><circle class="yellow" cx="130" cy="78" r="17"/><path class="ink" d="M122 78l6 6 11-12"/></g>`,
    burger: `<path class="ink b-steam s1" d="M80 28c-7-7 7-11 0-19"/><path class="ink b-steam s2" d="M100 24c-7-7 7-11 0-19"/><path class="ink b-steam s3" d="M120 28c-7-7 7-11 0-19"/>
      <path class="ink" d="M34 123h132"/>
      <g class="b-all"><g class="b-press">
        <g class="b-in b1"><path class="bun" d="M52 104h96v6a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10z"/></g>
        <g class="b-in b2"><rect class="meat" x="47" y="88" width="106" height="18" rx="9"/><path class="grill" d="M62 100l5-5M86 101l5-5M126 100l5-5M141 99l4-4"/></g>
        <g class="b-in b3"><path class="yellow b-drip q1" d="M60 88h15v13a7.5 7.5 0 0 1-15 0z"/><path class="yellow b-drip q2" d="M105 88h14v21a7 7 0 0 1-14 0z"/><path class="yellow b-drip q3" d="M133 88h11v8a5.5 5.5 0 0 1-11 0z"/><rect class="yellow" x="50" y="82" width="100" height="9" rx="3"/></g>
        <g class="b-in b4"><rect class="tomato" x="54" y="75" width="92" height="9" rx="4.5"/></g>
        <g class="b-in b5"><path class="leaf" d="M48 76q9-13 17-4q9-11 18 0q9-11 17 0q9-11 18 0q9-11 17 0q8-9 17 4q-9 8-17 2q-9 7-17 0q-9 7-18 0q-9 7-17 0q-9 7-18 0q-8 6-17-2z"/></g>
        <g class="b-in b6"><path class="bun" d="M51 72c0-26 22-39 49-39s49 13 49 39q0 3-4 3H55q-4 0-4-3z"/><path class="seed" d="M78 47l6-3M98 42h6M118 47l6 3M89 57l5-2M111 58l5 2M69 61l4-2M132 62l3 2"/></g>
      </g>
      <path class="sizzle" d="M40 92l-12-5M40 101H26M160 92l12-5M160 101h14"/></g>
      <path class="ink b-shine" d="M164 36v16M156 44h16"/>`,
    moto: `<path class="ink a-wind w1" d="M6 40h30"/><path class="ink a-wind w2" d="M0 58h22"/><path class="ink a-wind w3" d="M10 76h26"/>
      <path class="ink a-road" d="M0 99h200"/>
      <g class="a-ride">
        <rect class="yellow" x="52" y="34" width="34" height="30" rx="5"/><path class="ink" d="M62 42h6a7 7 0 0 1 0 14h-6z"/>
        <path class="body" d="M54 68h40l12 12h22l14-28h10l-8 30H70c-10 0-16-6-16-14z"/>
        <path class="ink" d="M142 52l-8-12h-9"/><circle class="body" cx="112" cy="26" r="10"/><path class="ink thick" d="M108 40l-8 22 20 6 8 14M112 42l22 4"/>
      </g>
      <g class="a-wheel"><circle class="wheel" cx="72" cy="86" r="12"/><path class="ink" d="M72 78v16M64 86h16"/></g>
      <g class="a-wheel"><circle class="wheel" cx="144" cy="86" r="12"/><path class="ink" d="M144 78v16M136 86h16"/></g>`,
    bag: `<path class="ink" d="M52 99h96"/><g class="a-bag"><path class="yellow" d="M68 40h64l8 59H60z"/><path class="ink" d="M84 50V32a16 16 0 0 1 32 0v18"/></g>
      <path class="ink a-spark p1" d="M44 38v14M37 45h14"/><path class="ink a-spark p2" d="M158 26v14M151 33h14"/><path class="ink a-spark p3" d="M158 66v10M153 71h10"/>`,
    done: `<path class="ink" d="M52 99h96"/><g class="d-bag"><path class="yellow" d="M68 40h64l8 59H60z"/><path class="ink" d="M84 50V32a16 16 0 0 1 32 0v18"/></g>
      <path class="d-burst" d="M136 12V3M155 19l7-7M162 38h10M155 57l7 7M117 19l-7-7"/>
      <g class="d-ok"><path class="body" d="M116 38a20 20 0 1 0 40 0a20 20 0 1 0-40 0z"/><path class="d-check" pathLength="1" d="M126 38l7 7 13-14"/></g>
      <path class="ink a-spark p1" d="M44 38v14M37 45h14"/><path class="ink a-spark p2" d="M34 70v10M29 75h10"/><path class="ink a-spark p3" d="M168 78v10M163 83h10"/>`
  };
  const scene = o => {
    const k = o.step === 3 ? 'done' : o.step === 2 ? (o.type === 'Retirada' ? 'bag' : 'moto') : o.step === 1 ? 'burger' : 'ticket';
    return `<svg class="xscene ${k}" viewBox="0 0 200 ${k === 'burger' ? 128 : 106}" aria-hidden="true">${SCENES[k]}</svg>`;
  };

  const contato = o => `<a class="xcontact" href="https://wa.me/${String(STORE.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent('Olá! Sobre o meu pedido nº ' + o.n)}" target="_blank" rel="noopener">Falar com o restaurante sobre este pedido</a>`;
  const NOW = ['Pedido recebido', 'Preparando seu pedido', 'Saiu para entrega', 'Entregue'];
  const stage = o => o.type === 'Retirada' && o.step > 1 ? ['Pronto para retirar', 'Retirado'][o.step - 2] : NOW[o.step];
  const SEEN = {};   // última etapa mostrada de cada pedido
  function live(o){
    if (o.cancelado) return `<article class="xlive cancel">
      <div class="xrow"><h3>Pedido cancelado</h3><span class="xnum">nº ${o.n}</span></div>
      <p>O restaurante cancelou este pedido. Se tiver alguma dúvida, é só falar com a gente.</p>
      <ul class="xitems">${o.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      ${contato(o)}
    </article>`;
    const steps = XT.steps(o), title = stage(o);
    // etapa que este aparelho já tinha mostrado: primeira vez anima tudo, igual = desenho pronto, avançou = só o trecho novo
    const prev = SEEN[o.n], mode = prev == null ? 'fresh' : prev < o.step ? 'adv' : 'set', from = mode === 'adv' ? prev : o.step;
    SEEN[o.n] = o.step;
    const cls = i => (i <= o.step ? 'done' : '') + (i === o.step && i < 3 ? ' now' : '')
      + (mode === 'fresh' ? '' : (i <= from ? ' no' : '') + ((mode === 'set' ? i <= o.step : i < from) ? ' ro' : ''));
    return `<article class="xlive${o.step === 3 ? ' ok' : ''}${mode === 'adv' ? ' xadv' : mode === 'set' ? ' xset' : ''}" style="--f:${from}">
      <div class="xrow"><h3>${title}</h3><span class="xnum">nº ${o.n}</span></div>
      ${scene(o)}
      <ol class="xsteps">${steps.map((s, i) => `<li class="${cls(i)}" style="--i:${i}"><i></i>${s}</li>`).join('')}</ol>
      ${o.step === 2 && o.type === 'Entrega' && o.codigo ? `<div class="xcode"><span>Código de entrega</span><b aria-label="${esc(o.codigo).split('').join(' ')}">${esc(o.codigo)}</b><small>Diga este código ao entregador só quando receber o pedido.</small></div>` : ''}
      <ul class="xitems">${o.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <div class="xrow xfoot"><span>${esc(o.type)}, ${esc(o.pay.toLowerCase() === 'pix' ? 'Pix' : o.pay.toLowerCase())}${o.paid ? ' pago' : ''}</span><b>${brl(o.total)}</b></div>
      ${contato(o)}
    </article>`;
  }
  // com vários pedidos em andamento, só um fica aberto; os outros viram uma linha
  let shown = 0, timer;
  function mini(o){
    return `<button type="button" class="xmini" data-pedido="${o.n}">
      <b>${o.cancelado ? 'Pedido cancelado' : stage(o)}</b><span class="xnum">nº ${o.n}</span>
      <span class="xsegs" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i class="${i < o.step || o.step === 3 ? 'done' : i === o.step ? 'now' : ''}"></i>`).join('')}</span>
    </button>`;
  }
  function past(o){
    return `<article class="xpast">
      <div class="xthumbs">${thumbs(o)}</div>
      <div class="xptext"><b>${esc(o.items.join(', '))}</b><small>${XT.when(o.at)}, ${o.cancelado ? 'cancelado' : brl(o.total)}</small></div>
      ${orderLines(o).length ? `<button type="button" class="xagain" data-again="${o.n}">Pedir de novo</button>` : ''}
    </article>`;
  }
  function comecar(){
    const feat = ALL.filter(i => i.tag === 'Destaque').slice(0, 3);
    if (!feat.length) return '';
    return '<h4>Para começar</h4>' + feat.map(i => `<button type="button" class="xpick" data-prato="${esc(i.id)}">
      <span class="xpimg"><img src="${photoUrl(i)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()"></span>
      <b>${esc(i.name)}</b><small>${i.price != null ? brl(i.price) : i.from ? 'a partir de ' + brl(i.from) : ''}</small></button>`).join('');
  }
  function pedidos(){
    const list = XT.orders();
    if (!list.length) return `<div class="xempty">${scene({step: 1})}<b>Nenhum pedido ainda</b><span>Depois do primeiro, você acompanha o preparo por aqui.</span>
      <button type="button" class="btn" data-x="shop">Ver cardápio</button></div>${comecar()}`;
    // o entregue fica em destaque, com a animação, por 5 minutos; depois vai sozinho para os anteriores
    const open = list.filter(o => XT.left(o) > 0), done = list.filter(o => XT.left(o) <= 0);
    clearTimeout(timer);
    const next = Math.min(...open.map(XT.left));
    if (next < Infinity) timer = setTimeout(() => { if ($('#conta').open && tab === 'pedidos') renderConta(); }, next + 100);
    const big = open.find(o => o.n === shown) || open.find(o => o.step === 3 || o.cancelado) || open[0];
    return open.map(o => o === big ? live(o) : mini(o)).join('') + (done.length ? `<h4>Pedidos anteriores</h4>${done.map(past).join('')}` : '');
  }

  function vantagens(){
    const p = XT.perks();
    let h = '';
    if (p.cashback.on) h += `<section class="xperk"><div class="xrow"><h3>Cashback de ${p.cashback.pct}%</h3><b>${brl(XT.balance())}</b></div>
      <p>O saldo entra quando o pedido é entregue e vale por ${p.cashback.days} dias. Use o valor inteiro ao finalizar; não soma com cupom.</p></section>`;
    if (p.loyalty.on) {
      const have = Math.min(XT.stamps(), p.loyalty.goal);
      h += `<section class="xperk"><h3>Cartão fidelidade</h3>
        <div class="xstamps">${Array.from({length: p.loyalty.goal}, (_, i) => `<i class="${i < have ? 'on' : ''}">${i === p.loyalty.goal - 1 ? p.loyalty.off + '%' : i < have ? '✓' : i + 1}</i>`).join('')}</div>
        <p>${have >= p.loyalty.goal ? `Seu desconto de ${p.loyalty.off}% em um item entra no próximo pedido.` : `${p.loyalty.goal - have === 1 ? 'Falta 1 pedido' : `Faltam ${p.loyalty.goal - have} pedidos`} para ganhar ${p.loyalty.off}% de desconto em um item.`}</p></section>`;
    }
    const cup = p.coupons.filter(c => c.on);
    if (cup.length) h += `<section class="xperk"><h3>Cupons</h3>${cup.map(c => `<div class="xticket"><div><b>${esc(c.code)}</b><small>${c.pct}% de desconto</small></div>
      <button type="button" class="xagain" data-copy="${esc(c.code)}">Copiar</button></div>`).join('')}</section>`;
    return h || '<div class="xempty"><b>Nenhuma vantagem ativa</b></div>';
  }

  /* endereço salvo como cartão: "Rua X, 298" em cima, o resto embaixo */
  function enderecoSalvo(e){
    if (!e) return '<input id="xend" placeholder="Rua, número e bairro" autocomplete="street-address">';
    const [rua, ...resto] = e.split(', ');
    const principal = rua + (resto[0] && /^\d/.test(resto[0]) ? ', ' + resto.shift() : '');
    return `<div class="xaddrcard"><span class="xpin" aria-hidden="true"></span><span class="xaddrtxt"><b>${esc(principal)}</b><small>${esc(resto.join(', '))}</small></span><button type="button" class="link" data-x="rmaddr">Remover</button></div>`;
  }

  function dados(c){
    return `<div class="field"><label for="xnome">Nome</label><input id="xnome" value="${esc(c.n)}"></div>
      <div class="field"><label for="xtel">WhatsApp</label><input id="xtel" inputmode="tel" value="${esc(XT.fone(c.t))}"></div>
      <div class="field"><label>Endereço de entrega</label>${c.e ? `<input type="hidden" id="xend" value="${esc(c.e)}">` : ''}${enderecoSalvo(c.e)}</div>
      <div class="err" id="xerr" role="alert"></div>
      <button type="button" class="btn" data-x="save">Salvar</button>
      <button type="button" class="xlink" data-x="logout">Sair desta conta</button>`;
  }

  function openConta(){ tab = 'pedidos'; shown = 0; renderConta(); $('#conta').showModal(); XT.sync(); XT.loadPerks().catch(() => {}); }

  function again(o){
    if (!getStatus(STORE.schedule).open) { $('#conta').close(); return shut(); }
    let choose = null;
    orderLines(o).forEach(l => {
      const i = byId[l.id]; if (!i) return;
      if (!l.sel && (i.opts || i.price == null)) choose = choose || i.id;   // sem as escolhas guardadas: escolhe de novo
      else { addLine(i, l.sel || [], l.q, l.note || ''); afterChange(i.id, 0); }
    });
    $('#conta').close();
    if (choose) openItem(choose); else openCart(true);
  }

  $('#conta').addEventListener('click', async e => {
    const t = e.target.closest('[data-xtab]');
    if (t) { tab = t.dataset.xtab; return renderConta(); }
    const d = e.target.closest('[data-prato]');
    if (d) { $('#conta').close(); return openItem(d.dataset.prato); }
    const m = e.target.closest('[data-pedido]');
    if (m) { shown = +m.dataset.pedido; return renderConta(); }
    const r = e.target.closest('[data-again]');
    if (r) return again(XT.orders().find(o => o.n === +r.dataset.again));
    const cp = e.target.closest('[data-copy]');
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); cp.textContent = 'Copiado'; } catch (x) {} return; }
    const b = e.target.closest('[data-x]'); if (!b) return;
    if (b.dataset.x === 'shop') { $('#conta').close(); return document.querySelector('.bar').scrollIntoView({behavior: 'smooth'}); }
    if (b.dataset.x === 'logout') { XT.logout(); form.reset(); return renderConta(); }
    if (b.dataset.x === 'rmaddr') $('#xend').value = '';
    const n = $('#xnome').value.trim(), tel = $('#xtel').value.trim();
    if (!n || tel.replace(/\D/g, '').length < 10) return $('#xerr').textContent = 'Informe o nome e o WhatsApp com DDD.';
    XT.saveClient({n, t: tel, e: $('#xend') ? $('#xend').value.trim() : ''});
    form.nome.value = n; form.tel.value = tel;
    renderConta();
    if (b.dataset.x === 'save') toast('Dados salvos');
  });

  /* entrada: ícone de pessoa ao lado do carrinho (vira o primeiro nome depois de entrar).
     No celular não cabe junto de "Informações", que desce para baixo de "Ver cardápio". */
  $('.navlinks .cartbtn').insertAdjacentHTML('beforebegin', '<button class="themebtn xperfil" type="button" data-conta></button>');
  paintPerfil();
  add($('.hero .cta'), '<button class="xmine" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span>Informações</span></button>');
  $('.xmine').addEventListener('click', () => $('.navlinks [data-info]').click());
  $('.xperfil').addEventListener('click', openConta);
  /* andamento vindo do painel: confere a cada 5 s enquanto há pedido aberto ou a conta está na tela */
  const refresh = () => { if ($('#conta').open && tab !== 'dados' && XT.client()) renderConta(); };
  addEventListener('pedidos', refresh);
  addEventListener('storage', e => { if (e.key === 'casa-orders') refresh(); });
  const conferir = () => { if (XT.orders().some(o => o.step < 3 && !o.cancelado) || (!document.hidden && $('#conta').open)) XT.sync(); };
  /* avisos do andamento (o navegador pede permissão ao fazer o pedido); só chegam com o site aberto */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('../sw.js').catch(() => {});
  addEventListener('andamento', async e => {
    const o = e.detail; if (!o || !('Notification' in window) || Notification.permission !== 'granted') return;
    const ret = o.type === 'Retirada';
    const texto = o.cancelado ? `Seu pedido nº ${o.n} foi cancelado pelo restaurante.` : o.step === 1 ? `Seu pedido nº ${o.n} está sendo preparado.`
      : o.step === 2 ? (ret ? `Seu pedido nº ${o.n} está pronto para retirar.` : `Seu pedido nº ${o.n} saiu para entrega.`)
      : (ret ? `Pedido nº ${o.n} retirado. Bom apetite!` : `Pedido nº ${o.n} entregue. Bom apetite!`);
    const opcoes = {body: texto, icon: '../assets/apple-touch-icon.png', tag: 'pedido-' + o.n, vibrate: [120, 60, 120]};
    try { const r = await navigator.serviceWorker.getRegistration(); if (r) return r.showNotification('Casa do Sabor', opcoes); } catch (x) {}
    try { new Notification('Casa do Sabor', opcoes); } catch (x) {}
  });
  XT.sync();
  XT.loadPerks().catch(() => {});
  setInterval(conferir, 5000);
  document.addEventListener('visibilitychange', conferir);

  /* ---------- finalizar pedido: endereço, bandeira, cupom e cashback ---------- */
  /* endereço no estilo dos apps de entrega: busca a rua, escolhe na lista, informa número e complemento */
  const caixa = $('#addrBox');
  caixa.innerHTML = `<label>Endereço de entrega</label><textarea id="end" name="end" hidden></textarea>
    <div class="xaddrcard" id="xaddrCard" hidden><span class="xpin" aria-hidden="true"></span><span class="xaddrtxt"><b id="xaddrMain"></b><small id="xaddrSub"></small></span><button type="button" class="link" id="xaddrChange">Trocar</button></div>
    <div id="xaddrSearch"><input id="xbusca" type="search" autocomplete="off" placeholder="Buscar rua ou CEP"><ul class="xsug" id="xsug" hidden></ul>
      <button type="button" class="link" id="xmanual">Não achei meu endereço</button></div>
    <div id="xaddrForm" hidden>
      <input id="xrua" autocomplete="street-address" placeholder="Rua" hidden>
      <div class="xgrid2"><input id="xnum" inputmode="numeric" autocomplete="off" placeholder="Número"><input id="xcomp" autocomplete="off" placeholder="Complemento"></div>
      <input id="xref" autocomplete="off" placeholder="Ponto de referência (opcional)"></div>
    <small class="xgeo" id="xgeoNote"></small>`;
  $('#trocoBox').insertAdjacentHTML('afterend', `
    <div class="field" id="xbrandBox" hidden><label for="xbrand">Bandeira do cartão</label>
      <select id="xbrand"><option>Visa</option><option>Mastercard</option><option>Elo</option><option>American Express</option><option>Hipercard</option></select></div>
    <div class="field" id="xcupBox" hidden><label for="xcup">Cupom de desconto</label><div class="xcup"><input id="xcup" autocomplete="off" autocapitalize="characters"><button type="button" class="btn-alt" id="xapply">Aplicar</button></div></div>
    <label class="xcheck" id="xcashBox" hidden><input type="checkbox" id="xcash"> <span></span></label>`);
  $('#obs').closest('.field').insertAdjacentHTML('afterend', '<div class="xsum" id="xsum" hidden></div>');

  /* o que depende da loja: só aparece o que o dono ligou no painel */
  function opcoes(){
    const p = XT.perks(), bal = XT.balance();
    $('#xcupBox').hidden = !p.coupons.some(c => c.on);
    lembrar();
    $('#xcashBox').hidden = !bal;
    $('#xcashBox span').textContent = 'Usar cashback (' + brl(bal) + ')';
    $('#xbrandBox').hidden = !form.pag.value.startsWith('Cartão');
    $('#pixHint').textContent = p.pix && p.pix.key ? 'Copia e cola ao fazer o pedido' : 'Combinado com o restaurante';
  }
  const E = {rua: '', bairro: '', manual: false};
  const nota = t => { $('#xgeoNote').textContent = t; };
  function tela(){
    const pronto = !!form.end.value, escolhendo = !!E.rua || E.manual;
    $('#xaddrCard').hidden = !(pronto || E.rua);
    $('#xaddrSearch').hidden = pronto || escolhendo;
    $('#xaddrForm').hidden = !escolhendo;
    $('#xrua').hidden = !E.manual;
    $('#xmanual').hidden = E.manual;
    if (E.rua && !pronto) { $('#xaddrMain').textContent = E.rua; $('#xaddrSub').textContent = [E.bairro, 'informe o número'].filter(Boolean).join(' · '); }
    else if (pronto) { const [rua, ...resto] = form.end.value.split(', '); $('#xaddrMain').textContent = rua + (resto[0] && /^\d/.test(resto[0]) ? ', ' + resto.shift() : ''); $('#xaddrSub').textContent = resto.join(', '); }
  }
  /* monta o texto que vai no pedido: "Rua X, 298 - apto 2, Seu Bairro (Ref.: perto da padaria)" */
  function montar(){
    const rua = E.manual ? $('#xrua').value.trim() : E.rua, num = $('#xnum').value.trim();
    if (!rua || !num) { form.end.value = ''; return false; }
    const comp = $('#xcomp').value.trim(), ref = $('#xref').value.trim();
    form.end.value = rua + ', ' + num + (comp ? ' - ' + comp : '') + (E.bairro ? ', ' + E.bairro : '') + (ref ? ' (Ref.: ' + ref + ')' : '');
    XT.saveAddr(form.end.value);   // guarda já ao completar, sem esperar o pedido
    sum();
    return true;
  }
  window.enderecoErro = () => form.end.value ? '' : !(E.rua || E.manual) ? 'Busque seu endereço e escolha na lista.' : 'Informe o número do endereço.';
  let espera = 0;
  $('#xbusca').addEventListener('input', () => {
    clearTimeout(espera);
    const q = $('#xbusca').value;
    if (q.trim().length < 4) { $('#xsug').hidden = true; return; }
    espera = setTimeout(async () => {
      try {
        const hits = await XT.buscarEndereco(q);
        $('#xsug').innerHTML = hits.map((h, i) => `<li><button type="button" data-hit="${i}"><b>${esc(h.texto.split(',')[0])}</b><small>${esc(h.texto.split(',').slice(1).join(',').trim())}</small></button></li>`).join('')
          || '<li><small class="xnone">Nada encontrado. Toque em "Não achei meu endereço".</small></li>';
        $('#xsug').hits = hits; $('#xsug').hidden = false;
      } catch (e) { if (e.name !== 'AbortError') nota('Busca indisponível. Toque em "Não achei meu endereço".'); }
    }, 450);
  });
  $('#xsug').addEventListener('click', e => {
    const b = e.target.closest('[data-hit]'); if (!b) return;
    const h = $('#xsug').hits[+b.dataset.hit];
    E.rua = h.rua || h.texto.split(',')[0]; E.bairro = h.bairro; E.manual = false;
    $('#xnum').value = h.numero || ''; $('#xsug').hidden = true; $('#xbusca').value = '';
    tela(); sum(); $('#xnum').focus();
  });
  $('#xmanual').addEventListener('click', () => { E.manual = true; E.rua = ''; $('#xsug').hidden = true; tela(); $('#xrua').focus(); });
  ['#xrua', '#xnum', '#xcomp', '#xref'].forEach(id => $(id).addEventListener('input', () => { montar(); tela(); }));
  $('#xaddrChange').addEventListener('click', () => {
    form.end.value = ''; E.rua = ''; E.manual = false; E.bairro = ''; ['#xrua', '#xnum', '#xcomp', '#xref'].forEach(id => { $(id).value = ''; });
    tela(); sum(); $('#xbusca').focus();
  });
  /* endereço da última vez: já vem pronto */
  function lembrar(){
    const c = XT.client(); if (form.end.value || !c || !c.e) return;
    form.end.value = c.e;
    tela();
  }
  let vez = 0;
  async function sum(){
    const minha = ++vez, entrega = form.tipo.value === 'Entrega';
    let q = null;
    try {
      q = await XT.quote({total: totals().t, type: form.tipo.value,
        cupom: $('#xcup').value.trim(), usar_cashback: $('#xcash').checked, lines: lines.map(l => ({q: l.q, unit: l.unit}))});
    } catch (e) {}
    if (minha !== vez) return;
    $('#xsum').hidden = !q;
    if (!q) return;
    $('#err').textContent = q.erro;
    const linha = (a, b) => `<div class="xrow"><span>${a}</span><span>${b}</span></div>`;
    $('#xsum').innerHTML = linha('Subtotal', brl(q.subtotal)) + (q.desconto ? linha(esc(q.desconto_motivo), '- ' + brl(q.desconto)) : '') +
      (entrega && q.taxa != null ? linha('Entrega', brl(q.taxa)) : '') + `<div class="xrow"><b>Total</b><b>${brl(q.total)}</b></div>`;
  }
  $('#xapply').addEventListener('click', sum);
  $('#xcup').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sum(); } });
  $('#xcash').addEventListener('change', () => { if ($('#xcash').checked) $('#xcup').value = ''; });
  form.addEventListener('change', () => { opcoes(); sum(); });
  new MutationObserver(() => {
    if (!$('#checkout').open) return;
    const c = XT.client();
    if (c && c.e && !form.end.value) form.end.value = c.e;
    $('#xcup').value = ''; $('#xcash').checked = false;
    opcoes(); sum();
    XT.loadPerks().then(() => { opcoes(); sum(); }, () => {});
  }).observe($('#checkout'), {attributes: true, attributeFilter: ['open']});

  /* ---------- depois de enviar: guarda o cliente e mostra o Pix ---------- */
  $('#doneSum').insertAdjacentHTML('afterend', '<div id="xpix" class="xbox" hidden></div><button type="button" class="btn" id="xtrack">Acompanhar pedido</button>');
  addEventListener('enviado', e => {
    const c = XT.client() || {};
    XT.saveClient({n: form.nome.value.trim(), t: form.tel.value.trim(), e: form.end.value.trim() || c.e || ''});
    paintPerfil();
    const pix = form.pag.value === 'Pix', code = pix ? XT.pixCode(e.detail.total) : '';
    $('#xpix').hidden = !pix;
    if (pix) $('#xpix').innerHTML = code
      ? `<b>Pague com Pix: ${brl(e.detail.total)}</b><textarea class="xpixcode" readonly rows="4">${esc(code)}</textarea>
         <button type="button" class="btn-alt" id="xcopypix">Copiar código Pix</button>
         <p class="note">Cole no app do seu banco, em Pix copia e cola. O restaurante confirma o pagamento.</p>`
      : `<b>Pix: ${brl(e.detail.total)}</b><p class="note">O restaurante vai passar a chave para você.</p>`;
  });
  $('#xpix').addEventListener('click', async e => {
    const b = e.target.closest('#xcopypix'); if (!b) return;
    try { await navigator.clipboard.writeText($('.xpixcode').value); b.textContent = 'Copiado'; }
    catch (x) { $('.xpixcode').select(); b.textContent = 'Selecione e copie'; }
  });
  $('#xtrack').addEventListener('click', () => { $('#done').close(); openConta(); });
})();
