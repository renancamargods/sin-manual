// Registro central de navegação do manual: módulos, rotinas e páginas fixas.
// Fonte única usada pelo menu lateral, pela home e pela busca.

import { generatedRoutines, generatedTitlesEn } from './_simuladorGerados';

export interface RoutineLink {
  title: string;
  slug: string;
  description?: string;
  // true quando a tela existe no sistema mas não está acessível para documentar
  // (ex.: retorna 404 / não carrega na homologação). No menu e no índice do módulo
  // aparece em vermelho, não clicável, com o selo "Não disponível" e sem página.
  unavailable?: boolean;
  // Subgrupo dentro de um grupo técnico (ex.: em "Fluxos": Clientes, Pedido, Produtos,
  // Romaneio, Docker). Quando presente, o menu agrupa as páginas por subgrupo.
  subgroup?: string;
  // Ordem dentro do subgrupo (menor primeiro; ex.: Visão Geral = 1). Fallback: alfabético.
  order?: number;
}

export interface ModuleDef {
  id: string;
  label: string;
  description: string;
  order: number;
  routines: RoutineLink[];
}

export interface StaticPage {
  title: string;
  slug: string;
  description?: string;
}

// Grupo de Doc. Técnicas e Configurações. Funciona como um módulo:
// tem uma página inicial e pode conter subpáginas (pages).
export interface TecnicoGroup {
  title: string;
  slug: string;
  description?: string;
  pages?: RoutineLink[];
}

export const manualPages: StaticPage[] = [
  { title: 'Introdução', slug: 'introducao', description: 'Sobre este manual e como usá-lo.' },
  { title: 'Como acessar o sistema', slug: 'como-acessar', description: 'Login, primeiro acesso e recuperação de senha.' },
  { title: 'Visão geral do sistema', slug: 'visao-geral', description: 'Como o SIN Implant System está organizado.' },
  { title: 'Glossário', slug: 'glossario', description: 'Termos e siglas usados no sistema e no manual.' },
  { title: 'Perguntas frequentes', slug: 'faq', description: 'Dúvidas comuns sobre o uso do sistema.' },
];

