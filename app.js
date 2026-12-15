/* ===========================================================
   App de letras — rolagem automática
   =========================================================== */

const MUSICAS = (window.LETRAS || []);

// ---- Elementos ----
const telaLista   = document.getElementById('tela-lista');
const telaLetra   = document.getElementById('tela-letra');
const listaEl     = document.getElementById('lista-musicas');
const buscaEl     = document.getElementById('busca');
const contadorEl  = document.getElementById('contador');
const vazioEl     = document.getElementById('lista-vazia');

const tituloEl    = document.getElementById('titulo-letra');
const artistaEl   = document.getElementById('artista-letra');
const textoEl     = document.getElementById('texto-letra');
const areaEl      = document.getElementById('area-letra');

const btnVoltar   = document.getElementById('btn-voltar');
const btnTopo     = document.getElementById('btn-topo');
const btnFonteM   = document.getElementById('btn-fonte-menos');
const btnFonteP   = document.getElementById('btn-fonte-mais');
const valorFonte  = document.getElementById('valor-fonte');
const btnPlay     = document.getElementById('btn-play');
const btnVelM     = document.getElementById('btn-rolar-menos');
const btnVelP     = document.getElementById('btn-rolar-mais');
const valorVel    = document.getElementById('valor-velocidade');

// ---- Preferências guardadas no celular ----
const PREF = {
  ler(chave, padrao) {
    try {
      const v = localStorage.getItem('letras.' + chave);
      return v === null ? padrao : JSON.parse(v);
    } catch (e) { return padrao; }
  },
  gravar(chave, valor) {
    try { localStorage.setItem('letras.' + chave, JSON.stringify(valor)); }
    catch (e) { /* navegador privado pode bloquear */ }
  }
};

// Fonte: 14 até 44 px
let tamanhoFonte = PREF.ler('fonte', 20);
// Velocidade: 1 (bem devagar) até 20 (rápido)
let velocidade = PREF.ler('velocidade', 10);

let rolando = false;
let ultimoTempo = 0;
let sobraPixels = 0;
let telaAcesa = null;

/* ===========================================================
   LISTA
   =========================================================== */
