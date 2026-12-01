// Check da busca contra o índice do último build. Rodar: node src/lib/busca.check.mjs
// (precisa de dist/search-index.json — rode o build antes).
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { buscar, termos } from './busca.mjs';

const idx = JSON.parse(readFileSync(new URL('../../dist/search-index.json', import.meta.url), 'utf8'));
const top = (q, n = 3) => buscar(idx, q, 'pt', n).map((i) => i.href);

assert.deepEqual(termos('FilaDeAprovacaoPedido'), ['fila', 'aprovac', 'pedid']);

// [consulta, href que precisa estar entre os 3 primeiros]
const casos = [
  ['cliente', '/modulos/clientes/cliente'],
  ['cadastrar cliente', '/modulos/clientes/cliente'],
  ['como cadastrar cliente', '/modulos/clientes/cliente'],
  ['romaneio', '/modulos/faturamentos/fila-do-romaneio'],
  ['FilaDeAprovacaoPedido', '/modulos/aprovacoes/fila-de-aprovacoes-pedidos'],
];
for (const [q, href] of casos) assert.ok(top(q).includes(href), `"${q}" → ${top(q).join(' | ')}`);
assert.equal(top('cliente', 1)[0], '/modulos/clientes/cliente');

// frases que antes davam zero precisam achar algo
for (const q of ['nao consigo faturar meu pedido', 'faturar pedido', 'pedido nao finaliza', 'boleto vencido', 'erro ao salvar', 'campo obrigatorio']) {
  assert.ok(top(q).length > 0, `"${q}" sem resultado`);
  console.log(`"${q}" →`, top(q).join(' | '));
}
console.log('OK — busca por termos.');