export const tecnicoPages: TecnicoGroup[] = [
  {
    title: 'Fluxos',
    slug: 'fluxos',
    description: 'Como os principais processos se conectam entre módulos.',
    pages: [
      { title: 'Cadastro de Clientes x Aprovações - Com Ignition', slug: 'criacao-de-cliente', subgroup: 'Clientes', order: 1, description: 'Criação, cadastro e aprovação de clientes (PF, PJ e estrangeiro) com a fila Ignition.' },
      { title: 'Cadastro de Clientes x Aprovações - Sem Ignition', slug: 'cadastro-clientes-sem-ignition', subgroup: 'Clientes', order: 2, description: 'Cadastro e aprovação de clientes (PF, PJ e estrangeiro) pela fila SEM Ignition, com regra e etapas de aprovação.' },
      { title: 'Processo do Pedido - Visão Geral', slug: 'processo-do-pedido', subgroup: 'Pedido', order: 1, description: 'Fluxo completo de criação do pedido: do cliente e tipo de pessoa aos itens, pagamento, políticas, envio, análise e integração ao SAP, com campos obrigatórios, permissões e parâmetros.' },
      { title: 'Processo do Pedido - Por Tipo de Pessoa', slug: 'processo-do-pedido-tipo-de-pessoa', subgroup: 'Pedido', order: 2, description: 'Parte 2: como o tipo de pessoa (Física, Jurídica ou Estrangeiro) do cliente define moeda, caminho nacional/internacional e grupos de análise.' },
      { title: 'Processo do Pedido - Itens e Tipos de Item', slug: 'processo-do-pedido-itens', subgroup: 'Pedido', order: 3, description: 'Parte 3: os itens do pedido, os tipos de item (Venda, Bonificação, Campanha e outros), de onde vem o preço, os campos e as regras de validação no envio.' },
      { title: 'Processo do Pedido - Pagamento', slug: 'processo-do-pedido-pagamento', subgroup: 'Pedido', order: 4, description: 'Parte 4: formas de pagamento (boleto, PIX, cartão e pagamento misto), regras e campos, status de pagamento e ligação com a etapa de cobrança na aprovação.' },
      { title: 'Processo do Pedido - Políticas de Compra', slug: 'processo-do-pedido-politicas', subgroup: 'Pedido', order: 5, description: 'Parte 5: Política Comercial, Campanhas e Restrição de Venda — preços, descontos, valores exigidos por item e o que pode ser vendido.' },
      { title: 'Processo do Pedido - Permissões e Parâmetros', slug: 'processo-do-pedido-permissoes-parametros', subgroup: 'Pedido', order: 6, description: 'Parte 6 (final): permissões que controlam a tela/ações e parâmetros do sistema (país, valores/prazos, pagamento, bonificação, crédito, grupos de e-mail e Ignition) que ajustam o fluxo.' },
      { title: 'Aprovação de Pedidos - Sem Ignition', slug: 'aprovacao-de-pedidos-sem-ignition', subgroup: 'Pedido', order: 20, description: 'Criação e aprovação de pedidos pela fila SEM Ignition (ADM, Crédito e Cobrança Nacional), com fluxograma da rota de aprovação.' },
      { title: 'Configuração de Produtos no Lounge', slug: 'configuracao-de-produtos-no-lounge', subgroup: 'Produtos', order: 1, description: 'Parametrização de produtos por localidade e roteamento dos itens para o Lounge/Centro correto.' },
      { title: 'Faturamento de Pedido e Movimento de Serial', slug: 'faturamento-e-movimento-serial', subgroup: 'Faturamento', order: 1, description: 'Fluxo técnico de HML/QA: do pedido aprovado ao faturamento no SAP, à validação da nota fiscal e à inserção do movimento serial usado em devoluções e trocas.' },
      { title: 'Troca, Devolução e Cancelamento (TDC)', slug: 'troca-devolucao-cancelamento-tdc', subgroup: 'Faturamento', order: 2, description: 'Fluxo do Pedido TDC: triagem que recebe itens de volta, gera pedidos de devolução, troca ou consignado e apura crédito ou débito para o cliente.' },
      { title: 'Fechamento de Consignado', slug: 'fechamento-de-consignado', subgroup: 'Faturamento', order: 3, description: 'Fluxo do fechamento de consignado: selecionar os itens que ficaram em consignação no cliente, equalizar desconto e gerar o pedido de faturamento — por cliente ou por nota fiscal.' },
      { title: 'Transferência Reversa', slug: 'transferencia-reversa', subgroup: 'Faturamento', order: 4, description: 'Fluxo da transferência reversa: bipar os itens que voltam de um Lounge para outro (Centro origem → destino), registrar o retorno no SAP e finalizar a transferência.' },
      { title: 'Integração com o SAP (S/4HANA) - Visão Geral', slug: 'integracao-sap-visao-geral', subgroup: 'Integração SAP', order: 1, description: 'Como funciona a integração com o SAP S/4HANA: motor de etapas dirigido por configuração, os quatro fluxos encadeados, estados e monitoramento.' },
      { title: 'Integração SAP - Os quatro fluxos', slug: 'integracao-sap-os-quatro-fluxos', subgroup: 'Integração SAP', order: 2, description: 'Passo a passo dos quatro fluxos de integração com o SAP: Business Partner (cliente), Sales Order (pedido), Outbound Delivery (remessa) e Billing Document (fatura).' },
      { title: 'Pagamentos - Geração de Link (PIX, Cartão e Maquininha)', slug: 'pagamentos-geracao-de-link', subgroup: 'Pagamentos', order: 1, description: 'Como o pedido gera cobrança após a aprovação: roteamento pós-aprovação, link PIX (EFI/GerenciaNet), link de cartão e cobrança na maquininha (Pagar.me), chave PIX e notificações.' },
      { title: 'Pagamento Misto', slug: 'pagamento-misto', subgroup: 'Pagamentos', order: 2, description: 'Fluxo do pagamento misto: combinar mais de uma forma de pagamento no mesmo pedido (boleto, PIX e cartão), com o ciclo de status de token, cobrança e confirmação.' },
      { title: 'Simular Pagamentos em Homologação (QA)', slug: 'simular-pagamentos-homologacao', subgroup: 'Pagamentos', order: 3, description: 'Procedimento de QA para confirmar pagamentos de cartão em Homologação (sem captura real): PagarMe (webhook charge.paid), PayGo (gerador de cartão VISA) e Pagamento Misto (mutation GraphQL).' },
      { title: 'Ocorrência PFCQ - do recebimento ao encerramento', slug: 'ocorrencia-pfcq', subgroup: 'Ocorrências', order: 1, description: 'Fluxo da Ocorrência PFCQ: registrar e analisar uma queixa técnica/não conformidade de produto, do recebimento à análise técnica, procedência, faturamento e encerramento.' },
      { title: 'Análise de Qualidade e Refugo', slug: 'analise-de-qualidade-e-refugo', subgroup: 'Qualidade', order: 1, description: 'Fluxo de análise de qualidade: triar e classificar os produtos que retornam (vendável ou sucata), transferir para o SAP/Delage e aplicar as regras de refugo por produto e lote.' },
      { title: 'Leads - do Lead à Pipeline (Kanban) e conversão', slug: 'leads-pipeline-e-conversao', subgroup: 'Leads', order: 1, description: 'Fluxo do lead: da entrada e qualificação à movimentação pela pipeline no Kanban, com histórico de interação e alertas de SLA, até o fechamento (ganho ou perda).' },
      { title: 'Crédito e Antifraude (ClearSale)', slug: 'credito-e-antifraude-clearsale', subgroup: 'Crédito', order: 1, description: 'Análise de crédito e antifraude no cadastro do cliente com a ClearSale: score de fraude, insights, ratings, antecedentes, biometria facial e classificação de crédito.' },
      { title: 'Motor de Crédito (Análise Automática do Pedido)', slug: 'motor-de-credito', subgroup: 'Crédito', order: 2, description: 'Como o Motor de Crédito (regras R006) analisa o pedido no envio: sequência de regras que decide entre aprovar automaticamente ou mandar para a Mesa de Crédito, e onde a decisão aparece.' },
      { title: 'Verificar a Decisão do Motor de Crédito (QA)', slug: 'verificar-decisao-motor-de-credito', subgroup: 'Crédito', order: 3, description: 'Procedimento de QA/suporte para conferir o que o Motor de Crédito decidiu em um pedido: pontos de verificação e como ler o log por regra.' },
      { title: 'Motor de Crédito - Análise Automática do Pedido', slug: 'motor-de-credito-analise-automatica', subgroup: 'Crédito', order: 2, description: 'Análise automática do pedido antes das filas: a árvore de decisão do Motor de Crédito (Blacklist, Depósito, Cartão/PIX, Bonificação, OPL, Pagamento Misto, Serasa, CAR e Valor) e as 12 validações da alçada Adm. Vendas que geram os motivos de bloqueio.' },
      { title: 'GO.ON - Agenda e Roteirização de Campo', slug: 'goon-agenda-e-roteirizacao', subgroup: 'Roteirizador', order: 1, description: 'Fluxo do atendimento de campo: montar a agenda, associar o formulário, definir disponibilidade (jornada/ausência) e integrar ao GO.ON, que gera a OS e executa no mobile.' },
      { title: 'Contrato - do rascunho às assinaturas e comodato', slug: 'contrato-cadastro-aprovacao-assinatura', subgroup: 'Contratos', order: 1, description: 'Fluxo do contrato: do rascunho à aprovação pelos grupos responsáveis, à assinatura eletrônica (ZapSign) e à geração dos pedidos de comodato, com renovação, aditivo e cancelamento.' },
      { title: 'Solicitações HandsOn (Logística de Treinamento)', slug: 'solicitacoes-handson-treinamento', subgroup: 'Ocorrências', order: 2, description: 'Fluxo das Solicitações HandsOn: abrir e conduzir pedidos de logística de treinamento (professor, material ou visita à fábrica) vinculados aos cursos.' },
      { title: 'Planejamento de Vendas e Cotas', slug: 'planejamento-de-vendas-e-cotas', subgroup: 'Planejamento de Vendas', order: 1, description: 'Fluxo do planejamento de vendas: distribuir e ajustar as metas/cotas de venda pela estrutura comercial, do topo ao consultor, com registro de quem alterou.' },
      { title: 'Romaneio', slug: 'romaneio', subgroup: 'Romaneio', order: 1, description: 'Fluxo de separação, etiquetagem, romaneio e coleta de remessas.' },
      { title: 'Ambiente de Testes por Branch via Docker (QA Docker Manager)', slug: 'execucao-qa-docker-manager', subgroup: 'Docker', order: 1, description: 'Procedimento de QA para subir ambientes de teste isolados por branch com o QA Docker Manager, da preparação local à validação da aplicação.' },
    ],
  },
  { title: 'Mapa de Fluxos', slug: 'mapa-de-fluxos', description: 'Visão de conjunto dos fluxos e como eles se conectam, do lead ao faturamento e ao pós-venda.', pages: [] },
  { title: 'APIs', slug: 'apis', description: 'Integrações disponíveis para troca de informações com outros sistemas.', pages: [] },
  { title: 'Migrations', slug: 'migrations', description: 'Controle de versões de estrutura de dados do sistema.', pages: [] },
  { title: 'Parâmetros', slug: 'parametros', description: 'Parâmetros gerais de configuração do sistema.', pages: [] },
  { title: 'Permissões', slug: 'permissoes', description: 'Como as permissões controlam o acesso a telas e ações.', pages: [] },
  { title: 'Referência - Status do Cliente', slug: 'referencia-status-cliente', description: 'Tabela de referência de todos os status do cadastro de cliente e a ação de suporte de cada um.', pages: [] },
  { title: 'Referência - Status do Pedido', slug: 'referencia-status-pedido', description: 'Tabela de referência de todos os status do pedido, do rascunho ao faturamento, e a ação de suporte de cada um.', pages: [] },
  { title: 'Referência - Motivos de Bloqueio', slug: 'referencia-motivos-de-bloqueio', description: 'Tabela de referência dos motivos de bloqueio de aprovação de pedido e a alçada que trata cada um.', pages: [] },
  { title: 'Referência - Tipos de Pedido (Operações Inteligentes)', slug: 'referencia-tipos-de-pedido', description: 'O que define o tipo de um pedido: a Operação Inteligente (categoria de negócio + código de ordem do SAP como ORB, ZKBB, ZKEB) e a tabela de referência de todos os códigos.', pages: [] },
  {
    title: 'Banco de Dados / DBA',
    slug: 'banco-de-dados',
    description: 'Assuntos de banco de dados e DBA: estrutura de dados e as tabelas de De/Para usadas nas integrações.',
    pages: [
      { title: 'De Para', slug: 'de-para', description: 'Tabelas e mapeamentos De/Para entre o CrmSin e o SAP S/4HANA (e o integrador legado RFC/BAPI).' },
    ],
  },
  { title: 'Templates', slug: 'templates', description: 'Modelos reutilizados em documentos, mensagens e etiquetas.', pages: [] },
  {
    title: 'Regras de Validação',
    slug: 'regras-de-validacao',
    description: 'Regras de validação de campo das telas (o que trava o Salvar/Enviar), por tela.',
    pages: [
      { title: 'Cliente', slug: 'cliente', order: 1, description: 'Regras de validação do cadastro de Cliente (obrigatórios por tipo de pessoa, documento, fiscais, CRO, contatos).' },
      { title: 'Pedido', slug: 'pedido', order: 2, description: 'Regras de validação do Pedido (obrigatórios, estrutura comercial, itens, pagamento, limites).' },
      { title: 'Lead', slug: 'lead', order: 3, description: 'Regras de validação do cadastro de Lead (obrigatórios, documento/e-mail, cliente Base SIN, valor potencial).' },
      { title: 'Contrato', slug: 'contrato', order: 4, description: 'Regras de validação do Contrato (obrigatórios, estrutura comercial, vigência, rebate, Curso e ZapSign).' },
      { title: 'Fechamento de Consignado', slug: 'fechamento-de-consignado', order: 5, description: 'Regras de validação do Fechamento de Consignado (obrigatórios da solicitação e regras de desconto).' },
      { title: 'Produto', slug: 'produto', order: 6, description: 'Regras de validação do cadastro de Produto (obrigatórios, dimensões/pesos e limites de tamanho).' },
      { title: 'Orçamento', slug: 'orcamento', order: 7, description: 'Regras de validação do Orçamento (obrigatórios, limites e regras dos itens).' },
      { title: 'Trocas/Devoluções (TDC)', slug: 'trocas-devolucoes-tdc', order: 8, description: 'Regras de validação do Pedido TDC (triagem e item de troca).' },
      { title: 'Política Comercial', slug: 'politica-comercial', order: 9, description: 'Regras de validação da Política Comercial (obrigatórios, vigência, desconto, range e condicionais por Tipo/Regra).' },
      { title: 'Condição de Pagamento', slug: 'condicao-de-pagamento', order: 10, description: 'Regras de validação da Condição de Pagamento (obrigatórios e faixas de prazo/parcelas/código ERP).' },
      { title: 'Ocorrência', slug: 'ocorrencia', order: 11, description: 'Regras de validação da Ocorrência (Observações, Cliente, Centro e Consultor FVE obrigatórios).' },
      { title: 'Empresa', slug: 'empresa', order: 12, description: 'Regras de validação do cadastro de Empresa (obrigatórios e limites de tamanho).' },
      { title: 'Lounge (Centro)', slug: 'lounge', order: 13, description: 'Regras de validação do cadastro de Lounge/Centro (obrigatórios, CNPJ e limites).' },
      { title: 'Mensagem Personalizada', slug: 'mensagem-personalizada', order: 14, description: 'Regras de validação da Mensagem Personalizada (Mensagem e Tipo de Mensagem obrigatórios).' },
      { title: 'Usuário', slug: 'usuario', order: 15, description: 'Regras de validação do cadastro de Usuário (obrigatórios, senha inicial, autenticação AD e genérico, limites).' },
      { title: 'Regra de Aprovação', slug: 'regra-de-aprovacao', order: 16, description: 'Regras de validação da Regra de Aprovação e das Etapas (nome, entidade, modo de execução, grupo, ordem).' },
      { title: 'Entidade de Aprovação', slug: 'entidade-de-aprovacao', order: 17, description: 'Regras de validação da Entidade de Aprovação (Nome e Status obrigatórios).' },
      { title: 'Refugo', slug: 'refugo', order: 18, description: 'Regras de validação do Refugo (Produto, Lote e Status obrigatórios).' },
      { title: 'Registros (Regulatórios)', slug: 'registros', order: 19, description: 'Regras de validação dos Registros regulatórios (País, limites e condicionais por país).' },
      { title: 'Cadastros Base', slug: 'cadastros-base', order: 20, description: 'Regras de validação dos cadastros base (País, Estado, Cidade e Incoterm).' },
    ],
  },
  {
    title: 'AZURE',
    slug: 'azure',
    description: 'Padrões e modelos para abrir itens no Azure DevOps: reporte de bug e requisito de melhoria/desenvolvimento (PBI).',
    pages: [
      { title: 'Abertura de BUG', slug: 'abertura-de-bug', order: 1, description: 'Modelo de prompt para reporte de bug e passo a passo de abertura no Azure DevOps, com campos obrigatórios.' },
      { title: 'Abertura de Melhoria / Desenvolvimento (PBI)', slug: 'abertura-de-melhoria-pbi', order: 2, description: 'Modelo de prompt para documentação de requisito (PBI) e passo a passo de abertura no Azure DevOps, com campos obrigatórios.' },
    ],
  },
];

