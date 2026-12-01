// Eventos de métrica do manual: máscara de dados pessoais e validação. Puro (sem DOM,
// sem banco) — usado pelo Worker antes de gravar e testado por eventos.check.mjs.

export const TIPOS = ['busca', 'busca_clique', 'chat'];
const MAX_TEXTO = 200;

/** Tira o que pode identificar uma pessoa: e-mail, CPF, CNPJ e sequências longas de dígitos. */
export function mascarar(texto) {
  return String(texto ?? '')
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/g, '[cnpj]')
    .replace(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g, '[cpf]')
    .replace(/[(+]?\d[\d\s().-]{6,}\d/g, '[numero]') // telefone, pedido, código longo
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TEXTO);
}

const curto = (v, n) => String(v ?? '').slice(0, n);
const inteiro = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(9999, Math.trunc(Number(v)))) : null);

/**
 * Evento cru (vindo do navegador ou do Worker) → linha pronta para gravar, ou null se inválido.
 * Nada do que vem de fora é gravado sem passar por aqui.
 */
export function limparEvento(raw, comum = {}) {
  if (!raw || !TIPOS.includes(raw.tipo)) return null;
  const texto = mascarar(raw.texto);
  if (!texto) return null;
  let extra = null;
  if (raw.extra && typeof raw.extra === 'object') {
    // só valores simples e curtos; nunca objeto aninhado
    const limpo = {};
    for (const [k, v] of Object.entries(raw.extra).slice(0, 8)) {
      if (typeof v === 'boolean' || typeof v === 'number') limpo[curto(k, 20)] = v;
      else if (typeof v === 'string') limpo[curto(k, 20)] = curto(v, 120);
    }
    extra = JSON.stringify(limpo);
  }
  return {
    tipo: raw.tipo,
    sessao: curto(comum.sessao, 24).replace(/[^a-z0-9]/gi, ''),
    lang: comum.lang === 'en' ? 'en' : 'pt',
    pagina: curto(comum.pagina, 120),
    texto,
    n: inteiro(raw.n),
    extra,
  };
}

export const SQL_TABELA =
  'CREATE TABLE IF NOT EXISTS evento (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, dia TEXT NOT NULL, ' +
  'tipo TEXT NOT NULL, sessao TEXT, lang TEXT, pagina TEXT, texto TEXT, n INTEGER, extra TEXT)';
export const SQL_INDICE = 'CREATE INDEX IF NOT EXISTS evento_tipo_dia ON evento (tipo, dia)';
export const SQL_INSERIR =
  'INSERT INTO evento (ts, dia, tipo, sessao, lang, pagina, texto, n, extra) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';

/** Linha → parâmetros do INSERT, na ordem de SQL_INSERIR. */
export function parametros(linha, agora = new Date()) {
  const ts = agora.toISOString();
  return [ts, ts.slice(0, 10), linha.tipo, linha.sessao, linha.lang, linha.pagina, linha.texto, linha.n, linha.extra];
}
