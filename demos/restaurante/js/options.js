/* opções de cada prato (iguais às do sistema anterior): type one = escolha 1, multi = marcar, qty = quantidade; min>0 = obrigatório */
const FEIJAO = {t:'Escolha seu feijão', type:'one', min:0, c:[{n:'Feijão macassar'},{n:'Feijão mulato'}]};
const ACOMP = {t:'Acompanhamentos', type:'multi', min:1, max:5, ex:'Completo', c:[{n:'Completo'},{n:'Arroz'},{n:'Macarrão'},{n:'Farofa'},{n:'Batata frita'}]};
const ADICIONAIS = {t:'Adicionais do almoço', type:'qty', min:0, max:7, c:[{n:'Queijo coalho',p:8},{n:'Fritas',p:10},{n:'Arroz',p:10},{n:'Feijão mulato',p:10},{n:'Macarrão',p:10},{n:'Frango',p:10},{n:'Ovo',p:2},{n:'Feijão macassar',p:10}]};
const ALMOCO = [FEIJAO, ACOMP, ADICIONAIS];
const OPTS = {
  'batata-p': [
    {t:'Queijo ralado', type:'one', min:1, c:[{n:'Com queijo ralado'},{n:'Sem queijo ralado'}]},
    {t:'Molhos', type:'one', min:0, c:[{n:'Alho'},{n:'Milho'}]},
    {t:'Adicional', type:'one', min:0, c:[{n:'Creme cheddar',p:4}]}
  ],
  'coxa-batata': [
    {t:'Molhos', type:'one', min:0, c:[{n:'Milho'},{n:'Alho'},{n:'Sem molho'}]},
    {t:'Molho adicional', type:'qty', min:0, max:10, c:[{n:'Molho barbecue',p:2.5},{n:'Molho de alho',p:2.5},{n:'Molho de milho',p:2.5}]}
  ],
  'frango-cubos': ALMOCO, 'frango-milanesa': ALMOCO, 'picanha': ALMOCO, 'carne-sol': ALMOCO, 'isca-coxao': ALMOCO,
  'parmegiana': [{t:'Escolha sua opção', type:'one', min:1, def:0, c:[{n:'Macarrão'}]}],
  'tortinha': [{t:'Escolha a sua opção', type:'one', min:1, c:[{n:'Chocolate'},{n:'Duo'}]}],
  'brownie': [{t:'Sabor do seu brownie', type:'one', min:1, c:[{n:'Recheio de brigadeiro'},{n:'Recheio de brigadeiro branco'}]}],
  'suco-morango': [{t:'Opcional', type:'one', min:1, c:[{n:'Com leite',p:4},{n:'Sem leite'}]}],
  'picole': [{t:'Escolha o seu sabor', type:'one', min:1, c:[{n:'Delícia trufada',p:11.5},{n:'Chocolate kids',p:5.5},{n:'Amor perfeito',p:11.5},{n:'Brigadeiro artesanal',p:14.5},{n:'Unicórnio kids',p:8},{n:'Doce de leite',p:10}]}]
};

/* opções dos lanches, beirutes e pizzas (iguais às do sistema anterior em 24/11/2026) */
const VERDURA = {t:'Escolha a sua opção', type:'one', min:1, c:[{n:'Cebola caramelizada'},{n:'Acelga'},{n:'Sem verdura'}]};
const LANCHE = [
  VERDURA,
  {t:'Escolha seu molho', type:'one', min:1, c:[{n:'Molho de milho'},{n:'Sem molho'},{n:'Molho alho'},{n:'Ketchup'}]},
  {t:'Turbine seu lanche', type:'qty', min:0, max:10, c:[{n:'Batata fritas',p:12},{n:'Coca lata',p:6},{n:'Adicionar carne Gourmet',p:10},{n:'Adicionar carne smash',p:7},{n:'Adicionar cream cheese',p:5},{n:'Adicionar queijo coalho',p:7},{n:'Adicionar filé de frango',p:10},{n:'Adicionar queijo mussarela',p:4},{n:'Adicionar queijo cheddar',p:5},{n:'Adicionar bacon',p:5},{n:'Adicionar ovo',p:2}]}
];
const BEIRUTE = [
  VERDURA,
  {t:'Molhos', type:'multi', min:0, max:2, c:[{n:'Milho'},{n:'Alho'},{n:'Sem molho'}]},
  {t:'Molho adicional', type:'qty', min:0, max:10, c:[{n:'Molho barbecue',p:2.5},{n:'Molho de alho',p:2.5},{n:'Molho de milho',p:2.5}]}
];
const PIZZA = [
  {t:'Bordas', type:'one', min:0, c:[{n:'Borda de cheese',p:15},{n:'Borda de cheddar',p:15},{n:'Borda de chocolate',p:15}]},
  {t:'Molhos', type:'one', min:0, c:[{n:'Milho'},{n:'Alho'},{n:'Sem molho'}]}
];
['big-casa','smash-cheddar-bacon-promo','smash-cheese-bacon-promo',
 'clone-2-smash-cheddar-bacon','clone-2-smash-cheese-bacon','clone-2-smash-x-coalho','clone-2-smash-cheddar','clone-2-casa-x-burguer','clone-2-casa-cheddar','clone-2-casa-x-coalho','clone-2-casa-cheese',
 'casa-picanha','casa-nordestino','casa-burguer','casa-x-burguer','casa-cheese','casa-cheese-bacon','casa-cheddar','casa-cheddar-bacon','casa-x-bacon','casa-x-coalho','casa-duplo-cheese','casa-carne-sol','casa-duplo-cheddar-bacon',
 'smash-cheddar','smash-cheddar-bacon','smash-cheese','smash-cheese-bacon','smash-x-coalho','duplo-smash-cheddar','duplo-smash-cheese'
].forEach(id => { OPTS[id] = LANCHE; });
['beirute-frango','beirute-carne','beirute-misto','beirute-nordestino'].forEach(id => { OPTS[id] = BEIRUTE; });
['pizza-calabresa','pizza-doce','pizza-frango-cheese','pizza-nordestina','pizza-costelinha','pizza-romeu-julieta','pizza-mussarela','pizza-tres-queijos','pizza-cartola','pizza-frango','pizza-camarao-cheese'].forEach(id => { OPTS[id] = PIZZA; });

