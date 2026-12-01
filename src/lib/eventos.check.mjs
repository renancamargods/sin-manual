// Check da máscara e da validação de eventos. Rodar: node src/lib/eventos.check.mjs
import assert from 'node:assert/strict';
import { mascarar, limparEvento, parametros } from './eventos.mjs';

// dados pessoais não passam
assert.equal(mascarar('cliente joao.silva@empresa.com.br não aparece'), 'cliente [email] não aparece');
assert.equal(mascarar('cpf 123.456.789-09 bloqueado'), 'cpf [cpf] bloqueado');
assert.equal(mascarar('cpf 12345678909'), 'cpf [cpf]');
assert.equal(mascarar('cnpj 12.345.678/0001-95 sem IE'), 'cnpj [cnpj] sem IE');
assert.equal(mascarar('ligar (11) 98765-4321'), 'ligar [numero]');
assert.equal(mascarar('pedido 0001004523 travou'), 'pedido [numero] travou');
// o que NÃO é dado pessoal fica
assert.equal(mascarar('como cadastrar cliente PJ'), 'como cadastrar cliente PJ');
assert.equal(mascarar('erro 500 ao salvar'), 'erro 500 ao salvar');
assert.equal(mascarar('boleto dia 15'), 'boleto dia 15');
assert.equal(mascarar('x'.repeat(500)).length, 200);

// validação
const comum = { sessao: 'ab12-<script>', lang: 'en', pagina: '/modulos/clientes/cliente' };
assert.equal(limparEvento({ tipo: 'outro', texto: 'a' }, comum), null);
assert.equal(limparEvento({ tipo: 'busca', texto: '   ' }, comum), null);
assert.equal(limparEvento(null, comum), null);
const e = limparEvento({ tipo: 'busca', texto: 'romaneio', n: 5.9, extra: { pos: 2, href: '/x', obj: { a: 1 }, ok: true } }, comum);
assert.deepEqual(e, {
  tipo: 'busca', sessao: 'ab12script', lang: 'en', pagina: '/modulos/clientes/cliente',
  texto: 'romaneio', n: 5, extra: '{"pos":2,"href":"/x","ok":true}',
});
assert.equal(limparEvento({ tipo: 'chat', texto: 'oi', n: -3 }, {}).n, 0);
assert.equal(limparEvento({ tipo: 'chat', texto: 'oi', n: 'abc' }, {}).n, null);
assert.equal(limparEvento({ tipo: 'chat', texto: 'oi' }, {}).lang, 'pt');

const p = parametros(e, new Date('2026-12-01T15:04:05Z'));
assert.equal(p.length, 9);
assert.equal(p[1], '2026-12-01');
console.log('OK — eventos (máscara e validação).');
