// Envio de eventos de métrica pelo navegador, em LOTE (uma requisição para vários
// eventos — cada requisição conta no limite diário do Worker). Sem identificar a
// pessoa: só um código aleatório por aba, para ligar busca e clique.
// Em `astro dev` a rota /api/evento não existe; o envio falha em silêncio.

import { mascarar } from './eventos.mjs';

const fila = [];
let timer;

export function sessao() {
  try {
    let s = sessionStorage.getItem('sin_sessao');
    if (!s) {
      s = Math.random().toString(36).slice(2, 12);
      sessionStorage.setItem('sin_sessao', s);
    }
    return s;
  } catch {
    return '';
  }
}

export function enviar() {
  clearTimeout(timer);
  if (!fila.length || !navigator.sendBeacon) return;
  const lang = location.pathname === '/en' || location.pathname.startsWith('/en/') ? 'en' : 'pt';
  navigator.sendBeacon(
    '/api/evento',
    JSON.stringify({ sessao: sessao(), lang, pagina: location.pathname, eventos: fila.splice(0, 20) }),
  );
}

export function registrar(tipo, texto, n, extra) {
  fila.push({ tipo, texto: mascarar(texto), n, extra }); // já sai do navegador sem CPF/e-mail
  clearTimeout(timer);
  timer = setTimeout(enviar, 4000);
}

addEventListener('pagehide', enviar);
