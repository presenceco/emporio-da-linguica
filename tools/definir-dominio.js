// Coloca o endereço do site nas metatags da prévia do WhatsApp.
// Uso: node tools/definir-dominio.js https://emporiolinguica.vercel.app
const fs = require('fs');
const path = require('path');

const dominio = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https:\/\/[\w.-]+$/.test(dominio)) {
  console.log('Uso: node tools/definir-dominio.js https://seu-dominio.com.br');
  process.exit(1);
}
const arquivo = path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(arquivo, 'utf8')
  .replace(/(<meta property="og:url" content=")https:\/\/[^/"]+/, `$1${dominio}`)
  .replace(/(<meta property="og:image" content=")https:\/\/[^/"]+/, `$1${dominio}`);
fs.writeFileSync(arquivo, html);
console.log(`Domínio definido: ${dominio}`);
