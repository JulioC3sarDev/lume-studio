/* ===== CARDÁPIO (completo, conferido com o sistema anterior em 24/11/2026) ===== */
const MENU = [
  {id:'lancamento', name:'Lançamento Big Casa', items:[
    {id:'big-casa', name:'Big Casa', desc:'Pão especial em três partes, 2 carnes smash 80 g, queijo cheddar derretido em dobro, cebola caramelizada, acelga e molho especial. Simples, suculento e irresistível.', price:25, tag:'Destaque'}
  ]},
  {id:'ofertas', name:'Ofertas do dia', items:[
    {id:'combo-cheddar-bacon', name:'Combo Cheddar Bacon 180 g', desc:'1 Cheddar Bacon Gourmet 180 g, acompanhado de 1 refri 200 ml e batata frita.', price:38},
    {id:'combo-kids', name:'Combo Kids', desc:'1 Smash Cheddar acompanhado de Del Valle ou Kapo e batata frita.', price:37},
    {id:'trio-perfeito', name:'Trio Perfeito', desc:'1 Smash Cheddar Bacon acompanhado de refri 200 ml e batata frita.', price:35},
    {id:'smash-cheddar-bacon-promo', name:'Smash Cheddar Bacon (promo)', desc:'Pão brioche, acompanha carne smash 80 g, queijo cheddar, bacon, cebola caramelizada, acelga e molho especial. Preço promocional.', price:20, was:27, tag:'Promoção'},
    {id:'smash-cheese-bacon-promo', name:'Smash Cheese Bacon (promo)', desc:'Pão brioche, acompanha carne smash 80 g, cream cheese, bacon, cebola caramelizada, acelga e molho especial. Preço promocional.', price:20, was:27, tag:'Promoção'}
  ]},
  {id:'clones', name:'Clones da Casa', items:[
    {id:'clone-2-smash-cheddar-bacon', name:'2 Smash Cheddar Bacon', desc:'Pão brioche, acompanha carne smash 80 g, queijo cheddar, bacon, cebola caramelizada, acelga e molho especial.', price:40},
    {id:'clone-2-smash-cheese-bacon', name:'2 Smash Cheese Bacon', desc:'Pão brioche, acompanha carne smash 80 g, cream cheese, bacon, cebola caramelizada, acelga e molho especial.', price:40},
    {id:'clone-2-smash-x-coalho', name:'2 Smash X - Coalho', desc:'Pão brioche, acompanha carne smash 80 g, queijo coalho, cebola caramelizada, acelga e molho especial.', price:39},
    {id:'clone-2-smash-cheddar', name:'2 Smash Cheddar', desc:'Pão brioche, acompanha carne smash 80 g, queijo cheddar, cebola caramelizada, acelga e molho especial.', price:38},
    {id:'clone-2-casa-x-burguer', name:'2 Casa X - Burguer', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo mussarela, cebola caramelizada, acelga e molho especial.', price:45},
    {id:'clone-2-casa-cheddar', name:'2 Casa Cheddar', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo cheddar, cebola caramelizada, acelga e molho especial.', price:47},
    {id:'clone-2-casa-x-coalho', name:'2 Casa X - Coalho', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo coalho, cebola caramelizada e molho especial.', price:46},
    {id:'clone-2-casa-cheese', name:'2 Casa Cheese', desc:'Pão brioche, acompanha carne Gourmet 180 g, cream cheese, cebola caramelizada, acelga e molho especial.', price:45}
  ]},
  {id:'entradinhas', name:'Entradinhas', items:[
    {id:'batata-p', name:'Batata frita P', desc:'Batatinhas fritas, sequinhas e saborosas.', price:15, tag:'Destaque'},
    {id:'batata-m', name:'Batata frita M', desc:'Batatinhas fritas, sequinhas e saborosas.', price:25},
    {id:'picanha-fritas', name:'Picanha com fritas', desc:'300 g de picanha + batata + queijo coalho e molho especial.', price:60},
    {id:'entradinha-carne-sol', name:'Entradinha carne de sol', desc:'Batata frita acompanhada de carne de sol e queijo coalho.', price:45},
    {id:'bolinho-bacalhau', name:'Bolinho de bacalhau 300 g', desc:'10 unidades aproximadamente (300 g).', price:30},
    {id:'mini-coxinhas-10', name:'10 unid. mini coxinhas', desc:'', price:20},
    {id:'mini-coxinhas-20', name:'20 unid. mini coxinhas', desc:'', price:30},
    {id:'coxao-frango', name:'Coxão de frango 270 g', desc:'', price:13},
    {id:'coxao-frango-cheese', name:'Coxão de frango c/ cheese 270 g', desc:'', price:15},
    {id:'espetinho-queijo', name:'Espetinho de queijo assado', desc:'Queijo coalho assado, acompanhado de macaxeira frita, farofa e maionese especial.', price:15}
  ]},
  {id:'pratos', name:'Pratos do dia', items:[
    {id:'coxa-batata', name:'Coxa da asa + batata', desc:'400 g de coxa da asa de frango com 200 g de batata frita, dourada, crocante por fora e macia por dentro. Ótima para compartilhar.', price:35},
    {id:'strogonoff', name:'Strogonoff de frango', desc:'Strogonoff de frango acompanhado de arroz e batata palha.', price:23},
    {id:'frango-cubos', name:'Frango grelhado em cubos', desc:'Filé de frango grelhado com feijão, arroz, macarrão, farofa, vinagrete e batata frita.', price:22},
    {id:'frango-milanesa', name:'Frango à milanesa', desc:'Frango à milanesa com feijão, arroz, macarrão, farofa, vinagrete e batata frita.', price:24, tag:'Destaque'},
    {id:'picanha', name:'Picanha Friboi', desc:'Picanha Friboi com feijão, arroz, macarrão, farofa, vinagrete e batata frita.', price:42},
    {id:'carne-sol', name:'Carne de sol', desc:'Carne de sol com queijo coalho, feijão, arroz, macarrão, farofa, vinagrete e batata frita.', price:35},
    {id:'isca-coxao', name:'Isca de coxão mole acebolado', desc:'Isca de coxão mole acebolado com feijão, arroz, macarrão, farofa, vinagrete e batata frita.', price:28, tag:'Destaque'},
    {id:'parmegiana', name:'À parmegiana de frango (p/ 1)', desc:'Parmegiana de frango acompanhada de batata frita.', price:25},
    {id:'salada-casa', name:'Salada da Casa', desc:'Acelga, repolho roxo, repolho branco, cenoura, queijo coalho e frango.', price:30},
    {id:'carne-sol-macaxeira', name:'Carne de sol desfiada c/ macaxeira', desc:'Carne de sol desfiada, queijo coalho e macaxeira frita.', price:35},
    {id:'frango-cubos-macaxeira', name:'Frango em cubos c/ macaxeira', desc:'Frango na chapa em cubos, macaxeira frita, farofa e maionese especial.', price:25},
    {id:'picanha-macaxeira', name:'Picanha c/ macaxeira', desc:'150 g de picanha, macaxeira frita, farofa e maionese especial.', price:45}
  ]},
  {id:'goumert', name:'Casa Gourmet', items:[
    {id:'casa-picanha', name:'Casa Picanha', desc:'Pão brioche, acompanha picanha em tiras, cebola caramelizada, acelga e molho especial.', price:44},
    {id:'casa-nordestino', name:'Casa Nordestino', desc:'Pão brioche, acompanha carne Gourmet 180 g, carne de sol, queijo coalho, cebola caramelizada, acelga e molho especial.', price:39},
    {id:'casa-burguer', name:'Casa Burguer', desc:'Pão brioche, acompanha carne Gourmet 180 g, cebola caramelizada, acelga e molho especial.', price:27},
    {id:'casa-x-burguer', name:'Casa X-Burguer', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo mussarela, cebola caramelizada, acelga e molho especial.', price:30},
    {id:'casa-cheese', name:'Casa Cheese', desc:'Pão brioche, acompanha carne Gourmet 180 g, cream cheese, cebola caramelizada, acelga e molho especial.', price:31},
    {id:'casa-cheese-bacon', name:'Casa Cheese Bacon', desc:'Pão brioche, acompanha carne Gourmet 180 g, cream cheese, bacon, cebola caramelizada, acelga e molho especial.', price:33},
    {id:'casa-cheddar', name:'Casa Cheddar', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo cheddar, cebola caramelizada, acelga e molho especial.', price:31},
    {id:'casa-cheddar-bacon', name:'Casa Cheddar Bacon', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo cheddar, bacon, cebola caramelizada, acelga e molho especial.', price:33},
    {id:'casa-x-bacon', name:'Casa X-Bacon', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo mussarela, bacon, cebola caramelizada, acelga e molho especial.', price:32},
    {id:'casa-x-coalho', name:'Casa X-Coalho', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo coalho, cebola caramelizada, acelga e molho especial.', price:32},
    {id:'casa-duplo-cheese', name:'Casa Duplo Cheese', desc:'Pão brioche, acompanha 2 carnes Gourmet 180 g, cream cheese, cebola caramelizada, acelga e molho especial.', price:37},
    {id:'casa-carne-sol', name:'Casa Carne de Sol', desc:'Pão brioche, acompanha carne Gourmet 180 g, queijo mussarela, carne de sol, cebola caramelizada, acelga e molho especial.', price:38},
    {id:'casa-duplo-cheddar-bacon', name:'Duplo Cheddar Bacon', desc:'Pão brioche, acompanha 2 carnes Gourmet 180 g, queijo cheddar, bacon, cebola caramelizada, acelga e molho especial.', price:39}
  ]},
  {id:'smash', name:'Casa Smash', items:[
    {id:'smash-cheddar', name:'Smash Cheddar', desc:'Pão brioche, acompanha carne smash gourmet 80 g, queijo cheddar, cebola caramelizada, acelga e molho especial.', price:23},
    {id:'smash-cheddar-bacon', name:'Smash Cheddar Bacon', desc:'Pão brioche, acompanha carne smash gourmet 80 g, queijo cheddar, bacon, cebola caramelizada, acelga e molho especial.', price:27},
    {id:'smash-cheese', name:'Smash Cheese', desc:'Pão brioche, acompanha carne smash gourmet 80 g, cream cheese, cebola caramelizada, acelga e molho especial.', price:23},
    {id:'smash-cheese-bacon', name:'Smash Cheese Bacon', desc:'Pão brioche, acompanha carne smash gourmet 80 g, cream cheese, bacon, cebola caramelizada, acelga e molho especial.', price:27},
    {id:'smash-x-coalho', name:'Smash X Coalho', desc:'Pão brioche, acompanha carne smash gourmet 80 g, queijo coalho, cebola caramelizada, acelga e molho especial.', price:27},
    {id:'duplo-smash-cheddar', name:'Duplo Smash Cheddar', desc:'Pão brioche, acompanha 2 carnes smash gourmet 80 g, queijo cheddar, cebola caramelizada, acelga e molho especial.', price:30},
    {id:'duplo-smash-cheese', name:'Duplo Smash Cheese', desc:'Pão brioche, acompanha 2 carnes smash gourmet 80 g, cream cheese, cebola caramelizada, acelga e molho especial.', price:29}
  ]},
  {id:'beirutes', name:'Beirutes', items:[
    {id:'beirute-frango', name:'Beirute de frango', desc:'Frango em cubos, queijo mussarela, cebola caramelizada, acelga, batata frita e molho especial.', price:45},
    {id:'beirute-carne', name:'Beirute de carne', desc:'Isca de carne, cebola caramelizada, acelga, batata frita e molho especial.', price:55},
    {id:'beirute-misto', name:'Beirute misto', desc:'Carne e frango: isca de carne, frango em cubos, cebola caramelizada, acelga, batata frita e molho especial.', price:55},
    {id:'beirute-nordestino', name:'Beirute nordestino', desc:'Carne desfiada, queijo coalho, cebola caramelizada, acelga, batata frita e molho especial.', price:57}
  ]},
  {id:'pizzas', name:'Pizzas da Casa', items:[
    {id:'pizza-media', name:'Pizza média', desc:'6 fatias. Escolha o sabor.', price:null, from:39},
    {id:'pizza-grande-meio', name:'Pizza grande (meio a meio)', desc:'8 fatias. Escolha 2 sabores, um para cada metade.', price:null, from:53},
    {id:'pizza-calabresa', name:'Pizza calabresa', desc:'Molho de tomate, mussarela, calabresa, cebola e orégano. Grande, 8 fatias.', price:56},
    {id:'pizza-doce', name:'Pizza doce', desc:'Mussarela e chocolate. Grande, 8 fatias.', price:53},
    {id:'pizza-frango-cheese', name:'Pizza frango com cheese', desc:'Molho de tomate, mussarela, frango, cream cheese e orégano. Grande, 8 fatias.', price:74},
    {id:'pizza-nordestina', name:'Pizza nordestina', desc:'Molho de tomate, mussarela, carne de sol, queijo coalho e orégano. Grande, 8 fatias.', price:81},
    {id:'pizza-costelinha', name:'Pizza de costelinha', desc:'Molho de tomate, mussarela, costela bovina, barbecue e orégano. Grande, 8 fatias.', price:81},
    {id:'pizza-romeu-julieta', name:'Pizza de Romeu e Julieta', desc:'Mussarela, goiabada e cream cheese. Grande, 8 fatias.', price:53},
    {id:'pizza-mussarela', name:'Pizza de mussarela', desc:'Molho de tomate, mussarela e orégano. Grande, 8 fatias.', price:54},
    {id:'pizza-tres-queijos', name:'Pizza de três queijos', desc:'Molho de tomate, mussarela, cheddar, cream cheese e orégano. Grande, 8 fatias.', price:54},
    {id:'pizza-cartola', name:'Pizza cartola', desc:'Mussarela, banana, açúcar, leite condensado e canela. Grande, 8 fatias.', price:56},
    {id:'pizza-frango', name:'Pizza de frango', desc:'Molho de tomate, mussarela, frango e orégano. Grande, 8 fatias.', price:63},
    {id:'pizza-camarao-cheese', name:'Pizza camarão com cheese', desc:'Molho de tomate, mussarela, camarão, cream cheese e orégano. Grande, 8 fatias.', price:84}
  ]},
  {id:'gelados', name:'Gelados', items:[
    {id:'picole', name:'Picolé Frisabor', desc:'Picolé saboroso da Frisabor.', price:null, from:5.5},
    {id:'acai-250', name:'Açaí no pote de 250 ml', desc:'Açaí de 250 ml acompanhado de leite em pó, leite condensado, granola e banana.', price:15},
    {id:'acai-500', name:'Açaí no pote de 500 ml', desc:'Açaí de 500 ml acompanhado de leite em pó, leite condensado, granola e banana.', price:20},
    {id:'taca-acai', name:'Taça de açaí', desc:'Apenas para consumo na loja.', price:20}
  ]},
  {id:'sobremesas', name:'Sobremesas da Casa', items:[
    {id:'pudim', name:'Pudim', desc:'', price:12},
    {id:'tortinha', name:'Tortinha da Casa', desc:'', price:18},
    {id:'brownie', name:'Brownie', desc:'', price:10}
  ]},
  {id:'drinks', name:'Drinks', items:[
    {id:'soda-italiana', name:'Soda italiana', desc:'Maçã verde, morango.', price:11},
    {id:'pink-limonade', name:'Pink limonade', desc:'', price:18},
    {id:'drink-tropical', name:'Drink tropical', desc:'', price:18},
    {id:'caipifruit', name:'Caipifruit', desc:'', price:18},
    {id:'taca-vinho', name:'Taça de vinho', desc:'', price:25}
  ]},
  {id:'bebidas', name:'Bebidas', items:[
    {id:'coca-1l', name:'Coca-Cola 1 L', desc:'', price:14},
    {id:'coca-1l-ls', name:'Coca-Cola 1 L LS', desc:'Apenas para consumo no local.', price:14},
    {id:'coca-zero-1l', name:'Coca-Cola Zero 1 L', desc:'', price:14},
    {id:'antartica-1l', name:'Antártica 1 L', desc:'', price:12, tag:'Destaque'},
    {id:'coca-ks', name:'Coca-Cola 290 ml KS', desc:'Bebida gelada. Apenas para consumo no local.', price:8},
    {id:'coca-zero-ks', name:'Coca-Cola Zero 290 ml KS', desc:'Apenas para consumo no local.', price:8},
    {id:'fanta-ks', name:'Fanta 290 ml KS', desc:'Bebida gelada. Apenas para consumo no local.', price:8},
    {id:'suco-morango', name:'Suco de morango 400 ml', desc:'Apenas para consumo no local.', price:12},
    {id:'coca-lata', name:'Coca-Cola lata 350 ml', desc:'', price:8, tag:'Destaque'},
    {id:'coca-zero-lata', name:'Coca-Cola Zero lata 350 ml', desc:'', price:8},
    {id:'antartica-lata', name:'Antártica lata 350 ml', desc:'', price:7},
    {id:'sprite-lata', name:'Sprite lata 350 ml', desc:'', price:7},
    {id:'fanta-zero-lata', name:'Fanta Zero lata 350 ml', desc:'', price:7},
    {id:'coca-250', name:'Coca-Cola 250 ml', desc:'', price:5},
    {id:'coca-zero-250', name:'Coca-Cola Zero 250 ml', desc:'', price:5},
    {id:'antartica-200', name:'Antártica 200 ml', desc:'Bebida gelada.', price:3.5},
    {id:'agua', name:'Água mineral 500 ml', desc:'', price:4},
    {id:'agua-gas', name:'Água com gás 330 ml', desc:'', price:5},
    {id:'h2o', name:'H2O Limoneto', desc:'', price:8, tag:'Destaque'},
    {id:'kapo', name:'Kapo laranja', desc:'', price:5},
    {id:'monster', name:'Energético Monster', desc:'', price:15},
    {id:'redbull', name:'Red Bull 250 ml', desc:'', price:17},
    {id:'delvalle-laranja', name:'Del Valle laranja 450 ml', desc:'', price:8},
    {id:'delvalle-uva', name:'Del Valle uva 450 ml', desc:'', price:8}
  ]},
  {id:'embalagens', name:'Embalagens', items:[
    {id:'emb', name:'Embalagem', desc:'', price:2},
    {id:'emb-pizza', name:'Embalagem de pizza', desc:'', price:5}
  ]}
];
