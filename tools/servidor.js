// Servidor local para testar a página: node tools/servidor.js  ->  http://localhost:4173
const http = require('http');
const fs = require('fs');
const path = require('path');

const raiz = path.resolve(__dirname, '..');
const porta = Number(process.env.PORT) || 4173;
const tipos = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4',
};

http.createServer((pedido, resposta) => {
  const url = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
  const arquivo = path.join(raiz, url.endsWith('/') ? `${url}index.html` : url);
  const proibido = path.relative(raiz, arquivo).split(path.sep).some((p) => p.startsWith('.'));
  if (!arquivo.startsWith(raiz + path.sep) || proibido || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) {
    resposta.writeHead(404).end('Nao encontrado');
    return;
  }
  const total = fs.statSync(arquivo).size;
  const cabecalhos = { 'Content-Type': tipos[path.extname(arquivo)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  const faixa = /bytes=(\d+)-(\d*)/.exec(pedido.headers.range || '');
  if (faixa) {
    const inicio = Number(faixa[1]);
    const fim = faixa[2] ? Math.min(Number(faixa[2]), total - 1) : total - 1;
    if (inicio > fim) { resposta.writeHead(416, { 'Content-Range': `bytes */${total}` }).end(); return; }
    resposta.writeHead(206, { ...cabecalhos, 'Content-Range': `bytes ${inicio}-${fim}/${total}`, 'Content-Length': fim - inicio + 1 });
    fs.createReadStream(arquivo, { start: inicio, end: fim }).pipe(resposta);
    return;
  }
  resposta.writeHead(200, { ...cabecalhos, 'Content-Length': total });
  fs.createReadStream(arquivo).pipe(resposta);
}).listen(porta, '127.0.0.1', () => console.log(`Pagina em http://localhost:${porta}`));
