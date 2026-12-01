// Índice POR SEÇÃO (## do artigo) para o Dentinho. A página inteira não cabe no
// contexto do modelo; mandando seções, "Problemas comuns" e FAQ (fim da página)
// passam a chegar. Usado por /chat-index.json e /tecnico/chat-index.json.

// Mesmo tratamento do índice de busca: prosa sem marcação + texto entre aspas
// das props JSX (FaqAccordion/DocTable guardam o conteúdo ali).
// <DocTable headers={[...]} rows={[[...], ...]} /> → uma linha por registro, com o
// cabeçalho junto de cada célula ("E-mail. Pessoa Física: Sim; Estrangeiro: —").
// Sem isso as células viram texto solto e o modelo não sabe a que coluna pertencem
// (e a célula "—" sumia, por ter 1 caractere).
const LIT = /'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g;
const literais = (s) => [...s.matchAll(LIT)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, '$1'));
export function tabelas(src) {
  return src.replace(/<DocTable\b[\s\S]*?\/>/g, (bloco) => {
    const cab = literais(bloco.match(/headers=\{\[([\s\S]*?)\]\}/)?.[1] ?? '');
    const corpo = bloco.match(/rows=\{\[([\s\S]*)\]\}/)?.[1] ?? '';
    const linhas = [...corpo.matchAll(/\[((?:\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*,?)+)\]/g)].map((m) => literais(m[1]));
    if (!linhas.length) return bloco; // formato inesperado: deixa o tratamento genérico agir
    return linhas
      .map((cels) => `${cels[0]}. ${cels.slice(1).map((c, i) => `${cab[i + 1] ?? ''}: ${c}`).join('; ')}.`)
      .join(' ')
      .replace(/['"]/g, ''); // sem aspas, para não entrar de novo como "texto entre aspas"
  });
}

function texto(src) {
  src = tabelas(src);
  const quoted = (src.match(/'[^']*'|"[^"]*"/g) ?? [])
    .map((s) => s.slice(1, -1))
    .filter((s) => s.length > 1 && !s.includes('/') && !s.includes('.astro'))
    .join(' ');
  const prose = src.replace(/<[^>]*>/g, ' ').replace(/[{}[\]]/g, ' ').replace(/[#*`>|]/g, ' ');
  return `${prose} ${quoted}`.replace(/\s+/g, ' ').trim();
}

export function secoes(body) {
  const src = String(body ?? '').replace(/^import .*$/gm, '');
  // Corta em ## e ### (o Worker manda só o começo de cada seção ao modelo; seção
  // longa esconderia a subseção do fim). ### leva o título do ## pai: "Pai › Filho".
  const partes = src.split(/^(#{2,3}) +(.+)$/m); // [intro, nivel, titulo, corpo, nivel, titulo, corpo, ...]
  const out = [{ h: '', text: texto(partes[0]) }];
  let pai = '';
  for (let i = 1; i < partes.length; i += 3) {
    const titulo = partes[i + 1].trim();
    if (partes[i] === '##') pai = titulo;
    out.push({ h: partes[i] === '##' || !pai ? titulo : `${pai} › ${titulo}`, text: texto(partes[i + 2] ?? '') });
  }
  return out.filter((s) => s.text.length > 40).map((s) => ({ ...s, text: s.text.slice(0, 3000) }));
}

/** entries da coleção docs → itens do índice do chat (um por seção). */
export function itensDoChat(entries) {
  return entries.flatMap((entry) => {
    const d = entry.data;
    const lang = d.lang ?? 'pt';
    const path = `/${d.section}/${d.routeSlug}`;
    return secoes(entry.body).map((s) => ({
      // Pontuação: título da seção pesa 4, nome da página 2, corpo 1. Na abertura
      // (sem ##) o título é o da própria página, com descrição e palavras-chave.
      page: d.title,
      h: s.h,
      title: s.h || d.title,
      description: s.h ? '' : d.description,
      module: d.title,
      href: lang === 'en' ? `/en${path}` : path,
      lang,
      keywords: s.h ? [] : [...d.keywords, ...d.tags],
      content: s.text,
    }));
  });
}
