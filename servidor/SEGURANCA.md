# Segurança do Lume Studio: o que fazer nas suas contas

O site já tem proteção no código. Mas o maior risco é alguém entrar nas **suas contas**. Faça as quatro coisas abaixo, nesta ordem. Leva cerca de 20 minutos.

## 1. Verificação em duas etapas (a mais importante)
Faça nas três contas. Prefira **chave de acesso (passkey)** ou o **aplicativo autenticador**. Evite código por SMS.

- **Google** (o Gmail que recebe os pedidos e guarda o programa de envio): myaccount.google.com > Segurança > Verificação em duas etapas. Depois, em "Chaves de acesso", crie uma.
- **GitHub**: Settings > Password and authentication > Two-factor authentication. Guarde os **códigos de recuperação** em lugar seguro (fora do computador).
- **Cloudflare**: My Profile > Authentication > Two-factor authentication.

Use uma **senha diferente e forte** em cada uma (um gerenciador de senhas ajuda). Nunca mande senha ou código por mensagem.

## 2. Proteger o repositório no GitHub
- **Settings > Rules > Rulesets** (ou "Branches"): proteja a `main` contra apagar e contra envio forçado (`force push`).
- **Settings > Code security**: ligue **Secret scanning** e **Push protection**. Assim o GitHub avisa e bloqueia se alguma chave for enviada sem querer.
- **Settings > Pages**: deixe marcado **Enforce HTTPS**.

## 3. Colar os códigos novos (o que muda no servidor)
Os arquivos desta pasta só valem depois de colados:

- **servidor/enviar-email.gs** (limite de pedidos e filtros): cole no projeto em script.google.com > salve > **Implantar > Gerenciar implantações > lápis > Nova versão > Implantar**. O endereço `/exec` não muda.
- **servidor/worker.js** (limite por visitante, recusa pedidos grandes e de outros sites): cole no editor do Worker na Cloudflare > **Deploy**.
  - A variável **ORIGEM** agora é **obrigatória**. Deve ser `https://julioc3sardev.github.io` (sem barra no fim). Se estiver vazia, o chat com IA para de responder e cai no roteiro fixo.
  - A variável **DEPURAR** deve ficar **vazia** no dia a dia. Só use para descobrir por que a IA falhou.

## 4. Limitar o gasto da inteligência artificial
- No Google AI Studio (aistudio.google.com), abra a chave do Gemini e veja **cota e faturamento**. Se puder, **não ative cobrança**, ou defina um **limite de gasto**. Assim, no pior caso, a IA só para de responder.
- Se a chave aparecer em algum lugar público, **apague e crie outra** na hora, e troque a variável `GEMINI_API_KEY` na Cloudflare.

### Limite de pedidos pela Cloudflare (opcional, mais firme)
O Worker já recusa mais de 12 mensagens por minuto de um mesmo visitante e mensagens maiores que 8 mil letras. Isso é uma contagem aproximada, guardada no cache da Cloudflare. Para um limite firme feito pela própria Cloudflare, use o recurso **Rate Limiting** do Worker (exige o programa `wrangler` para configurar) e ligue-o com o nome `LIMITADOR`. As regras de "WAF > Rate limiting" do painel só valem para sites com domínio próprio na Cloudflare, então **não** protegem o endereço `workers.dev` atual. Quando o domínio próprio existir, vale criar a regra lá.

## O que o código já faz
- O chat mostra o que o visitante escreve só como texto (não executa nada).
- A página só carrega scripts do próprio site; sites de fora são bloqueados (regra de conteúdo, em cada página).
- O envio de e-mail só chega no seu próprio Gmail, no máximo 12 pedidos a cada 10 minutos e 40 a cada 6 horas, e recusa pedidos vazios ou cheios de links.
- A chave do Gemini nunca fica no site.
- Existe uma página de privacidade (`privacidade.html`) que diz quais dados o chat guarda e para quê. **Leia e confirme se está de acordo com como você trabalha**, principalmente o trecho "Por quanto tempo guardamos".

## Limites que não dá para resolver
O GitHub Pages não deixa configurar alguns cabeçalhos de segurança (como proteção contra o site ser colocado dentro de outro). O endereço de envio de e-mail é público de propósito, e os limites reduzem abuso mas não impedem tentativas.