// Tira acentos e deixa minúsculo, para a busca funcionar com "legiao" -> "Legião"
function semAcento(txt) {
  return (txt || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function montarLista(filtro = '') {
  const termo = semAcento(filtro.trim());
  const itens = MUSICAS.filter(m =>
    !termo ||
    semAcento(m.titulo).includes(termo) ||
    semAcento(m.artista).includes(termo)
  );

  listaEl.innerHTML = '';
  itens.forEach(m => {
    const li = document.createElement('li');
    li.innerHTML =
      '<span class="numero">' + m.numero + '</span>' +
      '<span class="info">' +
        '<span class="nome"></span>' +
        '<span class="artista"></span>' +
      '</span>';
    li.querySelector('.nome').textContent = m.titulo;
    li.querySelector('.artista').textContent = m.artista;
    li.addEventListener('click', () => abrirMusica(m));
    listaEl.appendChild(li);
  });

  contadorEl.textContent = itens.length === 1
    ? '1 música'
    : itens.length + ' músicas';

  vazioEl.classList.toggle('escondido', itens.length > 0);
  listaEl.classList.toggle('escondido', itens.length === 0);
}

buscaEl.addEventListener('input', () => montarLista(buscaEl.value));

/* ===========================================================
   ABRIR / VOLTAR
   =========================================================== */
let musicaAtual = null;

function abrirMusica(m) {
  musicaAtual = m;
  tituloEl.textContent = m.titulo;
  artistaEl.textContent = m.artista;

  textoEl.textContent = m.letra;
  areaEl.scrollTop = 0;
  pararRolagem();

  telaLetra.classList.add('ativa');
  manterTelaAcesa();
  // guarda qual música está aberta (para recarregar na mesma)
  PREF.gravar('ultima', m.numero);
}

function voltarLista() {
  pararRolagem();
  telaLetra.classList.remove('ativa');
  liberarTelaAcesa();
}

btnVoltar.addEventListener('click', voltarLista);

btnTopo.addEventListener('click', () => {
  areaEl.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ===========================================================
   TAMANHO DA FONTE
   =========================================================== */
function aplicarFonte() {
  document.documentElement.style.setProperty('--tamanho-fonte', tamanhoFonte + 'px');
  valorFonte.textContent = tamanhoFonte;
  PREF.gravar('fonte', tamanhoFonte);
}

btnFonteM.addEventListener('click', () => {
  tamanhoFonte = Math.max(14, tamanhoFonte - 2);
  aplicarFonte();
});

btnFonteP.addEventListener('click', () => {
  tamanhoFonte = Math.min(44, tamanhoFonte + 2);
  aplicarFonte();
});

/* ===========================================================
   VELOCIDADE DA ROLAGEM
   =========================================================== */
// Converte o nível 1..20 em pixels por segundo
function pixelsPorSegundo() {
  return 4 + (velocidade - 1) * 4; // 4 px/s (devagar) até 80 px/s
}

function aplicarVelocidade() {
  valorVel.textContent = velocidade;
  PREF.gravar('velocidade', velocidade);
}

btnVelM.addEventListener('click', () => {
  velocidade = Math.max(1, velocidade - 1);
  aplicarVelocidade();
});

btnVelP.addEventListener('click', () => {
  velocidade = Math.min(20, velocidade + 1);
  aplicarVelocidade();
});

/* ===========================================================
   ROLAGEM AUTOMÁTICA
   =========================================================== */
function iniciarRolagem() {
  if (rolando) return;
  rolando = true;
  btnPlay.textContent = '⏸';
  ultimoTempo = performance.now();
  sobraPixels = 0;
  requestAnimationFrame(passo);
}

function pararRolagem() {
  if (!rolando) return;
  rolando = false;
  btnPlay.textContent = '▶';
}

function passo(agora) {
  if (!rolando) return;

  const delta = (agora - ultimoTempo) / 1000; // segundos
  ultimoTempo = agora;

  // proteção: se a aba ficou parada, não avança um salto enorme
  const deltaSeguro = Math.min(delta, 0.1);

  sobraPixels += pixelsPorSegundo() * deltaSeguro;
  const deslocar = Math.floor(sobraPixels);

  if (deslocar > 0) {
    sobraPixels -= deslocar;
    areaEl.scrollTop += deslocar;

    // Chegou ao fim? para sozinho
    const noFim = areaEl.scrollTop + areaEl.clientHeight >= areaEl.scrollHeight - 2;
    if (noFim) {
      pararRolagem();
      return;
    }
  }

  requestAnimationFrame(passo);
}

btnPlay.addEventListener('click', () => {
  if (rolando) pararRolagem();
  else iniciarRolagem();
});

// Se o dedo arrastar a letra, pausa a rolagem automática
areaEl.addEventListener('touchstart', () => { if (rolando) pararRolagem(); }, { passive: true });
areaEl.addEventListener('wheel', () => { if (rolando) pararRolagem(); }, { passive: true });

/* ===========================================================
   TELA SEMPRE ACESA (quando suportado)
   =========================================================== */
async function manterTelaAcesa() {
  try {
    if ('wakeLock' in navigator && !telaAcesa) {
      telaAcesa = await navigator.wakeLock.request('screen');
      telaAcesa.addEventListener('release', () => { telaAcesa = null; });
    }
  } catch (e) { /* alguns navegadores não permitem */ }
}

function liberarTelaAcesa() {
  if (telaAcesa) { telaAcesa.release().catch(() => {}); telaAcesa = null; }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && musicaAtual) manterTelaAcesa();
});

/* ===========================================================
   INÍCIO
   =========================================================== */
aplicarFonte();
aplicarVelocidade();
montarLista();

// Registra o service worker (deixa o app funcionando sem internet)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  });
}