export const modules: ModuleDef[] = [
  {
    id: 'administrador',
    label: 'Administrador',
    description: 'Configurações administrativas gerais do sistema.',
    order: 1,
    routines: [
      { title: 'Termos de Aceite', slug: 'termos-de-aceite', description: 'Cadastro dos termos de aceite e de suas versões publicadas.' },
      { title: 'Amarração de Faturamento por Lounge', slug: 'amarracao-de-faturamento-por-lounge', description: 'Vincula regras de faturamento a cada Lounge.' },
      { title: 'Anexos', slug: 'anexos', description: 'Consulta e gestão central dos anexos por domínio e tipo.' },
      { title: 'Atributo', slug: 'atributo', description: 'Cadastro de atributos usados em outros registros.' },
      { title: 'Atualizador de Arquivos Json', slug: 'atualizador-de-arquivos-json', description: 'Atualização de arquivos JSON de configuração.' },
      { title: 'Campo Validação', slug: 'campo-validacao', description: 'Regras de validação de campos do sistema.' },
      { title: 'Canal de Entrada', slug: 'canal-de-entrada', description: 'Cadastro dos canais de entrada de registros.' },
      { title: 'Lounge', slug: 'lounge', description: 'Cadastro das unidades Lounge.' },
      { title: 'Chave e Valor', slug: 'chave-e-valor', description: 'Pares de chave e valor de configuração.' },
      { title: 'Cidade', slug: 'cidade', description: 'Cadastro de cidades.' },
      { title: 'Conciliadora Pix', slug: 'conciliadora-pix', description: 'Conciliação de pagamentos via PIX.' },
      { title: 'Controle de Funcionalidade', slug: 'controle-de-funcionalidade', description: 'Ativação e controle de funcionalidades do sistema.' },
      { title: 'Dado Bancário', slug: 'dado-bancario', description: 'Cadastro de dados bancários.' },
      { title: 'Domínio de Anexo', slug: 'dominio-de-anexo', description: 'Domínios (origens) usados nos anexos.' },
      { title: 'Empresa', slug: 'empresa', description: 'Cadastro das empresas do grupo.' },
      { title: 'Endereço', slug: 'endereco', description: 'Cadastro de endereços.' },
      { title: 'Estado', slug: 'estado', description: 'Cadastro de estados (UF).' },
      { title: 'Impressora de Etiqueta', slug: 'impressora-de-etiqueta', description: 'Cadastro das impressoras de etiqueta.' },
      { title: 'Incoterm', slug: 'incoterm', description: 'Cadastro dos Incoterms usados nas operações.' },
      { title: 'Log de Execução de Serviço', slug: 'log-de-execucao-de-servico', description: 'Consulta e registro das execuções de serviços e integrações do sistema.' },
      { title: 'Mensagem Personalizada', slug: 'mensagem-personalizada', description: 'Cadastro e consulta das mensagens padronizadas por tipo de mensagem.' },
      { title: 'Modo Projeto', slug: 'modo-projeto', description: 'Configurações do modo projeto do sistema.' },
      { title: 'Módulo de Negócio', slug: 'modulo-de-negocio', description: 'Cadastro dos módulos de negócio.' },
      { title: 'País', slug: 'pais', description: 'Cadastro de países.' },
      { title: 'Parâmetro', slug: 'parametro', description: 'Parâmetros gerais de configuração do sistema.' },
      { title: 'Porto de Destino', slug: 'porto-de-destino', description: 'Cadastro dos portos de destino.' },
      { title: 'Post', slug: 'post', description: 'Publicações e avisos exibidos no sistema.' },
      { title: 'Questionários', slug: 'questionarios', description: 'Cadastro de questionários.' },
      { title: 'Serviço Agendado', slug: 'servico-agendado', description: 'Cadastro de serviços agendados.', unavailable: true },
      { title: 'Execução de Serviço Agendado', slug: 'execucao-de-servico-agendado', description: 'Acompanhamento das execuções de serviços agendados.', unavailable: true },
      { title: 'Gerenciador de Usuários Conectados', slug: 'gerenciador-de-usuarios-conectados', description: 'Gestão dos usuários conectados no sistema.' },
      { title: 'Terminal de Pagamento', slug: 'terminal-de-pagamento', description: 'Cadastro dos terminais de pagamento.' },
      { title: 'Tipos de Anexo', slug: 'tipos-de-anexo', description: 'Tipos (classificações) usados nos anexos.' },
      { title: 'Tipo de Logradouro', slug: 'tipo-de-logradouro', description: 'Cadastro dos tipos de logradouro.' },
      { title: 'Tipo de Mensagem', slug: 'tipo-de-mensagem', description: 'Classificação das mensagens personalizadas.' },
      { title: 'Trabalho', slug: 'trabalho', description: 'Cadastro de trabalhos do sistema.' },
    ],
  },
  {
    id: 'aprovacoes',
    label: 'Aprovações',
    description: 'Regras e fluxos de aprovação usados por outros módulos.',
    order: 2,
    routines: [
      { title: 'Acompanhamento Ciclos de Aprovação', slug: 'acompanhamento-ciclos-de-aprovacao', description: 'Consulta e acompanhamento dos ciclos de aprovação e suas etapas.' },
      { title: 'Entidade de Aprovação', slug: 'entidade-de-aprovacao', description: 'Define o que pode ser submetido a aprovação.' },
      { title: 'Fila de Aprovações - Clientes', slug: 'nova-fila-de-aprovacao-clientes', description: 'Fila para aprovar, reprovar ou avaliar os clientes aguardando liberação.' },
      { title: 'Fila de Aprovações - Contratos', slug: 'fila-de-aprovacoes-contratos', description: 'Fila para aprovar, reprovar ou avaliar os contratos aguardando liberação.', unavailable: true },
      { title: 'Fila de Aprovações - Pedidos', slug: 'fila-de-aprovacoes-pedidos', description: 'Fila para aprovar, reprovar ou avaliar os pedidos aguardando liberação.' },
      { title: 'Regra de Aprovação', slug: 'regra-de-aprovacao', description: 'Define quem aprova e em qual condição.' },
      { title: 'Sub-Status - Ciclo de Aprovação', slug: 'sub-status-ciclo-de-aprovacao', description: 'Cadastro dos sub-status aplicados ao aprovar, reprovar ou enviar para avaliação.' },
    ],
  },
  {
    id: 'autenticador',
    label: 'Autenticador',
    description: 'Usuários, perfis, grupos e controle de acesso ao sistema.',
    order: 3,
    routines: [
      { title: 'Departamento de Usuário', slug: 'departamento-de-usuario', description: 'Agrupa usuários por área da empresa.' },
      { title: 'Grupo', slug: 'grupo', description: 'Agrupa usuários para facilitar permissões.' },
      { title: 'Módulo', slug: 'modulo', description: 'Cadastro dos módulos disponíveis no sistema.' },
      { title: 'Perfil', slug: 'perfil', description: 'Conjunto de permissões atribuído a usuários.' },
      { title: 'Tentativa de Login', slug: 'tentativa-de-login', description: 'Histórico de acessos e tentativas de login.' },
      { title: 'URL', slug: 'url', description: 'Endereços cadastrados e associados a permissões.' },
      { title: 'Usuário', slug: 'usuario', description: 'Cadastro de usuários que acessam o sistema.' },
    ],
  },
  {
    id: 'clientes',
    label: 'Clientes',
    description: 'Cadastros comerciais e fiscais relacionados aos clientes.',
    order: 4,
    routines: [
      { title: 'Agrupamento de Cliente', slug: 'agrupamento-de-cliente', description: 'Reúne clientes para análises e regras comerciais.' },
      { title: 'Anexo de Cliente', slug: 'anexo-de-cliente', description: 'Documentos vinculados ao cadastro do cliente.' },
      { title: 'Atividade Econômica', slug: 'atividade-economica', description: 'Classificação da atividade econômica do cliente.' },
      { title: 'Canal', slug: 'canal', description: 'Canal de venda associado ao cliente.' },
      { title: 'Categoria CFOP', slug: 'categoria-cfop', description: 'Categoria fiscal usada nas operações do cliente.' },
      { title: 'Classificação Comercial', slug: 'classificacao-comercial', description: 'Classificação usada em políticas comerciais.' },
      { title: 'Cliente', slug: 'cliente', description: 'Cadastro central de dados do cliente.' },
      { title: 'Fila de Aprovações de Cadastros', slug: 'fila-de-aprovacoes-de-cadastros', description: 'Fila dos cadastros de cliente aguardando aprovação.' },
      { title: 'Grupo Econômico', slug: 'grupo-economico', description: 'Agrupamento de clientes que pertencem ao mesmo grupo econômico.' },
      { title: 'Parâmetro de Entidade Especial', slug: 'parametro-de-entidade-especial', description: 'Configurações específicas para clientes especiais.' },
      { title: 'Perfil de Consumo', slug: 'perfil-de-consumo', description: 'Perfil de consumo usado em planejamento e metas.' },
      { title: 'Ramo de Atividade', slug: 'ramo-de-atividade', description: 'Ramo de atuação do cliente.' },
      { title: 'Rede de Cliente', slug: 'rede-de-cliente', description: 'Agrupamento de clientes que pertencem à mesma rede.' },
      { title: 'Regime Especial', slug: 'regime-especial', description: 'Regimes tributários diferenciados aplicáveis ao cliente.' },
      { title: 'Regras de Pagamento', slug: 'regras-de-pagamento', description: 'Habilita formas e condições de pagamento permitidas por cliente.' },
      { title: 'SIN Partner', slug: 'sin-partner', description: 'Cadastro de parceiros do programa SIN Partner.' },
    ],
  },
  {
    id: 'contratos',
    label: 'Contratos',
    description: 'Contratos comerciais, metas e políticas associadas.',
    order: 5,
    routines: [
      { title: 'Anexo de Contrato', slug: 'anexo-de-contrato', description: 'Documentos vinculados ao contrato.' },
      { title: 'Contrato', slug: 'contrato', description: 'Cadastro central de contratos comerciais.' },
      { title: 'Meta de Consumo', slug: 'meta-de-consumo', description: 'Metas de consumo previstas em contrato.' },
      { title: 'Período de Curso', slug: 'periodo-de-curso', description: 'Períodos vinculados a cursos ou treinamentos contratados.' },
      { title: 'Política de Contrato', slug: 'politica-de-contrato', description: 'Regras comerciais aplicadas ao contrato.' },
      { title: 'Turma de Curso', slug: 'turma-de-curso', description: 'Turmas relacionadas a cursos vinculados ao contrato.' },
    ],
  },
  {
    id: 'faturamentos',
    label: 'Faturamentos',
    description: 'Rotinas de faturamento, consignado e relatórios relacionados.',
    order: 6,
    routines: [
      { title: 'Análise DataMatrix', slug: 'analise-datamatrix', description: 'Conferência de códigos DataMatrix nas remessas.' },
      { title: 'Análise de Consignado', slug: 'analise-de-consignado', description: 'Lê no SAP o consignado/faturado/devolvido e compara com o saldo MSKU.' },
      { title: 'Buscar Remessa', slug: 'buscar-remessa', description: 'Consulta e busca de remessas.', unavailable: true },
      { title: 'Monitor SAP Consignado', slug: 'monitor-sap-consignado', description: 'Acompanhamento dos envios de consignado ao SAP e o que precisa de ação.' },
      { title: 'Relatório de Remessas', slug: 'relatorio-de-remessas', description: 'Consulta das remessas de faturamento por pedido, cliente, lounge, período e status.' },
      { title: 'Fechamento de Consignado', slug: 'fechamento-de-consignado', description: 'Encerramento de períodos de consignado.' },
      { title: 'Fila de Remessas Aguardando Separação', slug: 'fila-de-remessas-aguardando-separacao', description: 'Acompanhamento de remessas pendentes de separação.' },
      { title: 'Fila do Romaneio', slug: 'fila-do-romaneio', description: 'Acompanhamento das remessas na fila do romaneio.' },
      { title: 'Fila de Geração de Etiquetas', slug: 'fila-de-geracao-de-etiquetas', description: 'Acompanhamento da geração de etiquetas das remessas.' },
      { title: 'Trocas/Devoluções', slug: 'trocas-devolucoes', description: 'Triagem, devolução e troca de produtos por protocolo, com bipagem e geração de pedidos.' },
      { title: 'Relatório de Consignado', slug: 'relatorio-de-consignado', description: 'Relatório com a posição de itens consignados.' },
      { title: 'Relatório de Status do Serial', slug: 'relatorio-de-status-do-serial', description: 'Relatório com a situação atual de cada serial.' },
      { title: 'Relatório Operador Logístico', slug: 'relatorio-operador-logistico', description: 'Relatório de movimentações pelo operador logístico.' },
      { title: 'Transferência Reversa', slug: 'transferencia-reversa', description: 'Registro e acompanhamento de transferências reversas.' },
    ],
  },
  {
    id: 'fiscal',
    label: 'Fiscal',
    description: 'Configurações fiscais e tributárias do sistema.',
    order: 7,
    routines: [
      { title: 'Apuração CBS', slug: 'apuracao-cbs', description: 'Consulta da apuração da CBS na Receita Federal: débitos, créditos, pagamentos e recolhimentos.' },
      { title: 'Nota Fiscal de Transporte', slug: 'nota-fiscal-de-transporte', description: 'Solicitação da NF de transporte pela planilha do ticket, com envio ao SAP e acompanhamento das etapas.' },
      { title: 'Feature Flag do Módulo Fiscal', slug: 'feature-flag-do-modulo-fiscal', description: 'Ativação de funcionalidades do módulo fiscal.' },
      { title: 'Memória de Cálculo Fiscal', slug: 'memoria-de-calculo-fiscal', description: 'Consulta da memória de cálculo fiscal dos pedidos e o resultado da comparação.' },
      { title: 'Sequência de Acesso', slug: 'sequencia-de-acesso', description: 'Ordem de aplicação de regras fiscais.' },
      { title: 'Tipo de Imposto', slug: 'tipo-de-imposto', description: 'Cadastro dos tipos de imposto utilizados.' },
    ],
  },
  {
    id: 'ignition',
    label: 'Ignition',
    description: 'Painéis de indicadores e acompanhamento operacional.',
    order: 8,
    routines: [
      { title: 'Dashboard', slug: 'dashboard', description: 'Painel com indicadores consolidados.' },
    ],
  },
  {
    id: 'integrador',
    label: 'Integrador',
    description: 'Integrações do sistema com outras plataformas.',
    order: 9,
    routines: [
      { title: 'Configuração de Integração SAP', slug: 'configuracao-de-integracao-sap', description: 'Parâmetros de integração com o SAP.' },
      { title: 'Tipo de Etapa', slug: 'tipo-de-etapa', description: 'Cadastro dos tipos de etapa dos fluxos de integração.' },
      { title: 'Fluxos de Integração', slug: 'fluxos-de-integracao', description: 'Definição dos fluxos de integração do sistema.' },
      { title: 'Monitoramento de Integrações SAP', slug: 'monitoramento-de-integracoes-sap', description: 'Acompanhamento das integrações com o SAP.' },
    ],
  },
  {
    id: 'inventarios',
    label: 'Inventários',
    description: 'Contagem e acompanhamento de inventários de estoque.',
    order: 10,
    routines: [
      { title: 'Contagem Inventário', slug: 'contagem-inventario', description: 'Registro das contagens realizadas.' },
      { title: 'Inventário', slug: 'inventario', description: 'Cadastro e acompanhamento de inventários.' },
      { title: 'Inventários Disponíveis', slug: 'inventarios-disponiveis', description: 'Lista de inventários disponíveis para contagem, com a ação de iniciar a contagem.' },
    ],
  },
  {
    id: 'leads',
    label: 'Leads',
    description: 'Prospecção comercial e acompanhamento de oportunidades.',
    order: 11,
    routines: [
      { title: 'Indicação de Lead', slug: 'indicacao-de-lead', description: 'Registro de indicações recebidas.' },
      { title: 'Quadro Kanban Leads', slug: 'quadro-kanban-leads', description: 'Acompanhamento visual dos leads em andamento.' },
      { title: 'Pipeline de Venda', slug: 'pipeline-de-venda', description: 'Etapas do funil comercial de leads.' },
    ],
  },
  {
    id: 'ocorrencias',
    label: 'Ocorrências',
    description: 'Registro e tratamento de ocorrências e solicitações.',
    order: 12,
    routines: [
      { title: 'Ocorrências PFCQ', slug: 'ocorrencias-pfcq', description: 'Ocorrências relacionadas a produto, fornecedor, cliente ou qualidade.' },
      { title: 'Pesquisas', slug: 'pesquisas', description: 'Pesquisas de satisfação e feedback.' },
      { title: 'Solicitações HandsOn', slug: 'solicitacoes-handson', description: 'Pedidos de treinamento prático (HandsOn).' },
      { title: 'Tipo Incidência', slug: 'tipo-incidencia', description: 'Classificação usada nas ocorrências registradas.' },
    ],
  },
  {
    id: 'pedidos',
    label: 'Pedidos',
    description: 'Pedidos de venda, orçamentos, notas fiscais e parâmetros comerciais.',
    order: 13,
    routines: [
      { title: 'Relatório de Termos do Pedido', slug: 'relatorio-de-termos-do-pedido', description: 'Relatório dos termos de pedido gerados e do status das assinaturas.' },
      { title: 'Anexo de Pedido', slug: 'anexo-de-pedido', description: 'Documentos vinculados ao pedido.' },
      { title: 'Caixas do Pedido', slug: 'caixas-do-pedido', description: 'Controle de caixas usadas no envio do pedido.', unavailable: true },
      { title: 'Categoria Item', slug: 'categoria-item', description: 'Categoria usada para classificar itens do pedido.' },
      { title: 'Nova Fila de Aprovação - Pedidos', slug: 'nova-fila-de-aprovacao-pedidos', description: 'Fila de pedidos aguardando aprovação.', unavailable: true },
      { title: 'Item Lista de Preço', slug: 'item-lista-de-preco', description: 'Itens e valores de uma lista de preço.' },
      { title: 'Item Orçamento', slug: 'item-orcamento', description: 'Itens que compõem um orçamento.' },
      { title: 'Lista de Preço', slug: 'lista-de-preco', description: 'Cadastro de listas de preço comerciais.' },
      { title: 'Log Análise de Pedido', slug: 'log-analise-de-pedido', description: 'Informações de cadastro e alteração da análise do pedido.' },
      { title: 'Log de Faturamento SAP', slug: 'log-de-faturamento-sap', description: 'Acompanhamento do envio de faturamento ao SAP.', unavailable: true },
      { title: 'Moeda', slug: 'moeda', description: 'Cadastro de moedas usadas em pedidos e orçamentos.' },
      { title: 'Motivo da Ordem', slug: 'motivo-da-ordem', description: 'Cadastro dos motivos usados nas ordens.' },
      { title: 'Nota Fiscal', slug: 'nota-fiscal', description: 'Consulta de notas fiscais emitidas.' },
      { title: 'Notas Fiscais - XML', slug: 'notas-fiscais-xml', description: 'Arquivos XML das notas fiscais.' },
      { title: 'Operação Inteligente', slug: 'operacao-inteligente', description: 'Regras automáticas aplicadas na criação de pedidos.' },
      { title: 'Orçamento', slug: 'orcamento', description: 'Cadastro e acompanhamento de orçamentos.' },
      { title: 'Parâmetros de Pedidos por Produto/Filial', slug: 'parametros-de-pedidos-por-produto-filial', description: 'Segmenta por produto, centro/filial e geografia a ordem de busca dos parâmetros de pedido.' },
      { title: 'Configuração de Produtos no Lounge', slug: 'configuracao-de-produtos-no-lounge', description: 'Configurações de exibição de produtos no Lounge.' },
      { title: 'Pedido', slug: 'pedido', description: 'Cadastro e acompanhamento de pedidos de venda.' },
      { title: 'Pedido para Integração', slug: 'pedido-para-integracao', description: 'Pedidos preparados para integração com outros sistemas.', unavailable: true },
      { title: 'Previsão de Entrega de Pedido', slug: 'previsao-de-entrega-de-pedido', description: 'Estimativa de prazo de entrega do pedido.' },
      { title: 'Regra de Frete', slug: 'regra-de-frete', description: 'Regras de cálculo de frete aplicadas ao pedido.' },
      { title: 'Taxa de Moeda', slug: 'taxa-de-moeda', description: 'Cotações usadas na conversão entre moedas.' },
      { title: 'Tipo Item', slug: 'tipo-item', description: 'Classificação do tipo de item do pedido.' },
      { title: 'Transportadora', slug: 'transportadora', description: 'Cadastro de transportadoras usadas na entrega.' },
      { title: 'Unidade Negócio', slug: 'unidade-negocio', description: 'Unidade de negócio associada ao pedido.' },
    ],
  },
  {
    id: 'planejamento-de-vendas',
    label: 'Planejamento de Vendas',
    description: 'Planejamento de metas e volumes de venda.',
    order: 14,
    routines: [
      { title: 'Planejamento de Vendas', slug: 'planejamento-de-vendas', description: 'Cadastro e acompanhamento do planejamento de vendas.' },
    ],
  },
  {
    id: 'politicas',
    label: 'Políticas',
    description: 'Políticas comerciais, condições de pagamento e territórios.',
    order: 15,
    routines: [
      { title: 'Condição de Pagamento', slug: 'condicao-de-pagamento', description: 'Prazos e condições aplicáveis ao pagamento.' },
      { title: 'Cota de Venda', slug: 'cota-de-venda', description: 'Cotas definidas para vendas.' },
      { title: 'Estrutura Comercial', slug: 'estrutura-comercial', description: 'Hierarquia comercial usada nas políticas.' },
      { title: 'Forma de Pagamento', slug: 'forma-de-pagamento', description: 'Formas de pagamento aceitas.' },
      { title: 'Parâmetro de Campanha', slug: 'parametro-de-campanha', description: 'Configurações usadas em campanhas comerciais.' },
      { title: 'Política Comercial', slug: 'politica-comercial', description: 'Regras comerciais aplicadas a pedidos e clientes.' },
      { title: 'Premiação Condicionada', slug: 'premiacao-condicionada', description: 'Regras de premiação vinculadas a metas.' },
      { title: 'Restrição de Venda', slug: 'restricao-de-venda', description: 'Restrições aplicadas a determinadas vendas.' },
      { title: 'Território', slug: 'territorio', description: 'Divisão territorial usada em políticas comerciais.' },
    ],
  },
  {
    id: 'produtos',
    label: 'Produtos',
    description: 'Cadastro de produtos, hierarquias, impostos e estoque.',
    order: 16,
    routines: [
      { title: 'Caixa de Embalagem', slug: 'caixa-de-embalagem', description: 'Cadastro das embalagens usadas no produto.' },
      { title: 'Conjunto de Fresa', slug: 'conjunto-de-fresa', description: 'Cadastro de conjuntos de fresa relacionados ao produto.' },
      { title: 'Família de Produto', slug: 'familia-de-produto', description: 'Agrupamento de produtos por família.' },
      { title: 'Grupo de Produto', slug: 'grupo-de-produto', description: 'Agrupamento de produtos para classificação comercial.' },
      { title: 'GTIN do Produto', slug: 'gtin-do-produto', description: 'Códigos de barras GTIN vinculados ao produto.' },
      { title: 'Hierarquia de Produto', slug: 'hierarquia-de-produto', description: 'Estrutura hierárquica usada para organizar produtos.' },
      { title: 'Imagem de Produto', slug: 'imagem-de-produto', description: 'Imagens vinculadas ao cadastro do produto.' },
      { title: 'Imposto Produto', slug: 'imposto-produto', description: 'Configuração tributária do produto.' },
      { title: 'Marca de Produto', slug: 'marca-de-produto', description: 'Marca associada ao produto.' },
      { title: 'Produto', slug: 'produto', description: 'Cadastro central de produtos do sistema.' },
      { title: 'Saldo de Estoque', slug: 'saldo-de-estoque', description: 'Consulta da posição de estoque do produto.' },
      { title: 'Saldo de Estoque Agrupado', slug: 'saldo-de-estoque-agrupado', description: 'Consulta da posição de estoque agrupada.' },
      { title: 'Tipo de Produto', slug: 'tipo-de-produto', description: 'Classificação do tipo de produto.' },
    ],
  },
  {
    id: 'qualidade',
    label: 'Qualidade',
    description: 'Rotinas de análise e controle de qualidade.',
    order: 17,
    routines: [
      { title: 'Análise de Qualidade', slug: 'analise-de-qualidade', description: 'Registro e acompanhamento de análises de qualidade.' },
      { title: 'Refugo', slug: 'refugo', description: 'Registro e acompanhamento de refugos.' },
    ],
  },
  {
    id: 'regulatorios',
    label: 'Regulatórios',
    description: 'Registros regulatórios, etiquetas e rastreabilidade.',
    order: 18,
    routines: [
      { title: 'Agência Reguladora', slug: 'agencia-reguladora', description: 'Cadastro das agências reguladoras aplicáveis.' },
      { title: 'Cartucho', slug: 'cartucho', description: 'Cadastro de cartuchos relacionados ao produto.' },
      { title: 'Conexão do Produto', slug: 'conexao-do-produto', description: 'Cadastro das conexões associadas ao produto.' },
      { title: 'Etiqueta de Rastreabilidade', slug: 'etiqueta-de-rastreabilidade', description: 'Modelo de etiqueta usado para rastreabilidade.' },
      { title: 'Etiqueta Emblistadora', slug: 'etiqueta-emblistadora', description: 'Modelo de etiqueta usado na emblistadora.' },
      { title: 'Etiqueta Encartuchadora', slug: 'etiqueta-encartuchadora', description: 'Modelo de etiqueta usado na encartuchadora.' },
      { title: 'Etiqueta Retrabalho Arábia Saudita', slug: 'etiqueta-retrabalho-arabia-saudita', description: 'Modelo de etiqueta de retrabalho para a Arábia Saudita.' },
      { title: 'Etiqueta Retrabalho Bulgária', slug: 'etiqueta-retrabalho-bulgaria', description: 'Modelo de etiqueta de retrabalho para a Bulgária.' },
      { title: 'Etiqueta Retrabalho Índia', slug: 'etiqueta-retrabalho-india', description: 'Modelo de etiqueta de retrabalho para a Índia.' },
      { title: 'Etiqueta Retrabalho Itália', slug: 'etiqueta-retrabalho-italia', description: 'Modelo de etiqueta de retrabalho para a Itália.' },
      { title: 'Etiqueta Retrabalho Manual', slug: 'etiqueta-retrabalho-manual', description: 'Etiqueta de retrabalho gerada manualmente.' },
      { title: 'Etiqueta Retrabalho México', slug: 'etiqueta-retrabalho-mexico', description: 'Modelo de etiqueta de retrabalho para o México.' },
      { title: 'Grupo do Produto', slug: 'grupo-do-produto', description: 'Agrupamento regulatório do produto.' },
      { title: 'Line Arábia Saudita', slug: 'line-arabia-saudita', description: 'Configuração regulatória de linha para a Arábia Saudita.' },
      { title: 'Linha do Produto', slug: 'linha-do-produto', description: 'Linha regulatória associada ao produto.' },
      { title: 'Lista Geral de Produtos', slug: 'lista-geral-de-produtos', description: 'Consulta geral de produtos com informações regulatórias.' },
      { title: 'Marcação CE', slug: 'marcacao-ce', description: 'Controle da marcação CE do produto.' },
      { title: 'Registros', slug: 'registros', description: 'Registros regulatórios vinculados ao produto.' },
      { title: 'Status Regulatórios', slug: 'status-regulatorios', description: 'Situação regulatória atual do produto.' },
      { title: 'Tipo do Material de Produção', slug: 'tipo-do-material-de-producao', description: 'Classificação do material usado na produção.' },
    ],
  },
  {
    id: 'roteirizador',
    label: 'Roteirizador',
    description: 'Agendas, formulários e jornadas de atendimento em campo.',
    order: 19,
    routines: [
      { title: 'Agenda', slug: 'agenda', description: 'Agenda de Atendimentos: calendário dos atendimentos de campo por dia, semana ou mês.' },
      { title: 'Ausência', slug: 'ausencia', description: 'Registro de ausências que afetam a agenda.' },
      { title: 'Formulário', slug: 'formulario', description: 'Cadastro de formulários usados em campo.' },
      { title: 'Formulário Agenda', slug: 'formulario-agenda', description: 'Associação entre formulários e agendas.', unavailable: true },
      { title: 'Campo do Formulário', slug: 'campo-do-formulario', description: 'Campos que compõem um formulário.' },
      { title: 'Tipo de Campo', slug: 'tipo-de-campo', description: 'Tipos de campo disponíveis para formulários.' },
      { title: 'Jornada', slug: 'jornada', description: 'Sequência de etapas de atendimento em campo.' },
      { title: 'Métricas', slug: 'metricas', description: 'Indicadores de acompanhamento do roteirizador.' },
      { title: 'Tipo de Agenda', slug: 'tipo-de-agenda', description: 'Classificação usada para tipos de agenda.' },
    ],
  },
  {
    id: 'simulador',
    label: 'Simulador',
    description: 'Treinos guiados passo a passo das telas, com o Dentinho. Nada é salvo no sistema.',
    order: 20,
    routines: [
      { title: 'Pedido', slug: 'pedido', description: 'Treino guiado do pedido de venda, do cliente à integração no SAP, com permissão e parâmetro por etapa.' },
      { title: 'Aprovação de Pedidos — Sem Ignition', slug: 'aprovacao-de-pedidos', description: 'Treino guiado da aprovação do pedido pela fila SEM Ignition (ciclo): ADM, Crédito e Cobrança Nacional, com permissão e parâmetro por etapa.' },
      { title: 'Aprovação de Pedidos — Com Ignition', slug: 'aprovacao-de-pedidos-com-ignition', description: 'Treino guiado da aprovação do pedido pela fila COM Ignition (orquestrada por ticket): ADM e Crédito, com permissão e parâmetro por etapa.' },
      { title: 'Aprovação de Cliente — Sem Ignition', slug: 'aprovacao-de-cliente-sem-ignition', description: 'Treino guiado da aprovação do cadastro de cliente pelo ciclo (SEM Ignition) por tipo de pessoa: Crédito e Fiscal, com permissão e parâmetro por etapa.' },
      { title: 'Aprovação de Cliente — Com Ignition', slug: 'aprovacao-de-cliente-com-ignition', description: 'Treino guiado da aprovação do cadastro de cliente pela fila COM Ignition (ticket) por tipo de pessoa: Crédito e Fiscal, com permissão e parâmetro por etapa.' },
      { title: 'Fechamento de Consignado', slug: 'fechamento-de-consignado', description: 'Treino guiado do fechamento de consignado: selecionar itens, equalizar desconto e gerar o pedido de faturamento.' },
      { title: 'Contrato', slug: 'contrato', description: 'Treino guiado do cadastro de Contrato, da abertura à assinatura (ZapSign), com permissão e parâmetro por etapa.' },
      { title: 'Lead', slug: 'lead', description: 'Treino guiado do Lead, do cadastro à pipeline (Kanban) e à conversão, com permissão e parâmetro por etapa.' },
      { title: 'Ocorrência PFCQ', slug: 'ocorrencia-pfcq', description: 'Treino guiado da Ocorrência PFCQ, do recebimento ao encerramento, com permissão e parâmetro por etapa.' },
      { title: 'Troca / Devolução (TDC)', slug: 'troca-devolucao-cancelamento', description: 'Treino guiado do Pedido TDC: triagem, itens, apuração de crédito/débito e geração do pedido.' },
      { title: 'Orçamento', slug: 'orcamento', description: 'Treino guiado do Orçamento e da geração do pedido, com permissão e parâmetro por etapa.' },
      { title: 'Produto', slug: 'produto', description: 'Treino guiado do cadastro de Produto (SKU, descrição, grupo, status e dimensões).' },
      { title: 'Cliente', slug: 'cliente', description: 'Treino guiado do cadastro de Cliente, do pré-cadastro ao envio para aprovação.' },
      { title: 'Controle de Funcionalidade', slug: 'controle-de-funcionalidade', description: 'Treino guiado do cadastro de uma funcionalidade (feature flag), com permissão e parâmetro por etapa.' },
      { title: 'Cidade', slug: 'cidade', description: 'Treino guiado do cadastro de Cidade.' },
      { title: 'Estado', slug: 'estado', description: 'Treino guiado do cadastro de Estado.' },
      { title: 'País', slug: 'pais', description: 'Treino guiado do cadastro de País.' },
      { title: 'Incoterm', slug: 'incoterm', description: 'Treino guiado do cadastro de Incoterm.' },
      ...generatedRoutines,
    ],
  },
];

