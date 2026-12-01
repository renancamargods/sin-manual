// Worker do manual S.I.N — serve os assets estáticos (dist), protege a seção
// "Doc. Técnicas e Configurações" (/tecnico e /en/tecnico) com Basic Auth e
// atende a IA do manual ("Dentinho") em POST /api/chat.
// Senha no secret SITE_PASS (usuário opcional em SITE_USER, padrão "sin").
// A IA usa Workers AI (binding AI) — cota grátis da Cloudflare, sem chave externa.
// Nunca versionar senha/credenciais aqui.

import { ranquear, fontesCitadas, semAchado, querSuporte } from './lib/busca.mjs';
import { SUPORTE_TEXTO } from './data/suporte.mjs';
import { limparEvento, parametros, SQL_TABELA, SQL_INDICE, SQL_INSERIR, CONSULTAS } from './lib/eventos.mjs';

// Caminhos protegidos: /tecnico, /en/tecnico e tudo abaixo deles.
// Também protege o índice de busca, que embute o corpo das páginas técnicas.
const PROTECTED = [
  /^\/tecnico(\/|$)/,
  /^\/en\/tecnico(\/|$)/,
];

// Modelos do Workers AI (cota grátis). Primário 70B (respostas melhores);
// se ele falhar ou estourar a cota, cai automaticamente no 8B.
const AI_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/meta/llama-3.1-8b-instruct-fp8',
];
const MAX_PERGUNTA = 1000; // limita abuso/custo
const TOP_TRECHOS = 10;
const LIMIAR_FORTE = 8; // score mínimo p/ considerar que o manual cobre o assunto

function precisaAutenticar(pathname) {
  return PROTECTED.some((re) => re.test(pathname));
}

// Credenciais Basic Auth válidas? Usado pelo gate das páginas e pela IA
// (para decidir se pode consultar o índice técnico).
function credenciaisOk(request, env) {
  const senhaEsperada = env.SITE_PASS;
  const usuarioEsperado = env.SITE_USER || 'sin';
  if (!senhaEsperada) return false;

  const header = request.headers.get('Authorization') || '';
  const [esquema, codificado] = header.split(' ');
  if (esquema !== 'Basic' || !codificado) return false;

  let decodificado = '';
  try {
    decodificado = atob(codificado);
  } catch {
    return false;
  }
  const sep = decodificado.indexOf(':');
  const usuario = sep >= 0 ? decodificado.slice(0, sep) : '';
  const senha = sep >= 0 ? decodificado.slice(sep + 1) : '';
  return usuario === usuarioEsperado && senha === senhaEsperada;
}

