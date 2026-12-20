/* Lista plana dos itens (depois de data.js aplicar as edições do admin) */
const ALL = MENU.flatMap(c => c.items.map(i => ({...i, opts:OPTS[i.id], cat:c.name, catId:c.id})));
const byId = Object.fromEntries(ALL.map(i => [i.id, i]));
/* refaz a lista quando chega um cardápio novo do servidor (sync.js) */
function montarCatalogo(){
  ALL.splice(0, ALL.length, ...MENU.flatMap(c => c.items.map(i => ({...i, opts:OPTS[i.id], cat:c.name, catId:c.id}))));
  Object.keys(byId).forEach(k => delete byId[k]);
  ALL.forEach(i => byId[i.id] = i);
}