export function getModule(id: string): ModuleDef | undefined {
  return modules.find((m) => m.id === id);
}

// --- Rótulos em inglês para a navegação (menu, home, breadcrumb, paginador) ---
// Fase inicial do bilíngue: os NOMES das rotinas (submenu) ainda usam o PT como
// fallback; serão traduzidos junto com o conteúdo de cada tela.
export const moduleEn: Record<string, { label: string; description: string }> = {
  administrador: { label: 'Administrator', description: 'General administrative settings of the system.' },
  aprovacoes: { label: 'Approvals', description: 'Approval rules and flows used by other modules.' },
  autenticador: { label: 'Authenticator', description: 'Users, profiles, groups and access control.' },
  clientes: { label: 'Customers', description: 'Commercial and tax records related to customers.' },
  contratos: { label: 'Contracts', description: 'Commercial contracts, targets and related policies.' },
  faturamentos: { label: 'Invoicing', description: 'Invoicing, consignment and related reports.' },
  fiscal: { label: 'Tax', description: 'Tax and fiscal settings of the system.' },
  ignition: { label: 'Ignition', description: 'Indicator panels and operational tracking.' },
  integrador: { label: 'Integrator', description: 'System integrations with other platforms.' },
  inventarios: { label: 'Inventories', description: 'Stock counting and inventory tracking.' },
  leads: { label: 'Leads', description: 'Commercial prospecting and opportunity tracking.' },
  ocorrencias: { label: 'Occurrences', description: 'Recording and handling occurrences and requests.' },
  pedidos: { label: 'Orders', description: 'Sales orders, quotes, invoices and commercial parameters.' },
  'planejamento-de-vendas': { label: 'Sales Planning', description: 'Planning of sales targets and volumes.' },
  politicas: { label: 'Policies', description: 'Commercial policies, payment terms and territories.' },
  produtos: { label: 'Products', description: 'Product records, hierarchies, taxes and stock.' },
  qualidade: { label: 'Quality', description: 'Quality analysis and control routines.' },
  regulatorios: { label: 'Regulatory', description: 'Regulatory records, labels and traceability.' },
  roteirizador: { label: 'Field Routing', description: 'Schedules, forms and field service journeys.' },
  simulador: { label: 'Simulator', description: 'Step-by-step guided training of the screens, with Dentinho. Nothing is saved in the system.' },
};