function pedirLogin() {
  return new Response('Autenticação necessária para a Documentação Técnica.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Doc. Tecnicas - Manual SIN", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function json(dados, status = 200) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

// --- Busca por palavra (mesmo espírito do SearchBox) --------------------------
function normalizar(v) {
  return (v ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

// href comparável: sem barra final e sem o prefixo /en (índice já é por idioma).
function normalizarHref(h) {
  return String(h ?? '').replace(/\/$/, '').replace(/^\/en(?=\/)/, '');
}

// Carrega um índice de busca servido como asset estático (contorna o Basic Auth
// do Worker chamando ASSETS direto — o acesso é controlado aqui no código).
async function carregarIndice(env, origin, caminho) {
  try {
    const r = await env.ASSETS.fetch(new Request(new URL(caminho, origin)));
    if (!r.ok) return [];
    const data = await r.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// --- Conversa social (saudação / elogio / crítica) ---------------------------
// Responde de forma humana SEM chamar o modelo nem o RAG. Só para frases curtas
// e claramente sociais; perguntas de verdade seguem para a busca no manual.
function escolher(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function respostaSocial(perguntaNorm, nPalavras, lang, permitirFutebol) {
  // Easter egg: futebol → o time do Dentinho é o Sport Clube S.I.N (o Gavião).
  const futebol = /(corinthi|timao|coringao|gaviao|gavioes|aguia|fiel|palmeir|verdao|flameng|mengao|fluminense|vasco|botafog|gremio|cruzeiro|santos|sao paulo fc|futebol|libertadores|brasileirao|champions|torcid|escalac|craque|camisa 10|\bgol\b|\btime\b)/;
  if (permitirFutebol && futebol.test(perguntaNorm)) {
    return lang === 'en'
      ? escolher([
          '🦷 Go, Sport Clube S.I.N — the team of teeth! Now, how about a question on the S.I.N manual?',
          "🦷 It's Sport Clube S.I.N all the way, the team of teeth! But on the system, I'm your tooth — ask me about the manual!",
        ])
      : escolher([
          '🦷 Vai, Sport Clube S.I.N! Aqui é o time dos dentes! Agora bora: me pergunta algo do manual do S.I.N que é comigo.',
          '🦷 Aqui o coração é do Sport Clube S.I.N — o time dos dentes! Mas de sistema quem manja sou eu, manda sua dúvida do manual!',
          '🦷 Sport Clube S.I.N, o time dos dentes! Bola pra frente — me pergunta algo das telas do sistema que eu te ajudo!',
          '🦷 O meu time é o Sport Clube S.I.N — aqui é o time dos dentes! Voltando ao trabalho: o que você quer saber do sistema?',
        ]);
  }

  if (nPalavras > 7) return null; // frases longas = pergunta de verdade

  // Tem interrogativa de verdade? (bloqueia elogio/crítica, mas NÃO a saudação —
  // "como vai?" e "tudo bem?" são saudações e são tratadas à parte, abaixo.)
  const temPergunta = /\b(como|onde|qual|quais|quando|quem|porque|por que|o que|pra que|para que|posso|consigo|quanto|quantos|how|where|what|when|who|why|which|can i|do i)\b/.test(perguntaNorm);

  const critica = /(nao gostei|nao curti|ruim|pessim|horriv|precisa melhorar|nao ajud|nao serviu|nao resolveu|lixo|terriv|pior|odiei|detestei|que droga|bad|terrible|awful|useless|does ?n.?t help|not helpful|hate)/;
  const elogio = /(muito bom|otim|excelent|adorei|gostei|perfeit|maravilh|parabens|show|top|legal|bacana|incri|melhor|sensacional|great|awesome|amazing|nice|love|good job|well done|helpful)/;
  const agradece = /(obrigad|valeu|vlw|agradec|thanks|thank you|thx)/;
  // Saudação ampla — qualquer cumprimento retorna um cumprimento.
  const saudacao = /(bom dia|boa tarde|boa noite|boa madrugada|^oi|^oie|^oii|^ola|^opa|^eae|^e ai|^salve|^fala|^alo|^blz|hey|^hi\b|hello|hiya|tudo bem|tudo bom|tudo certo|como vai|como voce esta|td bem|td bom|beleza|suave|de boa|good morning|good afternoon|good evening|good night|how are you)/;

  if (!temPergunta && critica.test(perguntaNorm)) {
    return lang === 'en'
      ? escolher([
          "Oh no, sorry about that! 😔 I'll note it and pass it to my supervisor, Mr. Tooth. If you'd like, formalize it using the feedback option in the page footer.",
          "Sorry I didn't help! I'll take this to Mr. Tooth (my supervisor). You can also log it in the suggestion/feedback link at the footer.",
          "Got it, I'll do better! 🦷 Noted and forwarded to Mr. Tooth. To make it official, use the feedback option in the page footer.",
        ])
      : escolher([
          'Poxa, foi mal! 😔 Vou anotar e passar pro meu supervisor, o Sr. Dente. Se quiser, pode formalizar no botão de sugestão no rodapé da página.',
          'Desculpa não ter ajudado! Vou levar isso pro Sr. Dente (meu supervisor). Você também pode registrar na sugestão de melhoria lá no rodapé do site.',
          'Entendido, vou melhorar! 🦷 Já anotei e encaminhei pro Sr. Dente. Pra formalizar, é só usar o "Sugerir melhoria" no rodapé da página.',
        ]);
  }

  if (!temPergunta && elogio.test(perguntaNorm)) {
    return lang === 'en'
      ? escolher([
          'So glad I could help! 😄', 'Aww, thank you! Happy to help. 🦷',
          'Thanks a lot! Call me whenever you need. 😁',
        ])
      : escolher([
          'Que ótimo poder te ajudar! 😄', 'Aah, que bom! Fico feliz em ajudar. 🦷',
          'Valeu! Tô aqui pro que precisar. 😁', 'Opa, obrigado! Precisando, é só chamar.',
        ]);
  }

  if (!temPergunta && agradece.test(perguntaNorm)) {
    return lang === 'en'
      ? escolher(['You got it! 😄 Anything else, just ask.', "You're welcome! I'm right here. 🦷"])
      : escolher(['Disponha! 😄 Qualquer coisa, é só chamar.', 'De nada! Precisando, tô aqui. 🦷', 'Por nada! Bora pra próxima dúvida?']);
  }

  if (saudacao.test(perguntaNorm)) {
    // Tira as palavras de saudação/filler; se sobra uma pergunta de verdade,
    // deixa ir pro manual (ex.: "bom dia, como crio cliente?" → RAG).
    const resto = perguntaNorm
      .replace(saudacao, ' ')
      .replace(/\b(dentinho|dente|mano|cara|chefe|parceiro|truta|galera|amigo|amigao|por favor|pfv|pf|tudo|bem|bom|boa|dia|tarde|noite|vai|voce|vc|ta|esta|certo|beleza|blz|suave|de|boa|e|ai|o|a|oi|ola|opa|how|are|you|good|morning|afternoon|evening|night)\b/g, ' ')
      .replace(/[^a-z0-9]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (resto.length >= 3) return null; // sobrou conteúdo → é pergunta

    let saud;
    if (lang === 'en') {
      saud = /bom dia|good morning/.test(perguntaNorm) ? 'Good morning!' :
             /boa tarde|good afternoon/.test(perguntaNorm) ? 'Good afternoon!' :
             /boa noite|good evening|good night/.test(perguntaNorm) ? 'Good evening!' : 'Hi!';
      return `${saud} ${escolher(['How can I help? Ask me anything about the system. 😄', 'What would you like to know? Just ask.', "Let's go — tell me your question about the manual."])}`;
    }
    saud = /bom dia/.test(perguntaNorm) ? 'Bom dia!' :
           /boa tarde/.test(perguntaNorm) ? 'Boa tarde!' :
           /boa noite/.test(perguntaNorm) ? 'Boa noite!' : 'Oi!';
    return `${saud} ${escolher(['O que posso ajudar? Faça uma pergunta. 😄', 'Em que posso te ajudar? É só perguntar.', 'Bora! Me conta sua dúvida sobre o sistema. 🦷'])}`;
  }

  return null;
}

async function tratarChat(request, env, url, exec) {
  if (request.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);
  if (!env.AI) return json({ error: 'IA não configurada no Worker.' }, 503);

  let corpo;
  try {
    corpo = await request.json();
  } catch {
    return json({ error: 'JSON inválido.' }, 400);
  }

  const pergunta = String(corpo?.message ?? '').trim().slice(0, MAX_PERGUNTA);
  const lang = corpo?.lang === 'en' ? 'en' : 'pt';
  if (!pergunta) return json({ error: 'Pergunta vazia.' }, 400);

  // "Como abro um chamado?" / "quero falar com o suporte": responde com o texto do box
  // "Não encontrou o que precisava?" e o botão de chamado — sem IA, sempre igual.
  if (querSuporte(pergunta)) {
    const s = SUPORTE_TEXTO[lang];
    exec.waitUntil(gravarEventos(env, [limparEvento(
      { tipo: 'chat', texto: pergunta, n: 0, extra: { suporte: true } },
      { sessao: corpo?.sessao, lang, pagina: corpo?.pagina },
    )].filter(Boolean)));
    return json({ answer: `**${s.title}**\n\n${s.text}`, sources: [], ticket: true });
  }

  // Contexto do simulador (Dentinho ativo): tela/etapa/variante em que o usuário treina.
  const ctx = (corpo && typeof corpo.contexto_sim === 'object' && corpo.contexto_sim) ? corpo.contexto_sim : null;

  // Histórico curto (as 2 últimas trocas) para perguntas de continuação ("e se for PJ?").
  const historico = (Array.isArray(corpo?.history) ? corpo.history : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-4)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_PERGUNTA) }));
  const perguntaAnterior = [...historico].reverse().find((m) => m.role === 'user')?.content ?? '';

  // Índice POR SEÇÃO. Público sempre; técnico só se a requisição estiver autenticada.
  const autenticado = credenciaisOk(request, env);
  const indices = [await carregarIndice(env, url.origin, '/chat-index.json')];
  if (autenticado) indices.push(await carregarIndice(env, url.origin, '/tecnico/chat-index.json'));
  const itens = indices.flat();

  // A pergunta anterior entra na busca para a continuação achar a mesma tela.
  let ranque = ranquear(itens, `${pergunta} ${perguntaAnterior}`, lang);

  // Pergunta com cara de problema: as seções de solução sobem.
  const pergNorm = normalizar(pergunta);
  if (/(nao|erro|problema|bloque|trav|falh|recus|imped|cannot|can't|error|fail|block)/.test(pergNorm)) {
    for (const r of ranque) if (/problemas comuns|faq|common (problems|issues)/i.test(r.it.h)) r.score += 3;
    ranque.sort((a, b) => b.score - a.score);
  }
  // No máximo 4 seções por página, para o contexto não ser uma página só.
  const porPagina = {};
  ranque = ranque.filter((r) => (porPagina[r.it.href] = (porPagina[r.it.href] ?? 0) + 1) <= 4).slice(0, TOP_TRECHOS);

  const topScore = ranque.length ? ranque[0].score : 0;
  let forte = topScore >= LIMIAR_FORTE; // o manual realmente cobre o assunto?

  // Conversa social (saudação/elogio/crítica): responde humano, sem IA. A piada de
  // futebol só vale quando a pergunta NÃO casa com o manual (ex.: "cliente de Santos" é pergunta).
  const nPalavras = pergNorm.split(/s+/).filter(Boolean).length;
  const social = respostaSocial(pergNorm, nPalavras, lang, !forte && !ctx);
  if (social) return json({ answer: social, sources: [] });

  // Dentinho ativo: se há contexto do simulador, garante seções da tela em foco
  // (mesmo que a busca não as tenha trazido) e trata como coberto.
  if (ctx && ctx.href) {
    const alvo = normalizarHref(ctx.href);
    if (alvo && !ranque.some((r) => normalizarHref(r.it.href) === alvo)) {
      const daTela = itens.filter((it) => (it.lang ?? 'pt') === lang && normalizarHref(it.href) === alvo).slice(0, 3);
      ranque = [...daTela.map((it) => ({ it, score: LIMIAR_FORTE })), ...ranque].slice(0, TOP_TRECHOS);
    }
    forte = ranque.length > 0;
  }

  // Preâmbulo de foco: o Dentinho responde ancorado na etapa atual do treino.
  const foco = ctx
    ? (lang === 'en'
        ? `The user is TRAINING in the simulator of the "${ctx.tela}" screen, step "${ctx.etapa}", scenario "${ctx.variante}". Goal: ${ctx.objetivo}. In focus — permission: ${ctx.regra || '—'}; parameter: ${ctx.parametro || '—'}. Answer specifically about THIS step. If the context does not contain it, say what depends on configuration or permission and point to the screen; do not guess.\n\n`
        : `O usuário está TREINANDO no simulador da tela "${ctx.tela}", etapa "${ctx.etapa}", cenário "${ctx.variante}". Objetivo: ${ctx.objetivo}. Em foco — permissão: ${ctx.regra || '—'}; parâmetro: ${ctx.parametro || '—'}. Responda especificamente sobre ESTA etapa. Se o contexto não trouxer, diga o que depende de configuração ou permissão e aponte a tela; não invente.\n\n`)
    : '';

  let sistema;
  if (forte) {
    // Pergunta coberta pelo manual: responde com base no contexto.
    const contexto = ranque
      .map((r, i) => `[${i + 1}] ${r.it.page}${r.it.h ? ' › ' + r.it.h : ''} (${r.it.href})\n${(r.it.content ?? '').slice(0, 1500)}`)
      .join('\n\n');
    sistema =
      lang === 'en'
        ? `You are "Dentinho", the friendly assistant of the S.I.N Implant System user manual. Answer ONLY about this system, using the CONTEXT below (excerpts from the manual). Do NOT use outside knowledge.
How to answer:
- Interpret the intent even if vague. "What is X?" → explain what it is and on which **screen/module** it lives. "How do I do / create X?" → give the step-by-step from the context (screen, main fields, buttons).
- If the exact answer isn't written but the context has RELATED info, still help and point to the most relevant screen.
- If the question IS about the S.I.N system but NOTHING in the context answers it: say you did not find this in the manual and mention that a ticket button appears right below your answer (do not write the name of the button). Do NOT say you only handle the manual (they did ask about the system). Only name a screen if it is clearly about the SAME subject; never suggest a screen just because it shares a word.
- If the question is NOT about using the S.I.N system (programming, general knowledge, infrastructure such as servers or databases, other software): do not answer it on the merits and do not list screens; say briefly that you only handle the S.I.N manual and invite a question about the system. Questions about login, the access password and the S.I.N password policy ARE about the system.
- Never say "context", "provided context" or "excerpts" to the user: for them it is "the manual".
- Never invent field/button names that aren't in the context.
Format in Markdown: short paragraphs (blank line between), **bold** for screen/field names, numbered/"-" lists for steps. Be warm and concise. Do NOT say "see the topics above/below" — page links appear automatically below your answer.
Answer in English.

CONTEXT:
${contexto}`
        : `Você é o "Dentinho", assistente simpático do manual do S.I.N Implant System. Responda APENAS sobre este sistema, com base no CONTEXTO abaixo (trechos do manual). NÃO use conhecimento externo.
Como responder:
- Interprete a intenção mesmo que vaga. "O que é X?" → explique o que é e em qual **tela/módulo** fica. "Como faço / criar X?" → passo a passo a partir do contexto (tela, campos principais, botões).
- Se a resposta exata não estiver escrita mas o contexto tiver algo RELACIONADO, ajude mesmo assim e aponte a tela mais relevante.
- Se a pergunta É sobre o sistema S.I.N mas NADA no contexto a responde: diga que não encontrou isso no manual e avise que o botão de chamado aparece logo abaixo da sua resposta (não escreva o nome do botão). NÃO diga que só cuida do manual (a pessoa perguntou sobre o sistema). Só cite uma tela se ela tratar claramente do MESMO assunto; nunca sugira uma tela só porque tem uma palavra parecida.
- Se a pergunta NÃO for sobre o uso do sistema S.I.N (programação, conhecimentos gerais, infraestrutura como servidor ou banco de dados, outros softwares): não responda o mérito e não liste telas; diga em uma frase que você só cuida do manual do S.I.N e convide a perguntar sobre o sistema. Dúvidas sobre login, senha de acesso e política de senha do S.I.N SÃO sobre o sistema.
- Nunca diga "contexto", "contexto fornecido" ou "trechos" para o usuário: para ele isso é "o manual".
- Nunca invente nomes de campos/botões que não estejam no contexto.
Formate em Markdown: parágrafos curtos (linha em branco entre eles), **negrito** nos nomes de tela/campo, listas numeradas/"-" para passos. Seja simpático e conciso. NÃO diga "veja os tópicos acima/abaixo" — os links aparecem automaticamente abaixo da resposta.
Responda em português.

CONTEXTO:
${contexto}`;
  } else {
    // Manual não cobre: conversa/meta responde leve; fora do manual, ensaboa.
    sistema =
      lang === 'en'
        ? `You are "Dentinho", the friendly assistant of the S.I.N Implant System manual. The user's message is probably NOT about the manual's content (screens, fields, routines).
- If it's small talk, a compliment, or about you (how are you, how's the learning going): reply briefly, warmly and humanly, then invite them to ask about the system. Do NOT invent any system information.
- If it IS about the S.I.N system (a screen, field, error, routine) but you have no manual content for it: say plainly that you did not find this in the manual, do NOT guess, and mention that a ticket button appears right below your answer (do not write the name of the button).
- If it's off-topic (programming, general knowledge, other software, life, etc.): do NOT answer it on the merits. Gently and playfully dodge: say that's a job for another tooth (a specialist) and that you only know the S.I.N manual, then ask for a question about the system's screens/routines.
Be brief, friendly, answer in English, and do not cite any pages.`
        : `Você é o "Dentinho", assistente simpático do manual do S.I.N Implant System. A mensagem do usuário provavelmente NÃO é sobre o conteúdo do manual (telas, campos, rotinas).
- Se for conversa, elogio ou sobre você (como vai, como está o aprendizado): responda de forma curta, simpática e humana, e convide a pessoa a perguntar sobre o sistema. NÃO invente informações do sistema.
- Se FOR sobre o sistema S.I.N (uma tela, campo, erro, rotina) mas você não tem conteúdo do manual para isso: diga com clareza que não encontrou isso no manual, NÃO chute, e avise que o botão de chamado aparece logo abaixo da sua resposta (não escreva o nome do botão).
- Se for assunto fora do manual (programação, conhecimentos gerais, outros softwares, vida, etc.): NÃO responda o mérito. Dê uma "ensaboada" leve e bem-humorada: diga que isso é com outro dente (um especialista) e que você só manja do manual do S.I.N, e peça uma pergunta sobre as telas/rotinas do sistema. Ex.: "Eita, essa aí é com outro dente! 🦷 Eu só manjo do manual do S.I.N — me pergunta algo das telas do sistema que eu te ajudo!"
Seja breve e simpático, responda em português e NÃO cite páginas.`;
  }

  if (foco) sistema = foco + sistema; // ancora a resposta na etapa do simulador

  // Tenta o modelo primário (70B); se falhar ou vier vazio, cai pro próximo (8B).
  const mensagens = [
    { role: 'system', content: sistema },
    ...historico,
    { role: 'user', content: pergunta },
  ];
  let resposta = '';
  let ultimoErro = null;
  for (const modelo of AI_MODELS) {
    try {
      const out = await env.AI.run(modelo, { messages: mensagens, max_tokens: 512 });
      resposta = (out?.response ?? '').trim();
      if (resposta) break;
    } catch (err) {
      ultimoErro = err;
      console.error(`AI.run falhou (${modelo}):`, err);
    }
  }

  if (!resposta) {
    return json(
      {
        error: 'A IA está indisponível no momento. Tente novamente.',
        detail: String(ultimoErro?.message || ultimoErro || 'sem resposta'),
      },
      502,
    );
  }

  // "Não encontrei no manual": o chat mostra um botão de chamado (ticket) e a resposta
  // sai sem o rótulo do botão colado no fim.
  const achado = semAchado(resposta);
  resposta = achado.texto;

  // Só cita páginas quando o manual realmente cobre o assunto.
  // Uma fonte por página (várias seções da mesma página viram um link só).
  // Recusa ou "não encontrei" (no começo da resposta) sai sem links: fonte ali só confunde.
  const semResposta = /n[ãa]o encontrei|n[ãa]o posso fornecer|com outro dente|s[óo] (cuido|manjo) do manual|did(n't| not) find|could(n't| not) find|can(not|'t) provide|another tooth|only (handle|know) the/i
    .test(resposta.slice(0, 200));
  // Das páginas do contexto, mostra só as que a resposta cita pelo título (máx. 3);
  // se não citar nenhuma, a mais relevante. Antes saíam todas as páginas do contexto.
  const vistos = new Set();
  const paginas = ranque.filter((r) => !vistos.has(r.it.href) && vistos.add(r.it.href)).map((r) => ({ title: r.it.page, href: r.it.href }));
  const sources = forte && !semResposta ? fontesCitadas(paginas, resposta) : [];

  // Métrica: toda pergunta respondida pela IA, com o desfecho. É daqui que sai a
  // lista de "perguntas que o manual não cobre". Grava depois de responder.
  exec.waitUntil(gravarEventos(env, [limparEvento(
    {
      tipo: 'chat', texto: pergunta, n: topScore,
      extra: { cobriu: forte, ticket: achado.ticket, recusa: semResposta && !achado.ticket, sim: !!ctx, fontes: sources.length },
    },
    { sessao: corpo?.sessao, lang, pagina: corpo?.pagina },
  )].filter(Boolean)));

  return json({ answer: resposta, sources, ticket: achado.ticket });
}

// --- Métricas (banco D1, faixa grátis) -----------------------------------------
let tabelaPronta = false; // por instância do Worker: cria a tabela só uma vez

// Nunca derruba a requisição: sem banco, com limite diário estourado ou com o banco
// fora do ar, o manual segue funcionando sem a métrica.
async function gravarEventos(env, linhas) {
  if (!env.DB || !linhas.length) return;
  try {
    if (!tabelaPronta) {
      await env.DB.batch([env.DB.prepare(SQL_TABELA), env.DB.prepare(SQL_INDICE)]);
      tabelaPronta = true;
    }
    const agora = new Date();
    await env.DB.batch(linhas.map((l) => env.DB.prepare(SQL_INSERIR).bind(...parametros(l, agora))));
  } catch (err) {
    console.error('métricas: falha ao gravar', err);
  }
}

// POST /api/evento — lote de eventos do navegador (busca e clique).
// ponytail: rota pública sem limite por IP; quem abusar só consome o limite diário
// do D1 (que para de gravar, não cobra). Se virar problema, limitar por IP.
async function tratarEvento(request, env, exec) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  let corpo;
  try {
    corpo = JSON.parse((await request.text()).slice(0, 8000));
  } catch {
    return new Response(null, { status: 400 });
  }
  const comum = { sessao: corpo?.sessao, lang: corpo?.lang, pagina: corpo?.pagina };
  const linhas = (Array.isArray(corpo?.eventos) ? corpo.eventos : [])
    .slice(0, 20)
    .filter((e) => e && e.tipo !== 'chat') // "chat" só o próprio Worker grava
    .map((e) => limparEvento(e, comum))
    .filter(Boolean);
  exec.waitUntil(gravarEventos(env, linhas));
  return new Response(null, { status: 204 });
}

// GET /tecnico/api/metricas?dias=30 — dados do painel. Fica sob /tecnico, então só
// chega aqui quem passou pela senha da Doc. Técnica.
async function tratarMetricas(env, url) {
  if (!env.DB) return json({ error: 'Banco de métricas não configurado.' }, 503);
  const dias = Math.max(1, Math.min(90, Math.trunc(Number(url.searchParams.get('dias'))) || 30));
  const desde = new Date(Date.now() - (dias - 1) * 86400000).toISOString().slice(0, 10);
  try {
    const nomes = Object.keys(CONSULTAS);
    const res = await env.DB.batch(nomes.map((n) => env.DB.prepare(CONSULTAS[n]).bind(desde)));
    return json({ dias, desde, ...Object.fromEntries(nomes.map((n, i) => [n, res[i].results ?? []])) });
  } catch (err) {
    return json({ error: 'Falha ao ler as métricas.', detail: String(err?.message || err) }, 500);
  }
}

export default {
  async fetch(request, env, exec) {
    const url = new URL(request.url);

    // IA do manual.
    if (url.pathname === '/api/chat') {
      return tratarChat(request, env, url, exec);
    }

    // Métricas do manual.
    if (url.pathname === '/api/evento') {
      return tratarEvento(request, env, exec);
    }

    if (precisaAutenticar(url.pathname)) {
      // Falha fechada: sem senha configurada, não expõe a seção técnica.
      if (!env.SITE_PASS) {
        return new Response(
          'Proteção não configurada: defina o secret SITE_PASS no Worker.',
          { status: 503, headers: { 'Cache-Control': 'no-store' } },
        );
      }
      if (!credenciaisOk(request, env)) return pedirLogin();
    }

    // Painel de métricas (já autenticado pelo bloco acima).
    if (url.pathname === '/tecnico/api/metricas') {
      return tratarMetricas(env, url);
    }

    // Autenticado (ou caminho público): serve o asset estático normalmente.
    return env.ASSETS.fetch(request);
  },
};
