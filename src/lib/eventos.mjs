// Eventos de métrica do manual: máscara de dados pessoais e validação. Puro (sem DOM,
// sem banco) — usado pelo Worker antes de gravar e testado por eventos.check.mjs.

export const TIPOS = ['busca', 'busca_clique', 'chat', 'sim', 'ajudou'];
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

// Consultas do painel /tecnico/metricas. Todas recebem ?1 = dia inicial (AAAA-MM-DD).
// No SQLite, json_extract de true devolve 1 e comparação devolve 0/1 (por isso SUM).
const POR = "FROM evento WHERE dia >= ?1 AND tipo = ";
const X = (campo) => `json_extract(extra, '$.${campo}')`;
export const CONSULTAS = {
  porDia: 'SELECT dia, tipo, COUNT(*) AS total FROM evento WHERE dia >= ?1 GROUP BY dia, tipo ORDER BY dia DESC, tipo',
  busca: `SELECT COUNT(*) AS total, COALESCE(SUM(n = 0), 0) AS semResultado ${POR}'busca'`,
  cliques: `SELECT COUNT(*) AS total, COALESCE(SUM(${X('praticar')} = 1), 0) AS praticar ${POR}'busca_clique'`,
  buscasSemResultado: `SELECT lower(texto) AS texto, COUNT(*) AS vezes, MAX(dia) AS ultima ${POR}'busca' AND n = 0 GROUP BY lower(texto) ORDER BY vezes DESC, ultima DESC LIMIT 30`,
  buscasTop: `SELECT lower(texto) AS texto, COUNT(*) AS vezes, ROUND(AVG(n), 1) AS resultados ${POR}'busca' GROUP BY lower(texto) ORDER BY vezes DESC LIMIT 30`,
  chat: `SELECT COUNT(*) AS total, COALESCE(SUM(${X('cobriu')} = 1), 0) AS cobriu, COALESCE(SUM(${X('ticket')} = 1), 0) AS naoEncontrou, COALESCE(SUM(${X('recusa')} = 1), 0) AS recusa ${POR}'chat'`,
  chatNaoEncontrou: `SELECT texto, dia, pagina ${POR}'chat' AND ${X('ticket')} = 1 ORDER BY id DESC LIMIT 50`,
  simulador: `SELECT texto AS slug, SUM(${X('acao')} = 'inicio') AS inicios, SUM(${X('acao')} = 'fim') AS fins, SUM(${X('acao')} = 'bloqueio') AS bloqueios ${POR}'sim' GROUP BY texto ORDER BY inicios DESC, slug LIMIT 30`,
  ajudou: `SELECT texto AS pagina, SUM(n = 1) AS sim, SUM(n = 0) AS nao ${POR}'ajudou' GROUP BY texto ORDER BY nao DESC, sim DESC LIMIT 30`,
};

/** Linha → parâmetros do INSERT, na ordem de SQL_INSERIR. */
export function parametros(linha, agora = new Date()) {
  const ts = agora.toISOString();
  return [ts, ts.slice(0, 10), linha.tipo, linha.sessao, linha.lang, linha.pagina, linha.texto, linha.n, linha.extra];
}
