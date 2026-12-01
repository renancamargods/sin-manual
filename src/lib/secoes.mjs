// Índice POR SEÇÃO (## do artigo) para o Dentinho. A página inteira não cabe no
// contexto do modelo; mandando seções, "Problemas comuns" e FAQ (fim da página)
// passam a chegar. Usado por /chat-index.json e /tecnico/chat-index.json.

// Mesmo tratamento do índice de busca: prosa sem marcação + texto entre aspas
// das props JSX (FaqAccordion/DocTable guardam o conteúdo ali).
function texto(src) {
  const quoted = (src.match(/'[^']*'|"[^"]*"/g) ?? [])
    .map((s) => s.slice(1, -1))
    .filter((s) => s.length > 1 && !s.includes('/') && !s.includes('.astro'))
    .join(' ');
  const prose = src.replace(/<[^>]*>/g, ' ').replace(/[{}[\]]/g, ' ').replace(/[#*`>|]/g, ' ');
  return `${prose} ${quoted}`.replace(/\s+/g, ' ').trim();
}

export function secoes(body) {
  const src = String(body ?? '').replace(/^import .*$/gm, '');
  const partes = src.split(/^## +(.+)$/m); // [intro, h1, corpo1, h2, corpo2, ...]
  const out = [{ h: '', text: texto(partes[0]) }];
  for (let i = 1; i < partes.length; i += 2) out.push({ h: partes[i].trim(), text: texto(partes[i + 1] ?? '') });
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
