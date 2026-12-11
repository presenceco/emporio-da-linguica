/* Lê data/catalogo.json e monta a página. Para mudar preços e vídeos, edite o JSON. */
(() => {
  'use strict';

  const $ = (seletor) => document.querySelector(seletor);
  const $$ = (seletor) => document.querySelectorAll(seletor);

  const falta = (v) => v === undefined || v === null || v === '' || v === 'TODO';
  const valorDe = (v) => (v && typeof v === 'object' ? v.valor : v);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const dois = (n) => String(n).padStart(2, '0');
  const icone = (nome, classe = 'icone') => `<svg class="${classe}" aria-hidden="true"><use href="#i-${esc(nome)}"/></svg>`;
  const reais = (n, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: 2 });

  let dados;

  /* Preenche {pedido_minimo_kg} etc. e impede que "15 kg" quebre em duas linhas. */
  const texto = (modelo) => String(modelo)
    .replace(/\{(\w+)\}/g, (tudo, chave) => ({
      pedido_minimo_kg: dados.pedido_minimo_kg,
      peso_pacote_g: dados.peso_pacote_g,
      total_sabores: dados.sabores.length,
    }[chave] ?? tudo))
    .replace(/(\d) (kg|g)\b/g, '$1 $2')
    .replace(/R\$ /g, 'R$ ');
  const t = (modelo) => esc(texto(modelo));

  function contato() {
    const c = dados.contato;
    const link = `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(c.mensagem)}`;
    $$('[data-whats]').forEach((a) => { a.href = link; });
    $('[data-telefone]').textContent = c.telefone_exibicao;

    const endereco = falta(c.endereco) ? '' : c.endereco;
    const horario = falta(valorDe(c.horario)) ? '' : valorDe(c.horario);
    if (!endereco && !horario) return;
    $('#lista-local').innerHTML = `<li>
      <span class="ficha-icone">${icone(endereco ? 'local' : 'relogio')}</span>
      <div>
        <small>${endereco ? 'Endereço da fábrica' : 'Horário de atendimento'}</small>
        <strong>${t(endereco || horario)}</strong>
        ${endereco && horario ? `<span>${t(horario)}</span>` : ''}
      </div>
    </li>`;
  }

  function destaques() {
    const menor = Math.min(...dados.sabores.map((s) => s.preco_kg));
    const casas = Number.isInteger(menor) ? 0 : 2;
    $('[data-destaque="sabores"]').textContent = dados.sabores.length;
    $('[data-destaque="preco"]').innerHTML = `<small>R$</small>${reais(menor, casas)}`;
    $('[data-destaque="minimo"]').textContent = `${dados.pedido_minimo_kg} kg`;
    $$('[data-modelo]').forEach((el) => { el.textContent = texto(el.dataset.modelo); });

    const validade = valorDe(dados.precos_validos_a_partir_de);
    if (!falta(validade)) {
      $$('[data-validade]').forEach((el) => {
        el.textContent = `Preços válidos a partir de ${validade}`;
        el.hidden = false;
      });
    }
  }

  function fotoDoSabor(s) {
    if (falta(s.foto)) {
      return `<div class="sem-foto">
        <img src="assets/marca/icone-chama.webp" alt="" width="215" height="195" loading="lazy">
        <span>${icone('camera')}Foto chegando em breve</span>
      </div>`;
    }
    const base = `assets/fotos/${esc(s.foto)}`;
    return `<img src="${base}-480.webp" srcset="${base}-240.webp 240w, ${base}-360.webp 360w, ${base}-480.webp 480w"
      sizes="(min-width: 480px) 448px, calc(100vw - 32px)" width="480" height="600" loading="lazy" decoding="async"
      alt="Linguiça ${esc(s.nome.toLowerCase())}, embalada a vácuo">`;
  }

  function sabores() {
    $('#lista-sabores').innerHTML = dados.sabores.map((s) => `
      <article class="sabor${s.novo ? ' novo' : ''}" style="--rotulo: ${esc(s.cor_rotulo || '')}">
        <div class="sabor-foto">
          ${fotoDoSabor(s)}
          ${s.novo ? '<span class="etiqueta etiqueta-novo">Novo sabor</span>' : `<span class="etiqueta">${esc(s.tipo)}</span>`}
          ${s.etiqueta ? `<span class="etiqueta etiqueta-direita">${esc(s.etiqueta)}</span>` : ''}
        </div>
        <h3>${esc(s.nome)}</h3>
        <div class="sabor-corpo">
          <p>${t(s.descricao)}</p>
          <p class="preco"><strong><small>R$</small>${reais(s.preco_kg)}</strong> <span>por kg</span></p>
        </div>
      </article>`).join('');
  }

  function condicoes() {
    $('#lista-condicoes').innerHTML = dados.condicoes
      .filter((c) => !falta(c.valor))
      .map((c) => `<li>
        <span class="ficha-icone">${icone(c.icone)}</span>
        <div>
          <small>${esc(c.rotulo)}</small>
          <strong>${t(c.valor)}</strong>
          ${falta(c.detalhe) ? '' : `<span>${t(c.detalhe)}</span>`}
        </div>
      </li>`).join('');
  }

  function blocoVideo(video, breve) {
    if (falta(video) || falta(video.arquivo)) {
      return `<div class="video video-breve">${icone(breve.icone)}<span>Vídeo em breve</span></div>`;
    }
    return `<div class="video" data-video="${esc(video.arquivo)}" data-capa="${esc(video.capa)}" data-descricao="${esc(video.descricao)}">
      <button type="button" class="video-capa" aria-label="Ver vídeo: ${esc(video.descricao)} (${esc(video.duracao)})">
        <img src="${esc(video.capa)}" alt="" width="540" height="960" loading="lazy" decoding="async" style="object-position: ${esc(video.foco || '50% 50%')}">
        <span class="play">${icone('play', 'icone-cheio')}</span>
        <span class="rotulo-video">Ver vídeo</span>
        <span class="duracao">${esc(video.duracao)}</span>
      </button>
    </div>`;
  }

  function etapas() {
    $('#mapa').innerHTML = dados.etapas.map((e, i) => `
      <li><a href="#etapa-${dois(i + 1)}">${icone(e.icone)}<b>${dois(i + 1)}</b><span>${esc(e.palavra)}</span></a></li>`).join('');

    $('#lista-etapas').innerHTML = dados.etapas.map((e, i) => `
      <li class="etapa" id="etapa-${dois(i + 1)}">
        <div class="trilho" aria-hidden="true"><b>${dois(i + 1)}</b><i></i></div>
        <div class="etapa-corpo">
          <h3>${esc(e.titulo)}</h3>
          <p>${t(e.frase)}</p>
          ${blocoVideo(e.video, e)}
        </div>
      </li>`).join('');
  }

  function entregas() {
    const prontas = dados.entregas.filter((e) => !falta(e.video));
    $('#entregas').hidden = prontas.length === 0;
    $('#lista-entregas').innerHTML = prontas.map((e, i) => `
      <figure class="entrega">
        ${blocoVideo(e.video, { icone: 'caminhao' })}
        <figcaption><b>${dois(i + 1)}</b>${t(e.legenda)}</figcaption>
      </figure>`).join('');
  }

  /* Fotos da fábrica. "foto" + "largo": deitada (4:3), largura toda.
     "fotos": [a, b] + "colagem": duas fotos em pé (3:4) juntas, com uma frase só. */
  function imagemFabrica(nome, largo) {
    const base = `assets/fabrica/${esc(nome)}`;
    const [menor, maior] = largo ? [480, 900] : [240, 480];
    return `<img src="${base}-${menor}.webp" srcset="${base}-${menor}.webp ${menor}w, ${base}-${maior}.webp ${maior}w"
      sizes="${largo ? '(min-width: 480px) 448px, calc(100vw - 32px)' : '(min-width: 480px) 222px, calc(50vw - 18px)'}"
      width="${largo ? 900 : 480}" height="${largo ? 675 : 640}" loading="lazy" decoding="async" alt="">`;
  }

  function fabrica() {
    const f = dados.fabrica;
    const itens = (f?.fotos || [])
      .map((item) => ({ ...item, nomes: (item.fotos || [item.foto]).filter((n) => !falta(n)) }))
      .filter((item) => item.nomes.length);
    if (!f || itens.length === 0) return;
    $('#fabrica').hidden = false;
    $('#fabrica-texto').innerHTML = [f.texto, f.historia].filter((p) => !falta(p)).map((p) => `<p>${t(p)}</p>`).join('');
    $('#fabrica-fotos').innerHTML = itens.map((item) => {
      const colagem = item.nomes.length > 1;
      return `<figure class="${colagem ? 'colagem' : 'foto-larga'}">
        ${colagem ? `<div>${item.nomes.map((n) => imagemFabrica(n, false)).join('')}</div>` : imagemFabrica(item.nomes[0], true)}
        <figcaption>${t(item.legenda)}</figcaption>
      </figure>`;
    }).join('');
  }

  /* Vídeos: só baixa ao tocar, um por vez, e pausa quando sai da tela. */
  const pausarForaDaTela = 'IntersectionObserver' in window
    ? new IntersectionObserver((itens) => {
      itens.forEach((item) => { if (!item.isIntersecting) item.target.pause(); });
    }, { threshold: 0.2 })
    : null;

  function tocar(caixa) {
    const capa = caixa.querySelector('.video-capa');
    caixa.querySelector('.video-erro')?.remove();

    const video = document.createElement('video');
    video.controls = true;
    video.preload = 'none';
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.poster = caixa.dataset.capa;
    video.setAttribute('aria-label', caixa.dataset.descricao);
    video.src = caixa.dataset.video;

    video.addEventListener('play', () => {
      $$('video').forEach((outro) => { if (outro !== video) outro.pause(); });
    });
    video.addEventListener('error', () => {
      pausarForaDaTela?.unobserve(video);
      video.replaceWith(capa);
      caixa.classList.remove('tocando');
      caixa.insertAdjacentHTML('beforeend', '<p class="video-erro" role="alert">O vídeo não abriu. Toque para tentar de novo.</p>');
    });

    capa.replaceWith(video);
    caixa.classList.add('tocando');
    $$('video').forEach((outro) => { if (outro !== video) outro.pause(); });
    video.play().catch(() => { /* se o celular bloquear, o botão de play nativo continua na tela */ });
    video.focus({ preventScroll: true });
    caixa.scrollIntoView({ block: 'nearest' });
    // Só começa a vigiar depois que a caixa cresceu e entrou na tela.
    video.addEventListener('playing', () => pausarForaDaTela?.observe(video), { once: true });
  }

  document.addEventListener('click', (evento) => {
    const capa = evento.target.closest('.video-capa');
    if (capa) tocar(capa.closest('.video'));
  });

  function falhou(erro) {
    console.error('Não foi possível ler data/catalogo.json:', erro);
    $('.destaques').hidden = true;
    ['#condicoes', '#processo', '#entregas'].forEach((s) => { $(s).hidden = true; });
    $('#lista-sabores').innerHTML = '<p class="aviso" role="alert">Não conseguimos carregar os preços agora. Chame no WhatsApp que a gente envia.</p>';
  }

  fetch('data/catalogo.json')
    .then((resposta) => {
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      return resposta.json();
    })
    .then((json) => {
      dados = json;
      contato();
      destaques();
      sabores();
      condicoes();
      etapas();
      entregas();
      fabrica();
      // Link direto para uma seção (…/#contato): rola depois que o conteúdo existe.
      if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    })
    .catch(falhou);
})();
