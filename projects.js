// ============================================================
//  EDITE AQUI: seus dados e seus projetos
// ============================================================

const SITE = {
  nome: "Atlas Studio",
  slogan: "Fazemos o site do seu restaurante, da sua igreja, do seu negócio.",
  descricao:
    "Seu cliente ou membro encontra tudo pelo celular: cardápio, cultos, agenda, avisos. Nós cuidamos de tudo, do início ao fim.",
  email: "kaezajulius.jc@gmail.com",
  chatIA: "https://atlas-chat.kaezajulius-jc.workers.dev",                       // endereço do servidor do Gemini (veja servidor/COMO-ATIVAR.md). Vazio = respostas prontas
  whatsapp: "5581986436899",           // (81) 98643-6899
  instagram: "",
  github: "",
  linkedin: "",
  stats: [
    { valor: "100%", rotulo: "feito sob medida para você" },
    { valor: "Rápido", rotulo: "abre bem em qualquer celular" },
    { valor: "Todo o Brasil", rotulo: "atendemos onde você estiver" },
  ],
  servicos: [
    { titulo: "Sites e páginas de venda", texto: "Páginas bonitas e rápidas, que abrem bem em qualquer celular." },
    { titulo: "Sistemas sob medida", texto: "Pedidos, agendas, escalas e áreas exclusivas para os seus clientes ou membros." },
    { titulo: "Pedidos e agendamentos", texto: "Seu cliente pede ou marca horário pelo celular, e você recebe tudo organizado." },
    { titulo: "Painel para você mandar", texto: "Você mesmo muda cardápio, avisos e horários, sem depender de ninguém." },
  ],
};

// icone: "restaurante" | "igreja" | "barbearia"
// link: site de demonstração (abre numa nova aba)
const PROJETOS = [
  {
    titulo: "Site para o seu restaurante",
    categoria: "Restaurantes e lanchonetes",
    descricao:
      "Seu cardápio completo no celular do cliente. Ele escolhe, monta o pedido e você recebe tudo direto, sem pagar taxa para aplicativos de terceiros.",
    destaques: [
      "Cardápio com fotos e opções de cada prato",
      "Carrinho e pedido direto para o seu restaurante",
      "Painel para você acompanhar os pedidos",
      "Tela própria para o entregador",
      "Abre rápido em qualquer celular",
    ],
    icone: "restaurante",
    cor: "#ffc60a",
    botao: "Ver o exemplo",
    link: "demos/restaurante/index.html",
  },
  {
    titulo: "Site para a sua igreja",
    categoria: "Igrejas e comunidades",
    descricao:
      "Um site rápido, que abre até em celular simples e com internet fraca. A comunidade acompanha os cultos, vê as novidades e tem uma área só para os membros.",
    destaques: [
      "Cultos ao vivo, vídeos e novidades num só lugar",
      "Área do membro com agenda e avisos",
      "Escalas de voluntários e grupos da igreja",
      "Conversa entre os membros",
      "Leve e rápido no celular",
    ],
    icone: "igreja",
    cor: "#ff9800",
    botao: "Ver o exemplo",
    link: "demos/igreja/index.html",
  },
  {
    titulo: "Site para a sua barbearia",
    categoria: "Barbearias e salões",
    descricao:
      "Seus serviços, preços e barbeiros num site elegante. O cliente escolhe o horário em poucos toques e o pedido chega direto no seu WhatsApp.",
    destaques: [
      "Lista de serviços com preços claros",
      "Agendamento de horário pelo celular",
      "Apresentação da equipe de barbeiros",
      "Galeria com os seus melhores cortes",
      "Endereço, horários e botão de WhatsApp",
    ],
    icone: "barbearia",
    cor: "#d4a24c",
    botao: "Ver o exemplo",
    link: "demos/barbearia.html",
  },
];