export const manualPageEn: Record<string, { title: string; description: string }> = {
  introducao: { title: 'Introduction', description: 'About this manual and how to use it.' },
  'como-acessar': { title: 'How to access the system', description: 'Login, first access and password recovery.' },
  'visao-geral': { title: 'System overview', description: 'How the SIN Implant System is organized.' },
  glossario: { title: 'Glossary', description: 'Terms and acronyms used in the system and manual.' },
  faq: { title: 'FAQ', description: 'Common questions about using the system.' },
};

export const tecnicoGroupEn: Record<string, { title: string; description: string }> = {
  fluxos: { title: 'Flows', description: 'How the main processes connect across modules.' },
  'mapa-de-fluxos': { title: 'Flow Map', description: 'A bird\'s-eye view of the flows and how they connect, from lead to invoicing and after-sales.' },
  apis: { title: 'APIs', description: 'Integrations available to exchange information with other systems.' },
  migrations: { title: 'Migrations', description: 'Version control of the system data structure.' },
  parametros: { title: 'Parameters', description: 'General system configuration parameters.' },
  permissoes: { title: 'Permissions', description: 'How permissions control access to screens and actions.' },
  'referencia-status-cliente': { title: 'Reference - Customer Status', description: 'Reference table of all customer registration statuses and the support action for each.' },
  'referencia-status-pedido': { title: 'Reference - Order Status', description: 'Reference table of all order statuses, from draft to invoicing, and the support action for each.' },
  'referencia-motivos-de-bloqueio': { title: 'Reference - Blocking Reasons', description: 'Reference table of order approval blocking reasons and the area that handles each one.' },
  'referencia-tipos-de-pedido': { title: 'Reference - Order Types (Smart Operations)', description: 'What defines an order\'s type: the Smart Operation (business category + SAP order code such as ORB, ZKBB, ZKEB) and the reference table of every code.' },
  'banco-de-dados': { title: 'Database / DBA', description: 'Database and DBA topics: data structure and the value-mapping (De/Para) tables used in integrations.' },
  templates: { title: 'Templates', description: 'Reusable models for documents, messages and labels.' },
  azure: { title: 'AZURE', description: 'Standards and templates to open items in Azure DevOps: bug reports and improvement/development requirements (PBI).' },
  'regras-de-validacao': { title: 'Validation Rules', description: 'Field validation rules of the screens (what blocks Save/Submit), per screen.' },
};

