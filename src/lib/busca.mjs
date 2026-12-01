// Busca do manual por TERMOS (não por frase exata). Pura, sem DOM — usada pelo
// SearchBox e testada por busca.check.mjs.

export const normalizar = (v) =>
  String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const STOP = new Set([
  // PT
  'o','a','os','as','um','uma','de','do','da','dos','das','e','ou','que','qual','quais','como','onde','quando',
  'quem','porque','por','pra','para','no','na','nos','nas','em','com','sem','ao','aos','se','meu','minha','seu','sua',
  'eu','voce','nao','consigo','consegue','posso','quero','preciso','fazer','faz','esta','este','isso','tem','ter','ser',
  'manual','sistema','sin','tela','telas',
  // EN
  'the','an','of','to','is','are','how','what','where','when','why','which','do','does','my','for','in','on','and','or',
  'can','cannot','with','not','this','that','it','screen','system',
]);

// "FilaDeAprovacaoPedido" → termos; tira stopwords; reduz ao radical.
export function termos(consulta) {
  const brutos = normalizar(String(consulta ?? '').replace(/([a-zà-ú])([A-Z])/g, '$1 $2'))
    .replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let uteis = brutos.filter((t) => t.length >= 3 && !STOP.has(t));
  if (!uteis.length) uteis = brutos.filter((t) => t.length >= 2); // só stopwords: usa o que veio
  // ponytail: radical ingênuo (corta 2 letras do fim, mínimo 5) p/ "faturar" casar "faturamento".
  // Se gerar ruído, trocar por um stemmer PT de verdade.
  return [...new Set(uteis.map((t) => (t.length >= 6 ? t.slice(0, Math.max(5, t.length - 2)) : t)))];
}

// Regex do termo que ignora acento e caixa SEM normalizar o texto pesquisado
// (normalizar megabytes de índice a cada consulta é o que mais custa no Worker).
const ACENTOS = { a: 'aáàâã', e: 'eéê', i: 'ií', o: 'oóôõ', u: 'uúü', c: 'cç' };
const reTermo = (t) =>
  new RegExp('(?<![\\p{L}\\p{N}])' + [...t].map((ch) => (ACENTOS[ch] ? `[${ACENTOS[ch]}]` : ch)).join(''), 'iu');

/** Devolve os itens do idioma, do mais relevante ao menos. */
export function buscar(itens, consulta, lang = 'pt', limite = 8) {
  return ranquear(itens, consulta, lang).slice(0, limite).map((r) => r.it);
}

/** Igual a buscar, mas devolve [{ it, score }] sem cortar (o Dentinho usa o score). */
export function ranquear(itens, consulta, lang = 'pt') {
  const ts = termos(consulta);
  if (!ts.length) return [];
  const res = ts.map(reTermo);
  const q = normalizar(consulta).trim();
  return itens
    .filter((it) => (it.lang ?? 'pt') === lang)
    .map((it) => {
      const titulo = it.title;
      const meta = [it.description, it.module, ...(it.keywords ?? [])].join(' ');
      const corpo = it.content ?? '';
      let score = 0;
      let distintos = 0;
      for (const re of res) {
        const s = (re.test(titulo) ? 4 : 0) + (re.test(meta) ? 2 : 0) + (re.test(corpo) ? 1 : 0);
        if (s) distintos++;
        score += s;
      }
      if (!score) return null;
      score += distintos * 3;                      // cobrir vários termos vale mais que repetir um
      if (distintos === res.length) score += 4;    // cobriu a pergunta inteira
      if (normalizar(it.title) === q) score += 6;  // é exatamente a tela procurada
      if (it.href.includes('/simulador/')) score -= 3; // a tela vem antes do treino dela
      return { it, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.it.title.length - b.it.title.length);
}

/**
 * "Não encontrei no manual" (pergunta do sistema sem resposta): o chat mostra um botão
 * de chamado de verdade. Devolve { ticket, texto } — ticket=true nesse caso, e o texto
 * sem o rótulo do botão que o modelo às vezes cola solto no fim da resposta.
 */
export function semAchado(resposta) {
  const ticket = /n[ãa]o encontrei|did(n't| not) find|could(n't| not) find/i.test(resposta.slice(0, 200));
  const texto = ticket
    ? resposta.replace(/[\s"'“”*]*(pergunte\s*\/\s*abra (um )?chamado|ask\s*\/\s*open a ticket)[\s"'“”*.!]*$/i, '').trim()
    : resposta;
  return { ticket, texto };
}

/**
 * Fontes a mostrar sob a resposta do Dentinho: das páginas que entraram no contexto
 * (já em ordem de relevância), só as que a resposta CITA pelo título — no máximo 3.
 * Se a resposta não cita nenhuma, mostra a mais relevante.
 * paginas = [{ title, href }], sem repetição.
 */
export function fontesCitadas(paginas, resposta, max = 3) {
  const texto = normalizar(resposta);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const citadas = paginas.filter((p) =>
    new RegExp('(?<![a-z0-9])' + esc(normalizar(p.title)) + '(?![a-z0-9])').test(texto));
  return (citadas.length ? citadas : paginas.slice(0, 1)).slice(0, max);
}
