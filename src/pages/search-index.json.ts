import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

// Transforma o corpo (Markdown/MDX) em texto pesquisável.
// Importante: componentes como <FaqAccordion> e <DocTable> guardam o texto
// (perguntas, respostas, células) dentro de props JSX. Só remover tags apagaria
// esse conteúdo, então extraímos separadamente todo o texto entre aspas e o
// juntamos com a prosa em Markdown.
function toSearchText(body: string): string {
  const src = (body ?? '').replace(/^import .*$/gm, '');

  const quoted = (src.match(/'[^']*'|"[^"]*"/g) ?? [])
    .map((s) => s.slice(1, -1))
    .filter((s) => s.length > 1 && !s.includes('/') && !s.includes('.astro'))
    .join(' ');

  const prose = src
    .replace(/<[^>]*>/g, ' ')
    .replace(/[{}[\]]/g, ' ')
    .replace(/[#*`>|]/g, ' ')
    .replace(/\s+/g, ' ');

  return `${prose} ${quoted}`.replace(/\s+/g, ' ').trim().slice(0, 8000);
}

export const GET: APIRoute = async () => {
  // Índice cobre PT e EN. A busca filtra pelo idioma da página atual (campo lang).
  // Índice PÚBLICO: NÃO inclui a seção técnica (Doc. Técnicas e Configurações),
  // que é protegida por senha no Worker. O técnico tem o próprio índice em
  // /tecnico/search-index.json, atrás do Basic Auth — assim nada sensível
  // (De Para, SQL, integrações) vaza pelo JSON público da busca.
  const entries = await getCollection(
    'docs',
    ({ data }) => !data.draft && data.section !== 'tecnico',
  );

  // Simulador de uma tela (mesmo slug da tela) não vira resultado próprio: entra
  // como atalho "Praticar" (campo sim) no resultado da tela. Simuladores de
  // processo, sem tela homônima, continuam como resultado.
  const ultimo = (slug: string) => slug.split('/').pop() as string;
  const ehSim = (e: (typeof entries)[number]) => e.data.module === 'simulador' && e.data.pageType === 'routine';
  const chave = (e: (typeof entries)[number]) => `${e.data.lang ?? 'pt'}:${ultimo(e.data.routeSlug)}`;
  const hrefDe = (e: (typeof entries)[number]) =>
    `${(e.data.lang ?? 'pt') === 'en' ? '/en' : ''}/${e.data.section}/${e.data.routeSlug}`;
  const telas = new Set(entries.filter((e) => e.data.pageType === 'routine' && !ehSim(e)).map(chave));
  const simDe = new Map(entries.filter((e) => ehSim(e) && telas.has(chave(e))).map((e) => [chave(e), hrefDe(e)]));

  const items = entries.filter((e) => !(ehSim(e) && telas.has(chave(e)))).map((entry) => {
    const lang = entry.data.lang ?? 'pt';
    const path = `/${entry.data.section}/${entry.data.routeSlug}`;
    return {
      title: entry.data.title,
      description: entry.data.description,
      module: entry.data.moduleLabel ?? entry.data.title,
      href: lang === 'en' ? `/en${path}` : path,
      lang,
      keywords: [...entry.data.keywords, ...entry.data.tags],
      content: toSearchText(entry.body ?? ''),
      ...(!ehSim(entry) && entry.data.pageType === 'routine' && simDe.has(chave(entry)) ? { sim: simDe.get(chave(entry)) } : {}),
    };
  });

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json' },
  });
};
