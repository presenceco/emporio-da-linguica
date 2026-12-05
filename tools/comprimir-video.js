// Comprime um vídeo para a página e gera a capa em WebP.
// Uso: node tools/comprimir-video.js "C:\caminho\corte.mp4" corte 4
//   2º argumento: nome do arquivo gerado
//   3º argumento: segundo do vídeo que vira a capa (padrão: 1)
//   --com-audio mantém o som (por padrão o som é removido)
//   --de=31 --ate=47 usa só esse trecho (em segundos); a capa continua contada no vídeo inteiro
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const comAudio = args.includes('--com-audio');
const opcao = (chave) => args.find((a) => a.startsWith(`--${chave}=`))?.split('=')[1];
const de = opcao('de');
const ate = opcao('ate');
const [entrada, nome, capaEm = '1'] = args.filter((a) => !a.startsWith('--'));
if (!entrada || !nome) {
  console.log('Uso: node tools/comprimir-video.js <video> <nome> [segundo-da-capa] [--com-audio] [--de=s] [--ate=s]');
  process.exit(1);
}

function acharFfmpeg() {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return 'ffmpeg'; } catch { /* procura no winget */ }
  const base = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages');
  if (fs.existsSync(base)) {
    const achado = fs.readdirSync(base, { recursive: true }).find((f) => String(f).endsWith('ffmpeg.exe'));
    if (achado) return path.join(base, String(achado));
  }
  throw new Error('FFmpeg não encontrado. Instale com: winget install Gyan.FFmpeg.Essentials');
}

const ffmpeg = acharFfmpeg();
const raiz = path.join(__dirname, '..');
const video = path.join(raiz, 'assets', 'videos', `${nome}.mp4`);
const capa = path.join(raiz, 'assets', 'capas', `${nome}.webp`);
fs.mkdirSync(path.dirname(video), { recursive: true });
fs.mkdirSync(path.dirname(capa), { recursive: true });

const escala = "scale='min(720,iw)':-2"; // no máximo 720 px de largura (vídeo em pé), sem ampliar
const audio = comAudio ? ['-c:a', 'aac', '-b:a', '64k', '-ac', '1'] : ['-an'];

execFileSync(ffmpeg, ['-v', 'error', '-y',
  ...(de ? ['-ss', de] : []), ...(ate ? ['-to', ate] : []), '-i', entrada, '-vf', escala,
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-maxrate', '900k', '-bufsize', '1800k',
  '-pix_fmt', 'yuv420p', '-profile:v', 'main', ...audio,
  '-movflags', '+faststart', '-map_metadata', '-1', video], { stdio: 'inherit' });

execFileSync(ffmpeg, ['-v', 'error', '-y', '-ss', capaEm, '-i', entrada, '-frames:v', '1', '-vf', escala,
  '-c:v', 'libwebp', '-quality', '70', capa], { stdio: 'inherit' });

const antes = fs.statSync(entrada).size;
const depois = fs.statSync(video).size;
console.log(`${nome}: ${(antes / 1048576).toFixed(2)} MB -> ${(depois / 1048576).toFixed(2)} MB | capa ${(fs.statSync(capa).size / 1024).toFixed(0)} KB`);
