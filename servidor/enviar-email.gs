/*
  Envia o pedido do chat para o seu Gmail, sem o cliente sair do site.
  Roda na sua conta do Google (grátis). Nenhuma senha vai para o site.

  COMO ATIVAR (uns 5 minutos):
  1. Entre em https://script.google.com com a conta do Gmail que vai receber os pedidos.
  2. "Novo projeto" > apague o que estiver lá e cole TODO este arquivo > Salvar.
  3. "Implantar" > "Nova implantação" > engrenagem > "App da Web".
       Executar como: Eu
       Quem pode acessar: Qualquer pessoa
  4. "Implantar" > autorize o acesso (o Google avisa que o app não é verificado:
     Avançado > Acessar projeto > Permitir). Ele só precisa de permissão para enviar e-mail.
  5. Copie o "URL do app da Web" (termina em /exec) e cole em js/projects.js, no campo emailEnvio.

  Se mudar este código depois: Implantar > Gerenciar implantações > lápis (editar) > Versão: Nova versão > Implantar.
  O endereço /exec continua o mesmo.
*/
// Proteção contra abuso: o endereço deste programa é público, então limitamos quantos pedidos entram.
var LIMITE_10MIN = 12;   // pedidos a cada 10 minutos, no total
var LIMITE_6H = 40;      // pedidos a cada 6 horas, no total

function dentroDoLimite() {
  var trava = LockService.getScriptLock();
  trava.waitLock(5000);
  try {
    var cache = CacheService.getScriptCache(), agora = Date.now();
    var chaves = [
      ["j" + Math.floor(agora / 600000), 600, LIMITE_10MIN],
      ["h" + Math.floor(agora / 21600000), 21600, LIMITE_6H],
    ];
    for (var i = 0; i < chaves.length; i++) {
      if (Number(cache.get(chaves[i][0]) || 0) >= chaves[i][2]) return false;
    }
    for (var k = 0; k < chaves.length; k++) {
      cache.put(chaves[k][0], String(Number(cache.get(chaves[k][0]) || 0) + 1), chaves[k][1]);
    }
    return true;
  } finally { trava.releaseLock(); }
}

function doPost(e) {
  var dados = {};
  try { dados = JSON.parse(e.postData.contents); } catch (erro) {}
  var assunto = String(dados._subject || "Pedido pelo site").replace(/[\r\n]+/g, " ").slice(0, 150);
  var corpo = String(dados.message || "").slice(0, 3000);
  if (!corpo || !dados.cliente || !dados.negocio) return resposta({ ok: false });
  // lixo comum de robô: muitos links no texto
  if ((corpo.match(/https?:\/\//g) || []).length > 2) return resposta({ ok: false });
  if (!dentroDoLimite()) return resposta({ ok: false });
  // só envia para o dono da conta: ninguém consegue usar isto para mandar e-mail a outras pessoas
  var resp = String(dados.email || "").trim();
  var opcoes = {
    to: Session.getEffectiveUser().getEmail(),
    subject: assunto,
    body: corpo,                 // versão em texto, para quem não vê e-mail com design
    htmlBody: montarEmail(dados, corpo),
    name: "Site Lume Studio",
  };
  // se o cliente deixou o e-mail dele, o botão "Responder" do Gmail já vai para ele
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resp)) opcoes.replyTo = resp;
  MailApp.sendEmail(opcoes);
  return resposta({ ok: true });
}

function esc(t) {
  return String(t == null ? "" : t).slice(0, 1500)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/\n/g, "<br>");
}

function campo(rotulo, valor) {
  return '<tr><td style="padding:0 0 10px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#14306b;background:rgba(255,255,255,.07);border:1px solid #2c4a86;border:1px solid rgba(255,255,255,.16);border-radius:16px">' +
    '<tr><td style="padding:16px 20px">' +
    '<div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#ffc60a;font-weight:700;margin-bottom:6px">' + rotulo + '</div>' +
    '<div style="font-size:17px;line-height:1.5;color:#ffffff">' + esc(valor) + '</div>' +
    '</td></tr></table></td></tr>';
}

function montarEmail(d, corpo) {
  var linhas = (d.cliente || d.negocio || d.preciso)
    ? campo("Cliente", d.cliente) + campo("Negócio", d.negocio) + campo("O que precisa", d.preciso) +
      (d.telefone ? campo("Telefone", d.telefone) : "") + (d.email ? campo("E-mail", d.email) : "")
    : campo("Mensagem", corpo);
  var aviso = (d.telefone || d.email)
    ? "O cliente deixou contato: responda por ele. Se informou o e-mail, o botão Responder do Gmail já vai para ele."
    : "O cliente não deixou telefone nem e-mail neste pedido.";
  return '' +
    '<div style="background:#0a1f3a;background-image:linear-gradient(160deg,#1a3f9c 0%,#0b1d44 38%,#0a1f3a 62%,#0f4a55 100%);padding:34px 14px;font-family:Segoe UI,Helvetica,Arial,sans-serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto">' +
      '<tr><td style="padding:0 4px 22px;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:.2px">L<span style="color:#ffc60a">ume</span> Studio</td></tr>' +
      '<tr><td style="padding:0 4px 24px">' +
        '<span style="display:inline-block;background:#ffc60a;color:#0b1d44;font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;padding:6px 12px;border-radius:999px">Novo pedido de orçamento</span>' +
        '<div style="margin-top:14px;font-size:28px;line-height:1.2;font-weight:800;color:#ffffff;letter-spacing:-.3px">Alguém quer um site</div>' +
        '<div style="margin-top:8px;font-size:15px;line-height:1.5;color:#b8c6e6">Chegou agora pelo chat do site.</div>' +
      '</td></tr>' +
      linhas +
      '<tr><td style="padding-top:8px">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#14306b;background:rgba(255,198,10,.10);border:1px solid #7a6320;border:1px solid rgba(255,198,10,.35);border-radius:16px">' +
        '<tr><td style="padding:14px 20px;font-size:14px;line-height:1.55;color:#ffe8a0">' +
        aviso + '</td></tr></table>' +
      '</td></tr>' +
      '<tr><td style="padding:26px 4px 0;text-align:center;font-size:12px;color:#7f93bf">Enviado automaticamente pelo site do Lume Studio</td></tr>' +
    '</table>' +
    '</div>';
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
