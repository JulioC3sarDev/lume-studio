/* Pedidos, cupons, cashback, fidelidade, e chave Pix: tudo na nuvem
   (supabase/pedidos.sql e promos.sql). Quem calcula desconto e taxa é o servidor. */
const EXTRAS_ON = true;   // os pedidos dependem disto: não desligar

const XT = (() => {
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const PERKS = {
    cashback: {on: false, pct: 5, days: 30},
    loyalty: {on: false, goal: 10, off: 50},
    coupons: [],
    pix: {key: '', name: '', city: 'Recife'}
  };
  const steps = o => o.type === 'Retirada'
    ? ['Recebido', 'Preparando', 'Pronto para retirar', 'Retirado']
    : ['Recebido', 'Preparando', 'Saiu para entrega', 'Entregue'];
  const orders = () => read('casa-orders', []);
  // marca a hora da entrega: o entregue fica em destaque por 5 minutos
  const KEEP = 5 * 60000;
  const saveOrders = list => write('casa-orders', list.slice(0, 40).map(o => o.step === 3 && o.doneAt == null ? Object.assign(o, {doneAt: Date.now()}) : o));
  const left = o => o.cancelado ? (o.cancelado_em || 0) + KEEP - Date.now() : o.step < 3 ? Infinity : (o.doneAt || 0) + KEEP - Date.now();
  const perks = () => Object.assign({}, PERKS, read('casa-perks', {}));
  /* identifica este navegador no servidor, sem senha */
  const uuid = () => ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const chave = () => { let k = read('casa-chave', null); if (!k) write('casa-chave', k = uuid()); return k; };
  const patch = (ref, extra) => saveOrders(orders().map(o => o.ref === ref ? Object.assign(o, extra) : o));

  /* traz o andamento; o evento "pedidos" avisa a tela quando algo muda */
  async function trocar(){
    const rows = await NUVEM.funcao('meus_pedidos', {p_chave: chave()});
    const antes = JSON.stringify(orders()), velhos = orders();
    const novos = rows.filter(r => { const v = velhos.find(o => o.ref === r.envio); return v && (r.etapa > v.step || (r.dados.cancelado && !v.cancelado)); });
    saveOrders(rows.map(r => ({...r.dados, ref: r.envio, n: r.id,
      at: Date.parse(r.criado), step: r.etapa, codigo: r.codigo || '', doneAt: r.entregue ? Date.parse(r.entregue) : null})));
    if (JSON.stringify(orders()) !== antes) dispatchEvent(new Event('pedidos'));
    novos.forEach(r => dispatchEvent(new CustomEvent('andamento', {detail: orders().find(o => o.ref === r.envio)})));
  }
  let indo = null, tentativa = null;
  const sync = () => indo || (indo = trocar().catch(() => {}).finally(() => { indo = null; }));   // sem internet: tenta de novo depois
  /* ---------- endereço: CEP (ViaCEP) e busca (OpenStreetMap/Photon); busca de endereço ---------- */
  /* telefone no formato (81) 98643-6899 */
  const fone = v => {
    let d = String(v == null ? '' : v).replace(/\D/g, '');
    if (d.startsWith('55') && d.length > 11) d = d.slice(2);
    d = d.slice(0, 11);
    if (!d) return '';
    if (d.length <= 2) return '(' + d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return d.length <= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  document.addEventListener('input', e => {
    if (!e.target.matches || !e.target.matches('#tel, #xtel')) return;
    const t = e.target, f = fone(t.value);
    if (t.value !== f) t.value = f;
  });
  let buscando = null;
  async function buscarEndereco(q){
    if (buscando) buscando.abort();
    const ctl = buscando = new AbortController(), sinal = {signal: ctl.signal};
    const cep = q.replace(/\D/g, '');
    if (/^\d{8}$/.test(q.replace(/[\s.-]/g, ''))) {
      const r = await (await fetch('https://viacep.com.br/ws/' + cep + '/json/', sinal)).json();
      if (r.erro) return [];
      const hit = {texto: [r.logradouro, r.bairro, r.localidade + ' - ' + r.uf].filter(Boolean).join(', '), rua: r.logradouro || '', numero: '', bairro: r.bairro || '', cidade: r.localidade || ''};
      return [hit];
    }
    if (q.trim().length < 4) return [];
    const j = await (await fetch('https://photon.komoot.io/api/?limit=8&lat=-8.0476&lon=-34.9&q=' + encodeURIComponent(q.trim()), sinal)).json();
    const vistos = new Set();
    return (j.features || []).filter(f => f.properties.countrycode === 'BR' && (!f.properties.state || f.properties.state === 'Pernambuco')).map(f => { const p = f.properties;
      const rua = p.street || p.name || '', bairro = p.district || p.locality || p.suburb || '';
      const texto = [rua && p.housenumber ? rua + ', ' + p.housenumber : rua, bairro, p.city || p.county, p.state].filter(Boolean).join(', ');
      return {texto, rua, numero: p.housenumber || '', bairro, cidade: p.city || p.county || ''};
    }).filter(h => h.texto && !vistos.has(h.texto) && vistos.add(h.texto)).slice(0, 5);
  }
  return {
    orders, saveOrders, left, perks, steps, sync, buscarEndereco, fone,
    savePerks: p => write('casa-perks', p),
    /* o endereço fica guardado à parte: sobrevive ao "Sair" e volta quando o mesmo número entra de novo */
    client: () => { const c = read('casa-cliente', null); if (c && !c.e) { const a = read('casa-end', ''); if (a) c.e = a; } return c; },
    saveAddr: e => write('casa-end', e || ''),
    saveClient(c){
      const entrando = !read('casa-cliente', null);
      if (!c.e && entrando) c.e = read('casa-end-' + String(c.t || '').replace(/\D/g, ''), '') || read('casa-end', '');
      write('casa-cliente', c);
      write('casa-end', c.e || '');
    },
    logout(){
      const c = read('casa-cliente', null), a = read('casa-end', '') || (c && c.e) || '';
      if (c && a) write('casa-end-' + String(c.t || '').replace(/\D/g, ''), a);
      try { localStorage.removeItem('casa-cliente'); localStorage.removeItem('casa-end'); } catch (x) {}
    },
    /* envia o pedido e devolve {ref, n, total}; tentar de novo o mesmo pedido não duplica */
    async send(dados){
      const corpo = JSON.stringify(dados), repetido = !!tentativa && tentativa.corpo === corpo;
      if (!repetido) tentativa = {corpo, ref: uuid(), conta: null};
      const ref = tentativa.ref;
      const limite = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('demorou')), 15000))]);
      if (!repetido) {
        try { tentativa.conta = await limite(this.quote(dados)); } catch (e) { if (e.status !== 404) { tentativa = null; throw e; } }
        const erro = tentativa.conta && tentativa.conta.erro;
        if (erro) { tentativa = null; const e = new Error(erro); e.aviso = erro; throw e; }
      }
      const n = await limite(NUVEM.funcao('fazer_pedido', {p_chave: chave(), p_envio: ref, p_dados: dados}));
      const feito = {...dados, ...(tentativa.conta || {}), ref, n, at: Date.now(), step: 0};
      tentativa = null;
      saveOrders([feito, ...orders().filter(o => o.ref !== ref)]);
      sync();
      this.loadPerks().catch(() => {});
      return {ref, n, total: feito.total};
    },
    /* busca o que a loja oferece, com o saldo e os selos deste cliente */
    async loadPerks(){
      const r = await NUVEM.funcao('vantagens', {p_chave: chave()});
      const antes = JSON.stringify([read('casa-perks', {}), read('casa-saldo', {})]);
      write('casa-perks', r.promos || {});
      write('casa-saldo', {saldo: +r.saldo || 0, selos: +r.selos || 0});
      if (JSON.stringify([read('casa-perks', {}), read('casa-saldo', {})]) !== antes) dispatchEvent(new Event('pedidos'));
    },
    quote: dados => NUVEM.funcao('calcular', {p_chave: chave(), p_dados: dados}),
    balance: () => read('casa-saldo', {}).saldo || 0,
    stamps: () => read('casa-saldo', {}).selos || 0,
    /* "Pix copia e cola" (BR Code do Banco Central) com a chave da loja e o valor do pedido */
    pixCode(valor){
      const p = perks().pix || {};
      if (!p.key) return '';
      const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
      const limpo = (v, max) => v.normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, max).toUpperCase();
      const base = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', p.key.trim())) + campo('52', '0000') +
        campo('53', '986') + campo('54', valor.toFixed(2)) + campo('58', 'BR') + campo('59', limpo(p.name || 'CASA DO SABOR', 25) || 'CASA DO SABOR') +
        campo('60', limpo(p.city || 'Recife', 15) || 'RECIFE') + campo('62', campo('05', '***')) + '6304';
      let crc = 0xFFFF;
      for (const ch of base) {
        crc ^= ch.charCodeAt(0) << 8;
        for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xFFFF;
      }
      return base + crc.toString(16).toUpperCase().padStart(4, '0');
    },
    when: t => new Date(t).toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})
  };
})();
