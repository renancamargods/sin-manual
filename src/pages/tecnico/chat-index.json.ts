import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { itensDoChat } from '../../lib/secoes.mjs';

// Índice por seção da Doc. Técnica para o Dentinho. Fica sob /tecnico → protegido
// pelo Basic Auth do Worker; o Dentinho só o consulta quando a requisição está autenticada.
export const GET: APIRoute = async () => {
  const entries = await getCollection('docs', ({ data }) => !data.draft && data.section === 'tecnico');
  return new Response(JSON.stringify(itensDoChat(entries)), { headers: { 'Content-Type': 'application/json' } });
};