/* pizzas: média (preço por sabor) e grande meio a meio (cada metade custa metade do preço da grande) */
const BORDAS = {t:'Bordas', type:'one', min:0, c:[{n:'Borda de cheese',p:15},{n:'Borda de cheddar',p:15},{n:'Borda de chocolate',p:15}]};
const MOLHOS_PIZZA = {t:'Molhos', type:'one', min:0, c:[{n:'Alho'},{n:'Milho'}]};
OPTS['pizza-media'] = [
  {t:'Sabores', type:'one', min:1, c:[{n:'Frango',p:53},{n:'Frango com cheese',p:58},{n:'Mussarela',p:43},{n:'Calabresa',p:45},{n:'Romeu e Julieta',p:40},{n:'Doce',p:40},{n:'Cartola',p:39},{n:'Três queijos',p:43},{n:'Camarão com cheese',p:70},{n:'Nordestina',p:65},{n:'Costelinha',p:65}]},
  BORDAS, MOLHOS_PIZZA
];
OPTS['pizza-grande-meio'] = [
  {t:'Sabor (escolha 2)', type:'multi', min:2, max:2, c:[{n:'Mussarela',p:27},{n:'Frango',p:31.5},{n:'Frango com cheese',p:37},{n:'Camarão com cheese',p:42},{n:'Calabresa',p:28},{n:'Costelinha',p:40.5},{n:'Nordestina',p:40.5},{n:'Três queijos',p:27},{n:'Romeu e Julieta',p:26.5},{n:'Doce',p:26.5},{n:'Cartola',p:28}]},
  BORDAS, MOLHOS_PIZZA
];

/* combos */
const VERDURA2 = {t:'Escolha a sua opção', type:'multi', min:1, max:2, c:[{n:'Cebola caramelizada'},{n:'Acelga'},{n:'Sem verdura'}]};
const MOLHO2 = {t:'Escolha seu molho', type:'multi', min:1, max:2, c:[{n:'Molho de milho'},{n:'Sem molho'},{n:'Molho alho'},{n:'Ketchup'}]};
OPTS['combo-cheddar-bacon'] = [VERDURA2, MOLHO2];
OPTS['trio-perfeito'] = [VERDURA2, MOLHO2];
OPTS['combo-kids'] = [VERDURA2, {t:'Escolha seu molho', type:'one', min:1, c:[{n:'Molho de milho'},{n:'Sem molho'},{n:'Molho alho'},{n:'Ketchup'}]}, {t:'Escolha sua bebida', type:'one', min:1, c:[{n:'Del Valle'},{n:'Kapo'}]}];

/* açaí */
const ACAI_BASE = {t:'Escolha a base', type:'multi', min:0, max:4, c:[{n:'Leite em pó'},{n:'Granola'},{n:'Leite condensado'},{n:'Sem nenhum cereal'}]};
const ACAI_FRUTA = {t:'Escolha sua opção', type:'multi', min:1, max:2, c:[{n:'Banana'},{n:'Sem fruta'}]};
const ACAI_ADIC = {t:'Adicional', type:'qty', min:0, max:5, c:[{n:'Banana',p:2.5}]};
const ACAI_GUL = {t:'Adicional de guloseimas', type:'qty', min:0, max:7, c:[{n:'Paçoca',p:2.5},{n:'M&M',p:2.5},{n:'Ovomaltine',p:4},{n:'Leite condensado',p:2.5},{n:'Calda de morango',p:2.5},{n:'Calda de chocolate',p:2.5},{n:'Leite em pó',p:2.5}]};
OPTS['acai-250'] = [ACAI_BASE, ACAI_FRUTA, ACAI_ADIC, ACAI_GUL];
OPTS['acai-500'] = [ACAI_BASE, ACAI_FRUTA, {t:'Adicional de sorvete', type:'one', min:0, c:[{n:'Meio a meio chocolate',p:4},{n:'Meio a meio sensação',p:4},{n:'Meio a meio cupuaçu',p:4}]}, ACAI_ADIC, ACAI_GUL];
OPTS['taca-acai'] = [{t:'Recheio', type:'multi', min:1, max:2, c:[{n:'M&M'}]}, ACAI_FRUTA, {t:'Recheio adicional', type:'qty', min:0, max:6, c:[{n:'M&M',p:2.5}]}];

/* drinks */
OPTS['soda-italiana'] = [{t:'Sabor', type:'one', min:1, c:[{n:'Maçã verde'},{n:'Morango'}]}];
