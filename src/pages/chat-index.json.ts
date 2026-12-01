import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { itensDoChat } from '../lib/secoes.mjs';

// Índice por seção para o Dentinho (Worker). PÚBLICO: sem a seção técnica,
// que tem o próprio índice em /tecnico/chat-index.json, atrás da senha.
export const GET: APIRoute = async () => {
  const entries = await getCollection('docs', ({ data }) => !data.draft && data.section !== 'tecnico');
  return new Response(JSON.stringify(itensDoChat(entries)), { headers: { 'Content-Type': 'application/json' } });
};
