/*
 * FVS TRAVA ANTICLONE (Blindagem) - v1.0 - 2026-12-07
 *
 * O que faz: se a página abrir fora dos domínios autorizados, cobre a tela com a
 * marca FVS em movimento contínuo, mostra o aviso e só libera com a senha, que é
 * conferida no servidor do dono.
 *
 * O que NÃO faz, de propósito: não trava o navegador nem o computador, não apaga
 * nada, não coleta dado de quem abriu, não abre janelas, não pisca em ritmo perigoso.
 *
 * Uso:
 * <script src="/fvs-trava.js"
 *         data-dominios="meusite.com.br,outrodominio.com"
 *         data-liberar="https://meusite.com.br/api/fvs-liberar"
 *         data-local="nao"></script>
 *
 * data-dominios : domínios autorizados (subdomínios entram junto). Obrigatório.
 * data-liberar  : endereço completo da rota que confere a senha. Obrigatório.
 * data-local    : "sim" libera localhost e 127.0.0.1 (use só durante o desenvolvimento).
 * data-aviso    : opcional; rota do dono que recebe só o endereço onde a cópia abriu.
 */
(function () {
  'use strict';
  var s = document.currentScript;
  if (!s) return;
  var d = s.dataset;
  var dominios = (d.dominios || '').toLowerCase().split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  var urlLiberar = d.liberar || '';
  var liberaLocal = (d.local || '').toLowerCase() === 'sim';
  var urlAviso = d.aviso || '';
  var MARCA = 'FVS';
  var FRASE = 'O crime não compensa. Seja leal.';
  var AVISO = 'Cópia não autorizada. Este conteúdo é original da FVS.ARTS.IA.';
  var CHAVE = 'fvs_trava_liberada';

  if (!dominios.length) return; // sem configuração, não age (evita travar o próprio dono)

  var host = (location.hostname || '').toLowerCase();
  var local = host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
  var autorizado = dominios.some(function (dm) { return host === dm || host.slice(-(dm.length + 1)) === '.' + dm; });
  if (autorizado || (local && liberaLocal)) return;
  try { if (sessionStorage.getItem(CHAVE) === '1') return; } catch (e) {}

  var raiz = null, obs = null, liberado = false, escondidos = [];

  function montar() {
    if (liberado || (raiz && raiz.isConnected)) return;
    raiz = document.createElement('div');
    raiz.setAttribute('data-fvs-trava', '');
    raiz.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:block';
    var sh = raiz.attachShadow({ mode: 'closed' });

    var linhas = Math.min(40, Math.ceil(window.innerHeight / 44) + 1);
    var porLinha = Math.min(60, Math.ceil(window.innerWidth / 70) * 2 + 2);
    var faixa = '';
    for (var i = 0; i < porLinha; i++) faixa += '<span>' + MARCA + '</span>';
    var chuva = '';
    for (var l = 0; l < linhas; l++) {
      chuva += '<div class="l ' + (l % 2 ? 'b' : 'a') + '" style="animation-duration:' + (18 + (l % 5) * 4) + 's">' + faixa + '</div>';
    }

    sh.innerHTML =
      '<style>' +
      ':host{all:initial}' +
      '.f{position:fixed;inset:0;background:#0b0b0d;overflow:hidden;font-family:Arial,Helvetica,sans-serif}' +
      '.c{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;opacity:.9}' +
      '.l{display:flex;white-space:nowrap;width:max-content;animation-name:ida;animation-timing-function:linear;animation-iteration-count:infinite}' +
      '.l.b{animation-name:volta}' +
      '.l span{font-weight:900;font-size:28px;letter-spacing:6px;color:#c9a227;padding:0 14px;line-height:44px}' +
      '.l.b span{color:#7a1f2b}' +
      '@keyframes ida{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
      '@keyframes volta{from{transform:translateX(-50%)}to{transform:translateX(0)}}' +
      '@media (prefers-reduced-motion:reduce){.l{animation:none}}' +
      '.m{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.q{background:#111114;border:2px solid #c9a227;border-radius:8px;max-width:440px;width:100%;padding:28px 24px;text-align:center;color:#f4f1e8;box-shadow:0 0 0 9999px rgba(0,0,0,.15)}' +
      'h1{margin:0 0 8px;font-size:44px;letter-spacing:10px;color:#c9a227}' +
      '.fr{font-size:22px;font-weight:700;margin:0 0 10px}' +
      '.av{font-size:15px;line-height:1.5;margin:0 0 20px;color:#d8d3c4}' +
      'label{display:block;text-align:left;font-size:14px;margin:0 0 6px}' +
      'input{box-sizing:border-box;width:100%;padding:12px;font-size:16px;border:1px solid #8a8472;border-radius:6px;background:#fff;color:#111}' +
      'button{margin-top:12px;width:100%;padding:12px;font-size:16px;font-weight:700;border:0;border-radius:6px;background:#c9a227;color:#111;cursor:pointer}' +
      'button:disabled{opacity:.6;cursor:default}' +
      'input:focus,button:focus{outline:3px solid #fff;outline-offset:2px}' +
      '.e{min-height:20px;margin:10px 0 0;font-size:14px;color:#ffb4a8}' +
      '</style>' +
      '<div class="f"><div class="c" aria-hidden="true">' + chuva + '</div>' +
      '<div class="m"><form class="q" role="dialog" aria-modal="true" aria-labelledby="t" aria-describedby="a">' +
      '<h1 aria-hidden="true">' + MARCA + '</h1>' +
      '<p class="fr" id="t"></p><p class="av" id="a"></p>' +
      '<label for="p">Senha de liberação</label>' +
      '<input id="p" type="password" autocomplete="off" required maxlength="200">' +
      '<button type="submit">Liberar</button>' +
      '<p class="e" role="alert"></p>' +
      '</form></div></div>';

    sh.getElementById('t').textContent = FRASE;
    sh.getElementById('a').textContent = AVISO;
    var form = sh.querySelector('form'), campo = sh.getElementById('p'), botao = sh.querySelector('button'), erro = sh.querySelector('.e');

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!urlLiberar) { erro.textContent = 'Liberação indisponível.'; return; }
      botao.disabled = true; erro.textContent = '';
      fetch(urlLiberar, {
        method: 'POST', mode: 'cors', credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senha: campo.value })
      }).then(function (r) { return r.ok ? r.json() : { ok: false, status: r.status }; })
        .then(function (j) {
          if (j && j.ok === true) { liberar(); return; }
          erro.textContent = j && j.status === 429 ? 'Muitas tentativas. Aguarde um minuto.' : 'Senha incorreta.';
          campo.value = ''; botao.disabled = false; campo.focus();
        })
        .catch(function () { erro.textContent = 'Não foi possível conferir a senha.'; botao.disabled = false; });
    });

    (document.body || document.documentElement).appendChild(raiz);
    document.documentElement.style.overflow = 'hidden';
    esconderPagina();
    setTimeout(function () { try { campo.focus(); } catch (e) {} }, 50);
  }

  function esconderPagina() {
    if (!document.body) return;
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el === raiz || el.inert) return;
      el.inert = true; el.setAttribute('aria-hidden', 'true'); escondidos.push(el);
    });
  }

  function liberar() {
    liberado = true;
    try { sessionStorage.setItem(CHAVE, '1'); } catch (e) {}
    if (obs) obs.disconnect();
    escondidos.forEach(function (el) { el.inert = false; el.removeAttribute('aria-hidden'); });
    document.documentElement.style.overflow = '';
    if (raiz) raiz.remove();
  }

  function vigiar() {
    // Recoloca a tela se ela for retirada. Um observador só, sem laço: não pesa no navegador.
    obs = new MutationObserver(function () {
      if (liberado) return;
      if (!raiz || !raiz.isConnected) montar(); else esconderPagina();
    });
    obs.observe(document.documentElement, { childList: true, subtree: false });
    if (document.body) obs.observe(document.body, { childList: true, subtree: false });
  }

  function avisarDono() {
    // Opcional. Envia só o endereço onde a cópia abriu. Nenhum dado de quem está vendo.
    if (!urlAviso) return;
    try {
      fetch(urlAviso, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origem: location.protocol + '//' + location.host }) }).catch(function () {});
    } catch (e) {}
  }

  function iniciar() { montar(); vigiar(); avisarDono(); }
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
