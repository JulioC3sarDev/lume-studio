# Lume Studio

Portfólio do Lume Studio: sites para restaurantes, igrejas, barbearias, manicures e outros negócios.
Site no ar: https://julioc3sardev.github.io/lume-studio/

## Como a pasta está organizada

```
index.html            Página principal do portfólio
css/style.css         Todo o visual do portfólio (vidro, fundo, cartões, chat)
js/projects.js        Textos, contatos e lista de projetos (é aqui que se edita o conteúdo)
js/script.js          Monta a página e os movimentos (menu, cartões)
js/chat.js            Assistente de conversa (com IA, quando ligada)
img/                  Logo e as fotos das prévias dos exemplos (img/previas)
demos/                Sites de exemplo, um em cada pasta
  restaurante/          Casa do Sabor
  igreja/               Igreja Nova Aurora
  barbearia/            Barbearia Navalha
  manicure/             Studio Verniz
servidor/             Servidor do chat com IA (Cloudflare) e o passo a passo para ligar
```

## Tarefas comuns

- **Mudar telefone, e-mail ou textos:** edite `js/projects.js`.
- **Adicionar um exemplo novo:** crie a pasta em `demos/`, tire uma foto no tamanho de computador (1280 px) e outra de celular (390 px), salve em `img/previas/` como `nome-pc.jpg` e `nome-cel.jpg`, e acrescente o projeto em `js/projects.js`.
- **Ligar a IA do chat:** veja `servidor/COMO-ATIVAR.md`.
- **Publicar:** envie as mudanças para o GitHub; o site se atualiza em cerca de um minuto.
- **Segurança:** veja `servidor/SEGURANCA.md` (contas, repositório e servidores) e `privacidade.html` (página de privacidade do site).
