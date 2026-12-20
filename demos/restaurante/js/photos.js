const CUSTOM = {};   /* fotos enviadas pelo admin (preenchido por data.js) */
const PEXELS = {'coxa-batata':14661493,'strogonoff':1998918,'frango-cubos':8996122,'frango-milanesa':30736875,'picanha':4765772,'carne-sol':8694617,'isca-coxao':8963375,'parmegiana':32449863,'batata-p':1586942,'picole':1028432,'emb':12725411,'emb-pizza':4773767,'pudim':18089587,'tortinha':6378949,'brownie':5386663,'suco-morango':8805097,'coca-ks':2983100,'coca-lata':13045535,'coca-zero-250':10902848,'fanta-ks':17408558,'antartica-lata':32183186,'agua':35020123,'redbull':17423277,'coca-zero-ks':4113630};
const pexelsUrl = id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;
const OFF = {'coca-1l':'789/490/001/1715/front_pt.11.400.jpg','coca-250':'000/007/891/2908/front_pt.3.400.jpg','fanta-zero-lata':'780/161/067/1016/front_es.9.400.jpg','antartica-200':'789/199/101/4908/front_fr.34.400.jpg','agua-gas':'789/627/900/0574/front_pt.7.400.jpg','h2o':'789/284/081/2850/front_pt.25.400.jpg','kapo':'789/490/056/3702/front_pt.3.400.jpg','monster':'070/847/022/0156/front_pt.3.400.jpg','delvalle-laranja':'789/834/143/0111/front_pt.3.400.jpg','delvalle-uva':'789/834/143/0098/front_pt.18.400.jpg'};
const offUrl = i => 'https://images.openfoodfacts.org/images/products/' + OFF[i.id].replace('.400.jpg','.full.jpg');
const isPk = i => !CUSTOM[i.id] && !!OFF[i.id];
const pkStyle = i => isPk(i) ? ` style="--pk:url('${photoUrl(i)}')"` : '';
const bigUrl = i => photoUrl(i);
/* as páginas ficam em html/, então as fotos locais vêm de ../fotos/ (o app e o export.js não têm location: usam fotos/) */
const FOTOS = typeof location !== 'undefined' && /\/html\//.test(location.pathname) ? '../fotos/' : 'fotos/';
/* Fotos do cardápio: ilustrações próprias (fotos/*.svg), escolhidas pelo tipo do prato. Fotos de estoque e de embalagens (OFF/PEXELS) continuam onde existem. */
const ILUS_REGRAS = [
  [/^combo|^trio/, 'combo'], [/^big-casa$/, 'burger-duplo-bacon'],
  [/duplo.*bacon|clone.*bacon/, 'burger-duplo-bacon'], [/duplo|^clone/, 'burger-duplo'],
  [/bacon/, 'burger-bacon'], [/^casa-(picanha|nordestino|burguer|carne-sol)$/, 'burger'],
  [/^(casa|smash)/, 'burger-cheese'], [/^beirute/, 'beirute'],
  [/pizza-(doce|romeu)/, 'pizza-doce'], [/pizza-(mussarela|tres|frango|camarao)/, 'pizza-queijo'], [/^pizza/, 'pizza-calabresa'],
  [/^batata|picanha-fritas/, 'batata'], [/coxinha|bolinho|coxao|espetinho/, 'salgados'], [/^salada/, 'salada'],
  [/macaxeira|^coxa-batata|^entradinha/, 'prato'], [/^picole/, 'picole'], [/acai/, 'acai'], [/^pudim/, 'pudim'], [/tortinha|brownie/, 'bolo'],
  [/soda-italiana/, 'drink-azul'], [/pink-limonade/, 'drink-rosa'], [/drink-tropical/, 'drink-laranja'], [/caipifruit/, 'drink-verde'],
  [/suco-morango/, 'drink-vermelho'], [/taca-vinho/, 'taca']
];
const ilus = i => { const r = ILUS_REGRAS.find(([re]) => re.test(i.id)); return FOTOS + (r ? r[1] : (i.catId === 'bebidas' || i.catId === 'drinks' ? 'garrafa' : 'prato')) + '.svg'; };
const photoUrl = i => CUSTOM[i.id] ? CUSTOM[i.id] : OFF[i.id] ? offUrl(i) : PEXELS[i.id] ? pexelsUrl(PEXELS[i.id]) : ilus(i);
