// "Pergunte / Abra chamado": destino e textos, num lugar só. Usado pelo box do fim das
// páginas (AskOrTicket), pelo botão do Dentinho e pela resposta do Dentinho quando a
// pessoa pergunta como abrir um chamado (Worker).

// Provisório — trocar pelo e-mail/URL oficial do suporte. Se for uma URL http
// (ex.: ferramenta de chamado), box e botão abrem em nova aba.
export const SUPPORT_TARGET = 'mailto:manual.sinsales@gmail.com';

export const SUPORTE_TEXTO = {
  pt: {
    title: 'Não encontrou o que precisava?',
    text: 'Faça sua pergunta ou abra um chamado para o suporte. A gente responde — e, se fizer sentido, isso vira conteúdo do manual.',
    button: 'Pergunte / Abra chamado',
  },
  en: {
    title: "Didn't find what you needed?",
    text: 'Ask your question or open a support ticket. We answer — and if it makes sense, it becomes part of this manual.',
    button: 'Ask / Open a ticket',
  },
};
