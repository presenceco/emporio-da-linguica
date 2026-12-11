# Empório Linguiça: página de catálogo

Site estático (HTML, CSS e JS puros), feito para celular. Não tem pedido pela página: todo contato vai para o WhatsApp.

Tudo o que muda fica em **`data/catalogo.json`**. Não é preciso mexer no HTML para trocar preço ou vídeo.

## Ver no computador

```
node tools/servidor.js
```

Abra http://localhost:4173. Abrir o `index.html` com dois cliques não funciona, porque o navegador não deixa ler o JSON assim.

## Trocar um preço

1. Abra `data/catalogo.json` e ache o sabor.
2. Mude `preco_kg`. Use número sem aspas e sem "R$": `38` ou `38.50` (ponto, não vírgula).
3. Atualize `precos_validos_a_partir_de` e deixe `"confirmado": true`.
4. Rode `node tools/conferir.js`. Ele avisa se faltou vírgula, aspas ou arquivo.
5. Publique.

O "a partir de R$ ..." do topo e a quantidade de sabores se calculam sozinhos.

Outros campos: `pedido_minimo_kg` e `peso_pacote_g` atualizam todos os textos que usam esses números (`{pedido_minimo_kg}` e `{peso_pacote_g}`).

## Sabor novo ou foto nova

Gere três larguras da foto (240, 360 e 480 px, proporção 4:5) em `assets/fotos/`:

```
ffmpeg -i foto.jpg -vf scale=240:-2 assets/fotos/maria-bonita-240.webp
ffmpeg -i foto.jpg -vf scale=360:-2 assets/fotos/maria-bonita-360.webp
ffmpeg -i foto.jpg -vf scale=480:-2 assets/fotos/maria-bonita-480.webp
```

No JSON, troque `"foto": "TODO"` por `"foto": "maria-bonita"`. `cor_rotulo` é a cor da faixa do cartão; use uma cor escura, igual à do rótulo da embalagem, para o nome em branco continuar legível.

## Trocar ou adicionar um vídeo

1. Peça o vídeo original (no WhatsApp, enviado como **documento**).
2. Comprima e gere a capa. O último número é o segundo do vídeo que vira a capa:

```
node tools/comprimir-video.js "C:\caminho\corte.mp4" corte 4
```

Para usar só um trecho, informe o começo e o fim em segundos (a capa continua contada no vídeo inteiro):

```
node tools/comprimir-video.js "C:caminhopreparo.mp4" vacuo 38 --de=31 --ate=47
```

3. No JSON, troque `"video": "TODO"` por:

```json
"video": {
  "arquivo": "assets/videos/corte.mp4",
  "capa": "assets/capas/corte.webp",
  "duracao": "0:35",
  "descricao": "Carne sendo cortada na fábrica",
  "foco": "50% 50%"
}
```

`foco` escolhe qual parte da capa aparece (`50% 0%` é o topo, `50% 100%` é a base).

Ao substituir um vídeo ou foto, use um **nome novo** (ex.: `corte-2`). Com o mesmo nome, quem já abriu a página pode ver o antigo por um dia.

O som é removido por padrão. Para manter, acrescente `--com-audio`.

O FFmpeg é instalado com `winget install Gyan.FFmpeg.Essentials`.

## Fotos da fábrica

Ficam em `assets/fabrica/` e são listadas em `fabrica.fotos` no JSON. Há dois tipos:

- Foto deitada (4:3), na largura toda: `{ "foto": "bancada", "formato": "largo", "legenda": "..." }`. Gere 480 e 900 px de largura.
- Colagem de duas fotos em pé (3:4) com uma frase só: `{ "fotos": ["embutidora", "freezers"], "formato": "colagem", "legenda": "..." }`. Gere 240 e 480 px de cada.

```
ffmpeg -i foto.jpg -vf scale=480:-2 -quality 74 assets/fabrica/camara-480.webp
ffmpeg -i foto.jpg -vf scale=900:-2 -quality 74 assets/fabrica/camara-900.webp
```

O texto sobre a empresa fica em `fabrica.texto`. `fabrica.historia` (ano de fundação, quem começou etc.) está como `"TODO"` até o cliente contar.

## Campos "TODO" e "confirmado": false

- `"TODO"`: dado que falta. O item não aparece na página; etapa sem vídeo mostra "Vídeo em breve".
- `"confirmado": false`: **aparece na página**, mas veio do design como exemplo. Confirme com o cliente antes de publicar.

`node tools/conferir.js` lista tudo o que ainda falta.

## Publicar na Vercel

1. Suba o repositório para o GitHub.
2. Na Vercel: **Add New → Project**, escolha o repositório, preset **Other**, sem comando de build. Publique.
3. Com o endereço em mãos, grave nas metatags e suba de novo:

```
node tools/definir-dominio.js https://SEU-ENDERECO.vercel.app
```

Sem esse passo a prévia do WhatsApp aparece sem imagem. Para domínio próprio, adicione em **Settings → Domains** e rode o comando outra vez.

Para conferir a prévia, mande o link para você mesmo no WhatsApp. O WhatsApp guarda a prévia antiga por um tempo; para forçar, acrescente `?v=2` ao link.

## Se mudar o número do WhatsApp

Troque em `contato` no JSON. Os botões do `index.html` também têm o número como reserva (para o caso de o JSON não carregar): procure por `5586981745894` e `98174-5894` e troque.

A descrição que aparece no Google cita "Sete sabores". Se a quantidade mudar, ajuste a metatag `description` no `index.html`.

## Imagem de prévia

`assets/marca/previa.jpg` (1200×630) é uma foto de `tools/previa.html`. Para mudar, edite esse arquivo e capture a tela em 1200×630.

## Pastas

| Caminho | Conteúdo |
|---|---|
| `index.html`, `css/`, `js/` | A página |
| `data/catalogo.json` | Sabores, preços, condições, etapas, entregas e contato |
| `assets/` | Marca, fotos, vídeos e capas |
| `tools/` | Servidor local, compressão de vídeo, conferência e domínio |