// Nomes das rotinas (submenu) em inglês, por "moduleId/slug". Fallback = título PT.
export const routineTitleEn: Record<string, string> = {
  ...generatedTitlesEn,
  'administrador/amarracao-de-faturamento-por-lounge': 'Lounge Invoicing Binding',
  'administrador/anexos': 'Attachments',
  'administrador/atributo': 'Attribute',
  'administrador/atualizador-de-arquivos-json': 'JSON File Updater',
  'administrador/campo-validacao': 'Field Validation',
  'administrador/canal-de-entrada': 'Entry Channel',
  'administrador/lounge': 'Lounge',
  'administrador/chave-e-valor': 'Key and Value',
  'administrador/cidade': 'City',
  'administrador/conciliadora-pix': 'PIX Reconciler',
  'administrador/controle-de-funcionalidade': 'Feature Control',
  'administrador/dado-bancario': 'Bank Details',
  'administrador/dominio-de-anexo': 'Attachment Domain',
  'administrador/empresa': 'Company',
  'administrador/endereco': 'Address',
  'administrador/estado': 'State',
  'administrador/impressora-de-etiqueta': 'Label Printer',
  'administrador/incoterm': 'Incoterm',
  'administrador/log-de-execucao-de-servico': 'Service Execution Log',
  'administrador/mensagem-personalizada': 'Custom Message',
  'administrador/modo-projeto': 'Project Mode',
  'administrador/modulo-de-negocio': 'Business Module',
  'administrador/pais': 'Country',
  'administrador/parametro': 'Parameter',
  'administrador/porto-de-destino': 'Destination Port',
  'administrador/post': 'Post',
  'administrador/questionarios': 'Questionnaires',
  'administrador/servico-agendado': 'Scheduled Service',
  'administrador/execucao-de-servico-agendado': 'Scheduled Service Execution',
  'administrador/gerenciador-de-usuarios-conectados': 'Connected Users Manager',
  'administrador/terminal-de-pagamento': 'Payment Terminal',
  'administrador/tipos-de-anexo': 'Attachment Types',
  'administrador/termos-de-aceite': 'Acceptance Terms',
  'administrador/tipo-de-logradouro': 'Street Type',
  'administrador/tipo-de-mensagem': 'Message Type',
  'administrador/trabalho': 'Job',
  'aprovacoes/acompanhamento-ciclos-de-aprovacao': 'Approval Cycles Tracking',
  'aprovacoes/entidade-de-aprovacao': 'Approval Entity',
  'aprovacoes/nova-fila-de-aprovacao-clientes': 'Approval Queue - Customers',
  'aprovacoes/fila-de-aprovacoes-contratos': 'Approval Queue - Contracts',
  'aprovacoes/fila-de-aprovacoes-pedidos': 'Approval Queue - Orders',
  'aprovacoes/regra-de-aprovacao': 'Approval Rule',
  'aprovacoes/sub-status-ciclo-de-aprovacao': 'Sub-Status - Approval Cycle',
  'autenticador/departamento-de-usuario': 'User Department',
  'autenticador/grupo': 'Group',
  'autenticador/modulo': 'Module',
  'autenticador/perfil': 'Profile',
  'autenticador/tentativa-de-login': 'Login Attempt',
  'autenticador/url': 'URL',
  'autenticador/usuario': 'User',
  'clientes/agrupamento-de-cliente': 'Customer Grouping',
  'clientes/anexo-de-cliente': 'Customer Attachment',
  'clientes/atividade-economica': 'Economic Activity',
  'clientes/canal': 'Channel',
  'clientes/categoria-cfop': 'CFOP Category',
  'clientes/classificacao-comercial': 'Commercial Classification',
  'clientes/cliente': 'Customer',
  'clientes/fila-de-aprovacoes-de-cadastros': 'Registration Approval Queue',
  'clientes/grupo-economico': 'Economic Group',
  'clientes/parametro-de-entidade-especial': 'Special Entity Parameter',
  'clientes/perfil-de-consumo': 'Consumption Profile',
  'clientes/ramo-de-atividade': 'Line of Business',
  'clientes/rede-de-cliente': 'Customer Network',
  'clientes/regime-especial': 'Special Tax Regime',
  'clientes/regras-de-pagamento': 'Payment Rules',
  'clientes/sin-partner': 'SIN Partner',
  'contratos/anexo-de-contrato': 'Contract Attachment',
  'contratos/contrato': 'Contract',
  'contratos/meta-de-consumo': 'Consumption Target',
  'contratos/periodo-de-curso': 'Course Period',
  'contratos/politica-de-contrato': 'Contract Policy',
  'contratos/turma-de-curso': 'Course Class',
  'faturamentos/analise-datamatrix': 'DataMatrix Analysis',
  'faturamentos/analise-de-consignado': 'Consignment Analysis',
  'faturamentos/buscar-remessa': 'Find Shipment',
  'faturamentos/monitor-sap-consignado': 'SAP Consignment Monitor',
  'faturamentos/relatorio-de-remessas': 'Shipments Report',
  'faturamentos/fechamento-de-consignado': 'Consignment Closing',
  'faturamentos/fila-de-remessas-aguardando-separacao': 'Shipments Awaiting Picking Queue',
  'faturamentos/fila-do-romaneio': 'Loading List Queue',
  'faturamentos/fila-de-geracao-de-etiquetas': 'Label Generation Queue',
  'faturamentos/trocas-devolucoes': 'Exchanges/Returns',
  'faturamentos/relatorio-de-consignado': 'Consignment Report',
  'faturamentos/relatorio-de-status-do-serial': 'Serial Status Report',
  'faturamentos/relatorio-operador-logistico': 'Logistics Operator Report',
  'faturamentos/transferencia-reversa': 'Reverse Transfer',
  'fiscal/feature-flag-do-modulo-fiscal': 'Tax Module Feature Flag',
  'fiscal/memoria-de-calculo-fiscal': 'Tax Calculation Memory',
  'fiscal/nota-fiscal-de-transporte': 'Transport Invoice',
  'fiscal/apuracao-cbs': 'CBS Assessment',
  'fiscal/sequencia-de-acesso': 'Access Sequence',
  'fiscal/tipo-de-imposto': 'Tax Type',
  'ignition/dashboard': 'Dashboard',
  'integrador/configuracao-de-integracao-sap': 'SAP Integration Configuration',
  'integrador/tipo-de-etapa': 'Stage Type',
  'integrador/fluxos-de-integracao': 'Integration Flows',
  'integrador/monitoramento-de-integracoes-sap': 'SAP Integrations Monitoring',
  'inventarios/contagem-inventario': 'Inventory Count',
  'inventarios/inventario': 'Inventory',
  'inventarios/inventarios-disponiveis': 'Available Inventories',
  'leads/indicacao-de-lead': 'Lead Referral',
  'leads/quadro-kanban-leads': 'Leads Kanban Board',
  'leads/pipeline-de-venda': 'Sales Pipeline',
  'ocorrencias/ocorrencias-pfcq': 'PFCQ Occurrences',
  'ocorrencias/pesquisas': 'Surveys',
  'ocorrencias/solicitacoes-handson': 'Hands On Requests',
  'ocorrencias/tipo-incidencia': 'Incidence Type',
  'pedidos/anexo-de-pedido': 'Order Attachment',
  'pedidos/caixas-do-pedido': 'Order Boxes',
  'pedidos/categoria-item': 'Item Category',
  'pedidos/nova-fila-de-aprovacao-pedidos': 'New Approval Queue - Orders',
  'pedidos/item-lista-de-preco': 'Price List Item',
  'pedidos/item-orcamento': 'Quote Item',
  'pedidos/lista-de-preco': 'Price List',
  'pedidos/log-analise-de-pedido': 'Order Review Log',
  'pedidos/log-de-faturamento-sap': 'SAP Invoicing Log',
  'pedidos/moeda': 'Currency',
  'pedidos/motivo-da-ordem': 'Order Reason',
  'pedidos/nota-fiscal': 'Invoice',
  'pedidos/relatorio-de-termos-do-pedido': 'Order Terms Report',
  'pedidos/notas-fiscais-xml': 'Invoice XML',
  'pedidos/operacao-inteligente': 'Smart Operation',
  'pedidos/orcamento': 'Quote',
  'pedidos/parametros-de-pedidos-por-produto-filial': 'Order Parameters by Product/Branch',
  'pedidos/configuracao-de-produtos-no-lounge': 'Product Configuration in the Lounge',
  'pedidos/pedido': 'Order',
  'pedidos/pedido-para-integracao': 'Order for Integration',
  'pedidos/previsao-de-entrega-de-pedido': 'Order Delivery Forecast',
  'pedidos/regra-de-frete': 'Freight Rule',
  'pedidos/taxa-de-moeda': 'Currency Rate',
  'pedidos/tipo-item': 'Item Type',
  'pedidos/transportadora': 'Carrier',
  'pedidos/unidade-negocio': 'Business Unit',
  'planejamento-de-vendas/planejamento-de-vendas': 'Sales Planning',
  'politicas/condicao-de-pagamento': 'Payment Term',
  'politicas/cota-de-venda': 'Sales Quota',
  'politicas/estrutura-comercial': 'Commercial Structure',
  'politicas/forma-de-pagamento': 'Payment Method',
  'politicas/parametro-de-campanha': 'Campaign Parameter',
  'politicas/politica-comercial': 'Commercial Policy',
  'politicas/premiacao-condicionada': 'Conditional Reward',
  'politicas/restricao-de-venda': 'Sales Restriction',
  'politicas/territorio': 'Territory',
  'produtos/caixa-de-embalagem': 'Packaging Box',
  'produtos/conjunto-de-fresa': 'Milling Set',
  'produtos/familia-de-produto': 'Product Family',
  'produtos/grupo-de-produto': 'Product Group',
  'produtos/gtin-do-produto': 'Product GTIN',
  'produtos/hierarquia-de-produto': 'Product Hierarchy',
  'produtos/imagem-de-produto': 'Product Image',
  'produtos/imposto-produto': 'Product Tax',
  'produtos/marca-de-produto': 'Product Brand',
  'produtos/produto': 'Product',
  'produtos/saldo-de-estoque': 'Stock Balance',
  'produtos/saldo-de-estoque-agrupado': 'Grouped Stock Balance',
  'produtos/tipo-de-produto': 'Product Type',
  'qualidade/analise-de-qualidade': 'Quality Analysis',
  'qualidade/refugo': 'Scrap',
  'regulatorios/agencia-reguladora': 'Regulatory Agency',
  'regulatorios/cartucho': 'Cartridge',
  'regulatorios/conexao-do-produto': 'Product Connection',
  'regulatorios/etiqueta-de-rastreabilidade': 'Traceability Label',
  'regulatorios/etiqueta-emblistadora': 'Blister Label',
  'regulatorios/etiqueta-encartuchadora': 'Cartoning Label',
  'regulatorios/etiqueta-retrabalho-arabia-saudita': 'Rework Label — Saudi Arabia',
  'regulatorios/etiqueta-retrabalho-bulgaria': 'Rework Label — Bulgaria',
  'regulatorios/etiqueta-retrabalho-india': 'Rework Label — India',
  'regulatorios/etiqueta-retrabalho-italia': 'Rework Label — Italy',
  'regulatorios/etiqueta-retrabalho-manual': 'Manual Rework Label',
  'regulatorios/etiqueta-retrabalho-mexico': 'Rework Label — Mexico',
  'regulatorios/grupo-do-produto': 'Product Group',
  'regulatorios/line-arabia-saudita': 'Line — Saudi Arabia',
  'regulatorios/linha-do-produto': 'Product Line',
  'regulatorios/lista-geral-de-produtos': 'General Product List',
  'regulatorios/marcacao-ce': 'CE Marking',
  'regulatorios/registros': 'Records',
  'regulatorios/status-regulatorios': 'Regulatory Status',
  'regulatorios/tipo-do-material-de-producao': 'Production Material Type',
  'roteirizador/agenda': 'Schedule',
  'roteirizador/ausencia': 'Absence',
  'roteirizador/formulario': 'Form',
  'roteirizador/formulario-agenda': 'Schedule Form',
  'roteirizador/campo-do-formulario': 'Form Field',
  'roteirizador/tipo-de-campo': 'Field Type',
  'roteirizador/jornada': 'Journey',
  'roteirizador/metricas': 'Metrics',
  'roteirizador/tipo-de-agenda': 'Schedule Type',
  'simulador/pedido': 'Order',
  'simulador/aprovacao-de-pedidos': 'Order Approval — Without Ignition',
  'simulador/aprovacao-de-pedidos-com-ignition': 'Order Approval — With Ignition',
  'simulador/aprovacao-de-cliente-sem-ignition': 'Customer Approval — Without Ignition',
  'simulador/aprovacao-de-cliente-com-ignition': 'Customer Approval — With Ignition',
  'simulador/fechamento-de-consignado': 'Consignment Closing',
  'simulador/contrato': 'Contract',
  'simulador/lead': 'Lead',
  'simulador/ocorrencia-pfcq': 'PFCQ Occurrence',
  'simulador/troca-devolucao-cancelamento': 'Exchange / Return (TDC)',
  'simulador/orcamento': 'Quote',
  'simulador/produto': 'Product',
  'simulador/cliente': 'Customer',
  'simulador/controle-de-funcionalidade': 'Feature Control',
  'simulador/cidade': 'City',
  'simulador/estado': 'State',
  'simulador/pais': 'Country',
  'simulador/incoterm': 'Incoterm',
};

