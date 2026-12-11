// Confere o catalogo.json antes de publicar: node tools/conferir.js
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
let dados;
try {
  dados = JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'catalogo.json'), 'utf8'));
} catch (erro) {
  console.log(`ERRO: o catalogo.json está com a escrita quebrada (falta vírgula ou aspas?).\n${erro.message}`);
  process.exit(1);
}

const erros = [];
const pendencias = [];
const existe = (arquivo, onde) => { if (!fs.existsSync(path.join(raiz, arquivo))) erros.push(`${onde}: arquivo não encontrado: ${arquivo}`); };

function percorrer(valor, onde) {
  if (valor === 'TODO') pendencias.push(`falta preencher: ${onde}`);
  else if (valor && typeof valor === 'object') {
    if (valor.confirmado === false) pendencias.push(`falta confirmar com o cliente: ${onde} (${valor.valor})`);
    Object.entries(valor).forEach(([chave, v]) => percorrer(v, `${onde}.${chave}`.replace(/^\./, '')));
  }
}
percorrer(dados, '');

if (!/^\d{12,13}$/.test(dados.contato.whatsapp)) erros.push('contato.whatsapp deve ter só números, com 55 e DDD.');
dados.sabores.forEach((s) => {
  if (typeof s.preco_kg !== 'number') erros.push(`${s.nome}: preco_kg deve ser número sem aspas (ex.: 38 ou 38.5).`);
  if (s.foto && s.foto !== 'TODO') [240, 360, 480].forEach((l) => existe(`assets/fotos/${s.foto}-${l}.webp`, s.nome));
});
[...dados.etapas, ...dados.entregas].forEach((item) => {
  if (!item.video || item.video === 'TODO') return;
  existe(item.video.arquivo, item.titulo || item.legenda);
  existe(item.video.capa, item.titulo || item.legenda);
});
(dados.fabrica?.fotos || []).forEach((f) => {
  const nomes = (f.fotos || [f.foto]).filter((n) => n && n !== 'TODO');
  const larguras = nomes.length > 1 ? [240, 480] : [480, 900];
  nomes.forEach((n) => larguras.forEach((l) => existe(`assets/fabrica/${n}-${l}.webp`, `Fábrica: ${f.legenda}`)));
});
if (fs.readFileSync(path.join(raiz, 'index.html'), 'utf8').includes('SEU-DOMINIO')) pendencias.push('falta definir o domínio (node tools/definir-dominio.js)');

if (pendencias.length) console.log(`Pendências (não impedem publicar):\n- ${pendencias.join('\n- ')}\n`);
if (erros.length) { console.log(`ERROS:\n- ${erros.join('\n- ')}`); process.exit(1); }
console.log('catalogo.json OK.');
