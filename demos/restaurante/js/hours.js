/* Dias da semana e horário de funcionamento (sempre no fuso de Recife). Usado pelo site e pelo painel.
   Carregar antes de data.js. schedule = {msg, days:{0..6:[[abre,fecha],...]}, closures:[{from,to,msg}]} */
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const DIAS_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

function recifeNow(){
  const p = {};
  new Intl.DateTimeFormat('en-GB', {timeZone: 'America/Recife', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'})
    .formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  const min = (+p.hour) * 60 + (+p.minute);
  return {dow, min, iso: `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`};
}
const toMin = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
const fmtHora = t => { const [h, m] = String(t).split(':'); return (+m) ? `${+h}h${m}` : `${+h}h`; };
const periodosDe = (sch, d) => ((sch.days || {})[d] || []).slice().sort((a, b) => toMin(a[0]) - toMin(b[0]));

function defaultSchedule(){
  const days = {};
  ALL_DAYS.forEach(d => { days[d] = [['10:00', '15:00'], ['17:00', '23:30']]; });
  return {msg: 'Estamos fechados no momento.', days, closures: []};
}

/* {open, text}: se o site está aberto agora e a frase para mostrar ao cliente */
function getStatus(sch, now){
  now = now || recifeNow(); sch = sch || defaultSchedule();
  const msg = sch.msg || 'Estamos fechados no momento.';
  const c = (sch.closures || []).find(x => x.from && x.to && x.from <= now.iso && now.iso < x.to);
  if (c) return {open: false, text: c.msg || msg, title: c.msg || msg, sub: ''};
  const today = periodosDe(sch, now.dow);
  const cur = today.find(p => toMin(p[0]) <= now.min && now.min < toMin(p[1]));
  if (cur) return {open: true, text: 'Aberto agora até ' + fmtHora(cur[1]), title: 'Aberto agora', sub: 'Até ' + fmtHora(cur[1])};
  for (let k = 0; k <= 7; k++) {
    const d = (now.dow + k) % 7;
    const next = periodosDe(sch, d).find(p => k > 0 || toMin(p[0]) > now.min);
    if (next) { const sub = `Abrimos ${k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d].toLowerCase()} às ${fmtHora(next[0])}.`; return {open: false, text: `${msg} ${sub}`, title: msg, sub}; }
  }
  return {open: false, text: msg, title: msg, sub: ''};
}