// Nomes das subpáginas técnicas (submenu) em inglês, por "groupSlug/slug".
export const tecnicoSubEn: Record<string, string> = {
  'fluxos/romaneio': 'Loading List (Romaneio)',
  'fluxos/faturamento-e-movimento-serial': 'Order Invoicing and Serial Movement',
  'fluxos/troca-devolucao-cancelamento-tdc': 'Exchange, Return and Cancellation (TDC)',
  'fluxos/fechamento-de-consignado': 'Consignment Closing',
  'fluxos/transferencia-reversa': 'Reverse Transfer',
  'fluxos/integracao-sap-visao-geral': 'SAP (S/4HANA) Integration - Overview',
  'fluxos/integracao-sap-os-quatro-fluxos': 'SAP Integration - The four flows',
  'fluxos/pagamentos-geracao-de-link': 'Payments - Link Generation (PIX, Card and Card Terminal)',
  'fluxos/pagamento-misto': 'Mixed Payment',
  'fluxos/simular-pagamentos-homologacao': 'Simulate Payments in Homologation (QA)',
  'fluxos/ocorrencia-pfcq': 'PFCQ Occurrence - from receipt to closing',
  'fluxos/analise-de-qualidade-e-refugo': 'Quality Analysis and Scrap',
  'fluxos/leads-pipeline-e-conversao': 'Leads - from Lead to Pipeline (Kanban) and conversion',
  'fluxos/credito-e-antifraude-clearsale': 'Credit and Anti-fraud (ClearSale)',
  'fluxos/motor-de-credito': 'Credit Engine (Automatic Order Analysis)',
  'fluxos/verificar-decisao-motor-de-credito': 'Verifying the Credit Engine Decision (QA)',
  'fluxos/motor-de-credito-analise-automatica': 'Credit Engine - Automatic Order Analysis',
  'fluxos/goon-agenda-e-roteirizacao': 'GO.ON - Field Scheduling and Routing',
  'fluxos/contrato-cadastro-aprovacao-assinatura': 'Contract - from draft to signatures and lending',
  'fluxos/solicitacoes-handson-treinamento': 'HandsOn Requests (Training Logistics)',
  'fluxos/planejamento-de-vendas-e-cotas': 'Sales Planning and Quotas',
  'fluxos/criacao-de-cliente': 'Customer Registration x Approvals - With Ignition',
  'fluxos/configuracao-de-produtos-no-lounge': 'Product Configuration in the Lounge',
  'fluxos/cadastro-clientes-sem-ignition': 'Customer Registration x Approvals - Without Ignition',
  'fluxos/aprovacao-de-pedidos-sem-ignition': 'Order Approval - Without Ignition',
  'fluxos/execucao-qa-docker-manager': 'Branch Test Environment via Docker (QA Docker Manager)',
  'fluxos/processo-do-pedido': 'Order Process - Overview',
  'fluxos/processo-do-pedido-tipo-de-pessoa': 'Order Process - By Person Type',
  'fluxos/processo-do-pedido-itens': 'Order Process - Items and Item Types',
  'fluxos/processo-do-pedido-pagamento': 'Order Process - Payment',
  'fluxos/processo-do-pedido-politicas': 'Order Process - Purchase Policies',
  'fluxos/processo-do-pedido-permissoes-parametros': 'Order Process - Permissions and Parameters',
  'banco-de-dados/de-para': 'Value Mapping (De/Para)',
  'azure/abertura-de-bug': 'Opening a BUG',
  'azure/abertura-de-melhoria-pbi': 'Opening an Improvement / Development (PBI)',
  'regras-de-validacao/cliente': 'Validation Rules - Customer',
  'regras-de-validacao/pedido': 'Validation Rules - Order',
  'regras-de-validacao/lead': 'Validation Rules - Lead',
  'regras-de-validacao/contrato': 'Validation Rules - Contract',
  'regras-de-validacao/fechamento-de-consignado': 'Validation Rules - Consignment Closing',
  'regras-de-validacao/produto': 'Validation Rules - Product',
  'regras-de-validacao/orcamento': 'Validation Rules - Quote',
  'regras-de-validacao/trocas-devolucoes-tdc': 'Validation Rules - Exchanges/Returns (TDC)',
  'regras-de-validacao/politica-comercial': 'Validation Rules - Commercial Policy',
  'regras-de-validacao/condicao-de-pagamento': 'Validation Rules - Payment Term',
  'regras-de-validacao/ocorrencia': 'Validation Rules - Occurrence',
  'regras-de-validacao/empresa': 'Validation Rules - Company',
  'regras-de-validacao/lounge': 'Validation Rules - Lounge (Center)',
  'regras-de-validacao/mensagem-personalizada': 'Validation Rules - Custom Message',
  'regras-de-validacao/usuario': 'Validation Rules - User',
  'regras-de-validacao/regra-de-aprovacao': 'Validation Rules - Approval Rule',
  'regras-de-validacao/entidade-de-aprovacao': 'Validation Rules - Approval Entity',
  'regras-de-validacao/refugo': 'Validation Rules - Scrap',
  'regras-de-validacao/registros': 'Validation Rules - Records (Regulatory)',
  'regras-de-validacao/cadastros-base': 'Validation Rules - Base Records',
};

