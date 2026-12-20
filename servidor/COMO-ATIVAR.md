# Como ligar a inteligência artificial (Gemini) no chat

Sem isso o chat funciona normalmente, com respostas prontas. Com isso, ele entende qualquer pergunta.

1. **Chave do Gemini:** entre em https://aistudio.google.com, faça login com sua conta Google e crie uma chave ("Get API key"). Guarde-a: ela é como uma senha e não deve aparecer no site.
2. **Servidor gratuito:** crie uma conta em https://dash.cloudflare.com → "Workers & Pages" → "Create" → "Hello World". Dê um nome (ex.: `atlas-chat`) e publique.
3. **Colar o código:** abra o Worker criado, clique em "Edit code", apague tudo e cole o conteúdo do arquivo `worker.js`. Clique em "Deploy".
4. **Guardar a chave:** em "Settings → Variables and Secrets" adicione:
   - `GEMINI_API_KEY` (tipo Secret) = sua chave do passo 1
   - `ORIGEM` (tipo Text) = o endereço do seu site, ex.: `https://atlasstudio.com.br` (impede que outros sites usem o seu chat)
5. **Ligar no site:** copie o endereço do Worker (algo como `https://atlas-chat.seunome.workers.dev`) e cole em `projects.js`, no campo `chatIA`.

Se o endereço ficar vazio ou o servidor falhar, o chat volta sozinho às respostas prontas.

**Custos e cuidados**
- A Cloudflare tem plano gratuito, e o Gemini tem uma cota gratuita; confira os limites atuais nos dois sites antes de divulgar.
- O que o visitante digita é enviado ao Google para gerar a resposta. O chat avisa isso na tela.
- Se o nome do modelo mudar, crie a variável `MODELO` no Worker com o nome novo.
