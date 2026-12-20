// ============================================================
//  EDITE AQUI: seus dados e seus projetos
// ============================================================

const SITE = {
  nome: "Lume Studio",
  slogan: "Fazemos o site do seu restaurante, da sua igreja, do seu negócio.",
  descricao:
    "Seu cliente ou membro encontra tudo pelo celular: cardápio, cultos, agenda, avisos. Nós cuidamos de tudo, do início ao fim.",
  email: "kaezajulius.jc@gmail.com",
  emailEnvio: "https://script.google.com/macros/s/AKfycbwvDz8PVluhRn6bOSPiI2GAdwMLy-3Kwg4vfF1W3lAtOZqHwiVZqZmUaj7zNK5WR4qGAw/exec",                                                                  // endereço do script do Google que envia o pedido pelo seu Gmail sem sair do chat (veja servidor/enviar-email.gs). Vazio = abre o e-mail do cliente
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

// icone: "restaurante" | "igreja" | "barbearia" | "manicure"
// link: site de demonstração (abre numa nova aba)
const PROJETOS = [
  {
    titulo: "Site para o seu restaurante",
    categoria: "Restaurantes e lanchonetes",
    descricao:
      "Seu cardápio completo no celular do cliente. Ele escolhe, monta o pedido e você recebe tudo direto, sem pagar taxa para aplicativos de terceiros.",
    icone: "restaurante",
    cor: "#ffc60a",
    botao: "Ver o exemplo",
    link: "demos/restaurante/index.html",
    previa: "restaurante",
  },
  {
    titulo: "Site para a sua igreja",
    categoria: "Igrejas e comunidades",
    descricao:
      "Um site rápido, que abre até em celular simples e com internet fraca. A comunidade acompanha os cultos, vê as novidades e tem uma área só para os membros.",
    icone: "igreja",
    cor: "#ff9800",
    botao: "Ver o exemplo",
    link: "demos/igreja/index.html",
    previa: "igreja",
  },
  {
    titulo: "Site para a sua barbearia",
    categoria: "Barbearias e salões",
    descricao:
      "Seus serviços, preços e barbeiros num site elegante. O cliente escolhe o horário em poucos toques e o pedido chega direto no seu WhatsApp.",
    icone: "barbearia",
    cor: "#c9973f",
    botao: "Ver o exemplo",
    link: "demos/barbearia/index.html",
    previa: "barbearia",
  },
  {
    titulo: "Site para o seu studio de manicure",
    categoria: "Manicure e estética",
    descricao:
      "Um site bonito para mostrar seu trabalho. A cliente escolhe a cor do esmalte, vê como fica e reserva o horário em poucos toques.",
    icone: "manicure",
    cor: "#e8478f",
    botao: "Ver o exemplo",
    link: "demos/manicure/index.html",
    previa: "manicure",
  },
];
