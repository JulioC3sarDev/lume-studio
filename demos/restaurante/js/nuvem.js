/* DEMONSTRAÇÃO: sem conexão com banco de dados. O pedido é simulado neste navegador. */
const NUVEM = (() => {
  const off = () => { const e = new Error('demonstração'); e.status = 404; return Promise.reject(e); };
  return {
    marca: () => '', marcar: () => {},
    funcao: (nome) => nome === 'fazer_pedido' ? Promise.resolve(1000 + Math.floor(Math.random() * 900)) : off(),
    versao: () => Promise.resolve(''), baixar: () => Promise.resolve(null),
    logado: () => false, sair: () => {},
  };
})();