// --- Ordenação alfabética (locale-aware) da navegação ---
// Fonte única de ordenação usada pelo menu lateral, home, RoutineList e paginador,
// para manter módulos, rotinas (telas), grupos técnicos e subpáginas SEMPRE em
// ordem alfabética conforme o idioma exibido (PT por padrão, EN quando isEn=true).
const ptCollator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
const enCollator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
const collatorFor = (isEn: boolean) => (isEn ? enCollator : ptCollator);

export function sortedModules(isEn = false): ModuleDef[] {
  return [...modules].sort((a, b) =>
    collatorFor(isEn).compare(
      isEn ? moduleEn[a.id]?.label ?? a.label : a.label,
      isEn ? moduleEn[b.id]?.label ?? b.label : b.label,
    ),
  );
}

export function sortedRoutines(mod: ModuleDef, isEn = false): RoutineLink[] {
  return [...mod.routines].sort((a, b) =>
    collatorFor(isEn).compare(
      isEn ? routineTitleEn[`${mod.id}/${a.slug}`] ?? a.title : a.title,
      isEn ? routineTitleEn[`${mod.id}/${b.slug}`] ?? b.title : b.title,
    ),
  );
}

export function sortedTecnicoPages(isEn = false): TecnicoGroup[] {
  return [...tecnicoPages].sort((a, b) =>
    collatorFor(isEn).compare(
      isEn ? tecnicoGroupEn[a.slug]?.title ?? a.title : a.title,
      isEn ? tecnicoGroupEn[b.slug]?.title ?? b.title : b.title,
    ),
  );
}

// Rótulos EN dos subgrupos de Fluxos (ex.: "Clientes" -> "Customers").
export const tecnicoSubgroupEn: Record<string, string> = {
  Clientes: 'Customers',
  Pedido: 'Orders',
  Produtos: 'Products',
  Romaneio: 'Loading List',
  Docker: 'Docker',
  Faturamento: 'Invoicing',
  'Integração SAP': 'SAP Integration',
  Pagamentos: 'Payments',
  'Ocorrências': 'Occurrences',
  Qualidade: 'Quality',
  Leads: 'Leads',
  'Crédito': 'Credit',
  Roteirizador: 'Router',
  Contratos: 'Contracts',
  'Planejamento de Vendas': 'Sales Planning',
};

function subgroupLabelOf(sub: RoutineLink, isEn: boolean): string {
  if (!sub.subgroup) return '';
  return isEn ? tecnicoSubgroupEn[sub.subgroup] ?? sub.subgroup : sub.subgroup;
}

// Ordena as subpáginas de um grupo técnico por: subgrupo (alfabético) -> order -> título.
// Mantém a mesma ordem usada no menu e no paginador.
export function sortedTecnicoSubPages(group: TecnicoGroup, isEn = false): RoutineLink[] {
  const collator = collatorFor(isEn);
  const titleOf = (p: RoutineLink) =>
    isEn ? tecnicoSubEn[`${group.slug}/${p.slug}`] ?? p.title : p.title;
  return [...(group.pages ?? [])].sort((a, b) => {
    const g = collator.compare(subgroupLabelOf(a, isEn), subgroupLabelOf(b, isEn));
    if (g !== 0) return g;
    const oa = a.order ?? 999;
    const ob = b.order ?? 999;
    if (oa !== ob) return oa - ob;
    return collator.compare(titleOf(a), titleOf(b));
  });
}

// Agrupa as subpáginas de um grupo técnico por subgrupo, na ordem de sortedTecnicoSubPages.
// Retorna [{ label, pages }]. label = '' quando a página não tem subgrupo (render plano).
export function groupedTecnicoSubPages(
  group: TecnicoGroup,
  isEn = false,
): { label: string; pages: RoutineLink[] }[] {
  const ordered = sortedTecnicoSubPages(group, isEn);
  const out: { label: string; pages: RoutineLink[] }[] = [];
  for (const page of ordered) {
    const label = subgroupLabelOf(page, isEn);
    const last = out[out.length - 1];
    if (last && last.label === label) last.pages.push(page);
    else out.push({ label, pages: [page] });
  }
  return out;
}
