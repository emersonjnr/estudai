-- 0025 — Banco do Brasil pelo edital oficial 2022/001 (Cesgranrio): Agente de Tecnologia (novo) e Agente Comercial (assuntos conferidos).
-- Números da prova conferidos à mão (itens 7.1, 7.2, 7.3, 8.1). Assuntos do Anexo III, cada um ancorado num trecho do edital.
-- Tira do catálogo os assuntos PROVISÓRIOS do Agente Comercial (as cópias dos alunos não mudam).
delete from public.exam_topics where exam_id = (select id from public.exams where slug = 'bb-2022-escriturario-agente-comercial');
-- ===== Banco do Brasil – Seleção Externa 2022/001 (Cesgranrio) – Escriturário =====
-- Fonte: https://www.bb.com.br/docs/portal/dipes/Edital-de-Abertura-de-Selecao-Externa-2022-01.pdf
insert into public.topics (slug, title, kind) values
  ('bb22-lp-compreensao-de-textos', 'Compreensão de textos', 'conteudo'),
  ('bb22-lp-ortografia-oficial', 'Ortografia oficial', 'conteudo'),
  ('bb22-lp-classes-e-emprego-de-palavras', 'Classes e emprego de palavras', 'conteudo'),
  ('bb22-lp-emprego-do-acento-indicativo-de-crase', 'Emprego do acento indicativo de crase', 'conteudo'),
  ('bb22-lp-sintaxe-da-oracao-e-do-periodo', 'Sintaxe da oração e do período', 'conteudo'),
  ('bb22-lp-emprego-dos-sinais-de-pontuacao', 'Emprego dos sinais de pontuação', 'conteudo'),
  ('bb22-lp-concordancia-verbal-e-nominal', 'Concordância verbal e nominal', 'conteudo'),
  ('bb22-lp-regencia-verbal-e-nominal', 'Regência verbal e nominal', 'conteudo'),
  ('bb22-lp-colocacao-dos-pronomes-obliquos-atonos', 'Colocação dos pronomes oblíquos átonos', 'conteudo'),
  ('bb22-ing-vocabulario-fundamental-e-gramatica-basica-para-compreensao', 'Vocabulário fundamental e gramática básica para compreensão de textos', 'conteudo'),
  ('bb22-mat-numeros-inteiros-racionais-e-reais-e-problemas-de-contagem', 'Números inteiros, racionais e reais e problemas de contagem', 'conteudo'),
  ('bb22-mat-sistema-legal-de-medidas', 'Sistema legal de medidas', 'conteudo'),
  ('bb22-mat-razoes-proporcoes-divisao-proporcional-regra-de-tres-e-porce', 'Razões, proporções, divisão proporcional, regra de três e porcentagens', 'conteudo'),
  ('bb22-mat-logica-proposicional', 'Lógica proposicional', 'conteudo'),
  ('bb22-mat-nocoes-de-conjuntos', 'Noções de conjuntos', 'conteudo'),
  ('bb22-mat-relacoes-e-funcoes-polinomiais-exponenciais-e-logaritmicas', 'Relações e funções polinomiais, exponenciais e logarítmicas', 'conteudo'),
  ('bb22-mat-matrizes-determinantes-e-sistemas-lineares', 'Matrizes, determinantes e sistemas lineares', 'conteudo'),
  ('bb22-mat-sequencias-progressoes-aritmeticas-e-progressoes-geometricas', 'Sequências, progressões aritméticas e progressões geométricas', 'conteudo'),
  ('bb22-atual-bancos-na-era-digital-internet-banking-e-mobile-banking', 'Bancos na Era Digital, internet banking e mobile banking', 'conteudo'),
  ('bb22-atual-open-banking-novos-modelos-de-negocios-e-fintechs', 'Open banking, novos modelos de negócios e fintechs', 'conteudo'),
  ('bb22-atual-sistema-de-bancos-sombra-shadow-banking', 'Sistema de bancos-sombra (Shadow banking)', 'conteudo'),
  ('bb22-atual-funcoes-da-moeda', 'Funções da moeda', 'conteudo'),
  ('bb22-atual-dinheiro-digital-blockchain-bitcoin-e-criptomoedas', 'Dinheiro digital, blockchain, bitcoin e criptomoedas', 'conteudo'),
  ('bb22-atual-marketplace', 'Marketplace', 'conteudo'),
  ('bb22-atual-correspondentes-bancarios', 'Correspondentes bancários', 'conteudo'),
  ('bb22-atual-arranjos-de-pagamentos-e-sistema-de-pagamentos-instantaneos', 'Arranjos de pagamentos e sistema de pagamentos instantâneos (PIX)', 'conteudo'),
  ('bb22-atual-segmentacao-e-interacoes-digitais', 'Segmentação e interações digitais', 'conteudo'),
  ('bb22-atual-transformacao-digital-no-sistema-financeiro', 'Transformação digital no Sistema Financeiro', 'conteudo'),
  ('bb22-prob-representacao-tabular-e-grafica', 'Representação tabular e gráfica', 'conteudo'),
  ('bb22-prob-medidas-de-tendencia-central-e-de-posicao', 'Medidas de tendência central e de posição', 'conteudo'),
  ('bb22-prob-variaveis-aleatorias-e-distribuicao-de-probabilidade', 'Variáveis aleatórias e distribuição de probabilidade', 'conteudo'),
  ('bb22-prob-teorema-de-bayes', 'Teorema de Bayes', 'conteudo'),
  ('bb22-prob-probabilidade-condicional', 'Probabilidade condicional', 'conteudo'),
  ('bb22-prob-populacao-e-amostra', 'População e amostra', 'conteudo'),
  ('bb22-prob-variancia-covariancia-e-correlacao-linear-simples', 'Variância, covariância e correlação linear simples', 'conteudo'),
  ('bb22-prob-distribuicoes-binomial-e-normal', 'Distribuições binomial e normal', 'conteudo'),
  ('bb22-prob-amostragem-e-inferencia-estatistica', 'Amostragem e inferência estatística', 'conteudo'),
  ('bb22-prob-medidas-de-dispersao-amplitude-variancia-desvio-padrao-coefi', 'Medidas de dispersão (amplitude, variância, desvio padrão, coeficiente de variação)', 'conteudo'),
  ('bb22-banc-sistema-financeiro-nacional-estrutura-orgaos-e-instituicoes', 'Sistema Financeiro Nacional: estrutura, órgãos e instituições', 'conteudo'),
  ('bb22-banc-orcamento-publico-titulos-do-tesouro-nacional-e-divida-publi', 'Orçamento público, títulos do Tesouro Nacional e dívida pública', 'conteudo'),
  ('bb22-banc-produtos-bancarios-e-servicos-financeiros', 'Produtos bancários e serviços financeiros', 'conteudo'),
  ('bb22-banc-mercado-bancario-tesouraria-varejo-e-recuperacao-de-credito', 'Mercado bancário: tesouraria, varejo e recuperação de crédito', 'conteudo'),
  ('bb22-banc-garantias-do-sistema-financeiro-nacional', 'Garantias do Sistema Financeiro Nacional', 'conteudo'),
  ('bb22-banc-lavagem-de-dinheiro-conceito-e-etapas', 'Lavagem de dinheiro: conceito e etapas', 'conteudo'),
  ('bb22-banc-lei-n-9-613-1998-lavagem-de-dinheiro', 'Lei nº 9.613/1998 – lavagem de dinheiro', 'lei'),
  ('bb22-banc-circular-n-3-978-2020', 'Circular nº 3.978/2020', 'lei'),
  ('bb22-banc-carta-circular-n-4-001-2020', 'Carta Circular nº 4.001/2020', 'lei'),
  ('bb22-banc-lei-complementar-n-105-2001-sigilo-bancario', 'Lei Complementar nº 105/2001 – sigilo bancário', 'lei'),
  ('bb22-banc-lei-n-13-709-2018-lei-geral-de-protecao-de-dados', 'Lei nº 13.709/2018 – Lei Geral de Proteção de Dados', 'lei'),
  ('bb22-banc-lei-n-12-846-2013-legislacao-anticorrupcao', 'Lei nº 12.846/2013 – legislação anticorrupção', 'lei'),
  ('bb22-banc-decreto-n-11-129-2022', 'Decreto nº 11.129/2022', 'lei'),
  ('bb22-banc-resolucao-cmn-n-4-893-2021-seguranca-cibernetica', 'Resolução CMN nº 4.893/2021 – segurança cibernética', 'lei'),
  ('bb22-banc-politica-de-responsabilidade-socioambiental-do-banco-do-bras', 'Política de Responsabilidade Socioambiental do Banco do Brasil', 'documento'),
  ('bb22-banc-mercados-financeiro-monetario-de-credito-de-capitais-e-inter', 'Mercados financeiro, monetário, de crédito, de capitais e interbancário', 'conteudo'),
  ('bb22-banc-moeda-politica-monetaria-selic-e-curva-de-juros', 'Moeda, política monetária, SELIC e curva de juros', 'conteudo'),
  ('bb22-banc-mercado-de-cambio-regimes-e-taxas-cambiais', 'Mercado de câmbio, regimes e taxas cambiais', 'conteudo'),
  ('bb22-banc-taxas-de-cambio-comercio-exterior-e-fluxo-de-capitais', 'Taxas de câmbio, comércio exterior e fluxo de capitais', 'conteudo'),
  ('bb22-banc-autorregulacao-bancaria-etica-e-codigo-de-etica-do-banco-do', 'Autorregulação bancária, ética e Código de Ética do Banco do Brasil', 'documento'),
  ('bb22-ti-aprendizagem-de-maquina-e-processamento-de-linguagem-natural', 'Aprendizagem de máquina e processamento de linguagem natural', 'conteudo'),
  ('bb22-ti-conceitos-de-banco-de-dados-e-sgbd', 'Conceitos de banco de dados e SGBD', 'conteudo'),
  ('bb22-ti-modelagem-conceitual-de-dados-e-entidade-relacionamento', 'Modelagem conceitual de dados e entidade-relacionamento', 'conteudo'),
  ('bb22-ti-modelo-relacional-normalizacao-e-postgresql', 'Modelo relacional, normalização e PostgreSQL', 'conteudo'),
  ('bb22-ti-nosql-bancos-orientados-a-diferentes-modelos-mongodb-e-sql20', 'NoSQL, bancos orientados a diferentes modelos, MongoDB e SQL2008', 'conteudo'),
  ('bb22-ti-data-warehouse-e-dados-multidimensionais', 'Data Warehouse e dados multidimensionais', 'conteudo'),
  ('bb22-ti-big-data-e-preparacao-e-apresentacao-de-dados', 'Big data e preparação e apresentação de dados', 'conteudo'),
  ('bb22-ti-linguagens-e-frameworks-para-desenvolvimento-mobile', 'Linguagens e frameworks para desenvolvimento mobile', 'conteudo'),
  ('bb22-ti-sistemas-android-e-ios', 'Sistemas Android e iOS', 'conteudo'),
  ('bb22-ti-estruturas-de-dados-busca-ordenacao-e-algoritmos', 'Estruturas de dados, busca, ordenação e algoritmos', 'conteudo'),
  ('bb22-ti-ansible', 'Ansible', 'conteudo'),
  ('bb22-ti-java-se-11-java-ee-8-e-typescript-4-0', 'Java SE 11, Java EE 8 e TypeScript 4.0', 'conteudo'),
  ('bb22-ti-python-para-ia-aprendizado-de-maquina-e-analytics', 'Python para IA, aprendizado de máquina e Analytics', 'conteudo'),
  ('bb22-matfin-valor-do-dinheiro-no-tempo', 'Valor do dinheiro no tempo', 'conteudo'),
  ('bb22-matfin-capital-juros-e-taxas-de-juros', 'Capital, juros e taxas de juros', 'conteudo'),
  ('bb22-matfin-capitalizacao-e-regimes-de-capitalizacao', 'Capitalização e regimes de capitalização', 'conteudo'),
  ('bb22-matfin-fluxos-de-caixa-e-equivalencia-financeira', 'Fluxos de caixa e equivalência financeira', 'conteudo'),
  ('bb22-matfin-juros-simples', 'Juros simples', 'conteudo'),
  ('bb22-matfin-juros-compostos', 'Juros compostos', 'conteudo'),
  ('bb22-matfin-sistemas-de-amortizacao-price-e-sac', 'Sistemas de amortização: Price e SAC', 'conteudo'),
  ('bb22-info-windows-10-e-ambiente-linux-suse-sles-15-sp2', 'Windows 10 e ambiente Linux SUSE SLES 15 SP2', 'conteudo'),
  ('bb22-info-microsoft-office-o365-word-excel-e-powerpoint', 'Microsoft Office O365: Word, Excel e PowerPoint', 'conteudo'),
  ('bb22-info-seguranca-da-informacao-fundamentos-e-mecanismos', 'Segurança da informação: fundamentos e mecanismos', 'conteudo'),
  ('bb22-info-protecao-de-estacoes-de-trabalho', 'Proteção de estações de trabalho', 'conteudo'),
  ('bb22-info-organizacao-e-gerenciamento-de-informacoes-arquivos-pastas-e', 'Organização e gerenciamento de informações, arquivos, pastas e programas', 'conteudo'),
  ('bb22-info-redes-de-computadores-internet-e-intranet', 'Redes de computadores, Internet e intranet', 'conteudo'),
  ('bb22-info-navegadores-web-e-pesquisa-na-web', 'Navegadores Web e pesquisa na Web', 'conteudo'),
  ('bb22-info-correio-eletronico-grupos-de-discussao-foruns-e-wikis', 'Correio eletrônico, grupos de discussão, fóruns e wikis', 'conteudo'),
  ('bb22-info-redes-sociais', 'Redes sociais', 'conteudo'),
  ('bb22-info-sistemas-de-suporte-a-decisao-e-inteligencia-de-negocio', 'Sistemas de suporte à decisão e inteligência de negócio', 'conteudo'),
  ('bb22-info-fundamentos-de-analise-de-dados', 'Fundamentos de análise de dados', 'conteudo'),
  ('bb22-info-educacao-a-distancia', 'Educação a distância', 'conteudo'),
  ('bb22-info-tecnologias-e-ferramentas-multimidia-para-audio-e-video', 'Tecnologias e ferramentas multimídia para áudio e vídeo', 'conteudo'),
  ('bb22-info-ferramentas-de-produtividade-e-trabalho-a-distancia', 'Ferramentas de produtividade e trabalho a distância', 'conteudo'),
  ('bb22-vendas-estrategia-empresarial-e-segmentacao-de-mercado', 'Estratégia empresarial e segmentação de mercado', 'conteudo'),
  ('bb22-vendas-valor-percebido-pelo-cliente-e-experiencia-do-cliente', 'Valor percebido pelo cliente e experiência do cliente', 'conteudo'),
  ('bb22-vendas-aprendizagem-e-sustentabilidade-organizacional', 'Aprendizagem e sustentabilidade organizacional', 'conteudo'),
  ('bb22-vendas-caracteristicas-e-qualidade-dos-servicos', 'Características e qualidade dos serviços', 'conteudo'),
  ('bb22-vendas-marketing-digital-e-tecnicas-de-atracao-de-clientes', 'Marketing digital e técnicas de atração de clientes', 'conteudo'),
  ('bb22-vendas-padroes-de-atendimento-e-canais-remotos-de-vendas', 'Padrões de atendimento e canais remotos de vendas', 'conteudo'),
  ('bb22-vendas-comportamento-do-consumidor-vendas-e-negociacao', 'Comportamento do consumidor, vendas e negociação', 'conteudo'),
  ('bb22-vendas-politica-de-relacionamento-com-o-cliente-resolucao-n-4-949-2', 'Política de Relacionamento com o Cliente – Resolução nº 4.949/2021', 'lei'),
  ('bb22-vendas-ouvidoria-nas-instituicoes-financeiras-resolucao-cmn-n-4-860', 'Ouvidoria nas instituições financeiras – Resolução CMN nº 4.860/2020', 'lei'),
  ('bb22-vendas-lei-brasileira-de-inclusao-lei-n-13-146-2015', 'Lei Brasileira de Inclusão – Lei nº 13.146/2015', 'lei'),
  ('bb22-vendas-codigo-de-defesa-do-consumidor-lei-n-8-078-1990', 'Código de Defesa do Consumidor – Lei nº 8.078/1990', 'lei'),
  ('bb22-vendas-tecnicas-de-vendas-e-etica-profissional-em-vendas', 'Técnicas de vendas e ética profissional em vendas', 'conteudo')
on conflict (slug) do nothing;

update public.exams set title = 'Banco do Brasil – Escriturário (Agente Comercial)', vacancies = 4000, salary_cents = 362223, note = 'Estrutura e conteúdo conferidos no edital 2022/001 (Cesgranrio), o último publicado: 70 questões de 5 alternativas, 100 pontos, 5 horas com a redação. Para passar: 50% do total, 50% dos Conhecimentos Básicos e 50% dos Específicos, sem zerar nenhuma disciplina; redação dissertativo-argumentativa (mínimo 70 de 100). Novo concurso previsto, sem edital publicado: quando sair, conferimos de novo.', options_count = 5, duration_minutes = 300, min_score_pct = 50, essay = '{"tipo":"dissertativo-argumentativo","pontos":100,"minimo":70,"criterios":["adequação ao tema proposto","adequação ao tipo de texto solicitado","emprego apropriado de mecanismos de coesão (referenciação, sequenciação e demarcação das partes do texto)","capacidade de selecionar, organizar e relacionar de forma coerente argumentos pertinentes ao tema","pleno domínio da modalidade escrita da norma-padrão"],"nota_zero":"fugir ao tipo dissertativo-argumentativo ou ao tema; texto não articulado (desenhos, palavras soltas, versos); identificação do candidato; escrita a lápis","observacao":"só é corrigida a redação de quem fica até o triplo de vagas + cadastro reserva na 1ª etapa"}'::jsonb, structure_status = 'confirmada', template_exam_id = null, published = true where slug = 'bb-2022-escriturario-agente-comercial';
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1.5, 1 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-lp-compreensao-de-textos', 'alta'),
  ('bb22-lp-ortografia-oficial', 'media'),
  ('bb22-lp-classes-e-emprego-de-palavras', 'media'),
  ('bb22-lp-emprego-do-acento-indicativo-de-crase', 'media'),
  ('bb22-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('bb22-lp-emprego-dos-sinais-de-pontuacao', 'media'),
  ('bb22-lp-concordancia-verbal-e-nominal', 'alta'),
  ('bb22-lp-regencia-verbal-e-nominal', 'media'),
  ('bb22-lp-colocacao-dos-pronomes-obliquos-atonos', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Inglesa', 5, 1, 2 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Inglesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-ing-vocabulario-fundamental-e-gramatica-basica-para-compreensao', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Inglesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Matemática', 5, 1.5, 3 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Matemática');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-mat-numeros-inteiros-racionais-e-reais-e-problemas-de-contagem', 'alta'),
  ('bb22-mat-sistema-legal-de-medidas', 'media'),
  ('bb22-mat-razoes-proporcoes-divisao-proporcional-regra-de-tres-e-porce', 'alta'),
  ('bb22-mat-logica-proposicional', 'media'),
  ('bb22-mat-nocoes-de-conjuntos', 'media'),
  ('bb22-mat-relacoes-e-funcoes-polinomiais-exponenciais-e-logaritmicas', 'alta'),
  ('bb22-mat-matrizes-determinantes-e-sistemas-lineares', 'media'),
  ('bb22-mat-sequencias-progressoes-aritmeticas-e-progressoes-geometricas', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Matemática'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Atualidades do Mercado Financeiro', 5, 1, 4 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Atualidades do Mercado Financeiro');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-atual-bancos-na-era-digital-internet-banking-e-mobile-banking', 'alta'),
  ('bb22-atual-open-banking-novos-modelos-de-negocios-e-fintechs', 'alta'),
  ('bb22-atual-sistema-de-bancos-sombra-shadow-banking', 'baixa'),
  ('bb22-atual-funcoes-da-moeda', 'media'),
  ('bb22-atual-dinheiro-digital-blockchain-bitcoin-e-criptomoedas', 'alta'),
  ('bb22-atual-marketplace', 'media'),
  ('bb22-atual-correspondentes-bancarios', 'media'),
  ('bb22-atual-arranjos-de-pagamentos-e-sistema-de-pagamentos-instantaneos', 'alta'),
  ('bb22-atual-segmentacao-e-interacoes-digitais', 'media'),
  ('bb22-atual-transformacao-digital-no-sistema-financeiro', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Atualidades do Mercado Financeiro'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Matemática Financeira', 5, 1.5, 5 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Matemática Financeira');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-matfin-valor-do-dinheiro-no-tempo', 'media'),
  ('bb22-matfin-capital-juros-e-taxas-de-juros', 'media'),
  ('bb22-matfin-capitalizacao-e-regimes-de-capitalizacao', 'media'),
  ('bb22-matfin-fluxos-de-caixa-e-equivalencia-financeira', 'media'),
  ('bb22-matfin-juros-simples', 'alta'),
  ('bb22-matfin-juros-compostos', 'alta'),
  ('bb22-matfin-sistemas-de-amortizacao-price-e-sac', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Matemática Financeira'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Bancários', 10, 1.5, 6 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Bancários');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-banc-sistema-financeiro-nacional-estrutura-orgaos-e-instituicoes', 'alta'),
  ('bb22-banc-orcamento-publico-titulos-do-tesouro-nacional-e-divida-publi', 'media'),
  ('bb22-banc-produtos-bancarios-e-servicos-financeiros', 'alta'),
  ('bb22-banc-mercado-bancario-tesouraria-varejo-e-recuperacao-de-credito', 'media'),
  ('bb22-banc-garantias-do-sistema-financeiro-nacional', 'media'),
  ('bb22-banc-lavagem-de-dinheiro-conceito-e-etapas', 'media'),
  ('bb22-banc-lei-n-9-613-1998-lavagem-de-dinheiro', 'media'),
  ('bb22-banc-circular-n-3-978-2020', 'media'),
  ('bb22-banc-carta-circular-n-4-001-2020', 'media'),
  ('bb22-banc-lei-complementar-n-105-2001-sigilo-bancario', 'media'),
  ('bb22-banc-lei-n-13-709-2018-lei-geral-de-protecao-de-dados', 'media'),
  ('bb22-banc-lei-n-12-846-2013-legislacao-anticorrupcao', 'media'),
  ('bb22-banc-decreto-n-11-129-2022', 'baixa'),
  ('bb22-banc-resolucao-cmn-n-4-893-2021-seguranca-cibernetica', 'media'),
  ('bb22-banc-politica-de-responsabilidade-socioambiental-do-banco-do-bras', 'baixa'),
  ('bb22-banc-mercados-financeiro-monetario-de-credito-de-capitais-e-inter', 'alta'),
  ('bb22-banc-moeda-politica-monetaria-selic-e-curva-de-juros', 'alta'),
  ('bb22-banc-mercado-de-cambio-regimes-e-taxas-cambiais', 'alta'),
  ('bb22-banc-taxas-de-cambio-comercio-exterior-e-fluxo-de-capitais', 'media'),
  ('bb22-banc-autorregulacao-bancaria-etica-e-codigo-de-etica-do-banco-do', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Bancários'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos de Informática', 15, 1.5, 7 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos de Informática');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-info-windows-10-e-ambiente-linux-suse-sles-15-sp2', 'alta'),
  ('bb22-info-microsoft-office-o365-word-excel-e-powerpoint', 'alta'),
  ('bb22-info-seguranca-da-informacao-fundamentos-e-mecanismos', 'alta'),
  ('bb22-info-protecao-de-estacoes-de-trabalho', 'media'),
  ('bb22-info-organizacao-e-gerenciamento-de-informacoes-arquivos-pastas-e', 'media'),
  ('bb22-info-redes-de-computadores-internet-e-intranet', 'alta'),
  ('bb22-info-navegadores-web-e-pesquisa-na-web', 'media'),
  ('bb22-info-correio-eletronico-grupos-de-discussao-foruns-e-wikis', 'media'),
  ('bb22-info-redes-sociais', 'media'),
  ('bb22-info-sistemas-de-suporte-a-decisao-e-inteligencia-de-negocio', 'baixa'),
  ('bb22-info-fundamentos-de-analise-de-dados', 'media'),
  ('bb22-info-educacao-a-distancia', 'baixa'),
  ('bb22-info-tecnologias-e-ferramentas-multimidia-para-audio-e-video', 'baixa'),
  ('bb22-info-ferramentas-de-produtividade-e-trabalho-a-distancia', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos de Informática'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Vendas e Negociação', 15, 1.5, 8 from public.exams e where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Vendas e Negociação');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-vendas-estrategia-empresarial-e-segmentacao-de-mercado', 'alta'),
  ('bb22-vendas-valor-percebido-pelo-cliente-e-experiencia-do-cliente', 'alta'),
  ('bb22-vendas-aprendizagem-e-sustentabilidade-organizacional', 'baixa'),
  ('bb22-vendas-caracteristicas-e-qualidade-dos-servicos', 'media'),
  ('bb22-vendas-marketing-digital-e-tecnicas-de-atracao-de-clientes', 'media'),
  ('bb22-vendas-padroes-de-atendimento-e-canais-remotos-de-vendas', 'media'),
  ('bb22-vendas-comportamento-do-consumidor-vendas-e-negociacao', 'alta'),
  ('bb22-vendas-politica-de-relacionamento-com-o-cliente-resolucao-n-4-949-2', 'alta'),
  ('bb22-vendas-ouvidoria-nas-instituicoes-financeiras-resolucao-cmn-n-4-860', 'media'),
  ('bb22-vendas-lei-brasileira-de-inclusao-lei-n-13-146-2015', 'baixa'),
  ('bb22-vendas-codigo-de-defesa-do-consumidor-lei-n-8-078-1990', 'alta'),
  ('bb22-vendas-tecnicas-de-vendas-e-etica-profissional-em-vendas', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Vendas e Negociação'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

-- ===== Banco do Brasil – Seleção Externa 2022/001 (Cesgranrio) – Escriturário =====
-- Fonte: https://www.bb.com.br/docs/portal/dipes/Edital-de-Abertura-de-Selecao-Externa-2022-01.pdf
insert into public.topics (slug, title, kind) values
  ('bb22-lp-compreensao-de-textos', 'Compreensão de textos', 'conteudo'),
  ('bb22-lp-ortografia-oficial', 'Ortografia oficial', 'conteudo'),
  ('bb22-lp-classes-e-emprego-de-palavras', 'Classes e emprego de palavras', 'conteudo'),
  ('bb22-lp-emprego-do-acento-indicativo-de-crase', 'Emprego do acento indicativo de crase', 'conteudo'),
  ('bb22-lp-sintaxe-da-oracao-e-do-periodo', 'Sintaxe da oração e do período', 'conteudo'),
  ('bb22-lp-emprego-dos-sinais-de-pontuacao', 'Emprego dos sinais de pontuação', 'conteudo'),
  ('bb22-lp-concordancia-verbal-e-nominal', 'Concordância verbal e nominal', 'conteudo'),
  ('bb22-lp-regencia-verbal-e-nominal', 'Regência verbal e nominal', 'conteudo'),
  ('bb22-lp-colocacao-dos-pronomes-obliquos-atonos', 'Colocação dos pronomes oblíquos átonos', 'conteudo'),
  ('bb22-ing-vocabulario-fundamental-e-gramatica-basica-para-compreensao', 'Vocabulário fundamental e gramática básica para compreensão de textos', 'conteudo'),
  ('bb22-mat-numeros-inteiros-racionais-e-reais-e-problemas-de-contagem', 'Números inteiros, racionais e reais e problemas de contagem', 'conteudo'),
  ('bb22-mat-sistema-legal-de-medidas', 'Sistema legal de medidas', 'conteudo'),
  ('bb22-mat-razoes-proporcoes-divisao-proporcional-regra-de-tres-e-porce', 'Razões, proporções, divisão proporcional, regra de três e porcentagens', 'conteudo'),
  ('bb22-mat-logica-proposicional', 'Lógica proposicional', 'conteudo'),
  ('bb22-mat-nocoes-de-conjuntos', 'Noções de conjuntos', 'conteudo'),
  ('bb22-mat-relacoes-e-funcoes-polinomiais-exponenciais-e-logaritmicas', 'Relações e funções polinomiais, exponenciais e logarítmicas', 'conteudo'),
  ('bb22-mat-matrizes-determinantes-e-sistemas-lineares', 'Matrizes, determinantes e sistemas lineares', 'conteudo'),
  ('bb22-mat-sequencias-progressoes-aritmeticas-e-progressoes-geometricas', 'Sequências, progressões aritméticas e progressões geométricas', 'conteudo'),
  ('bb22-atual-bancos-na-era-digital-internet-banking-e-mobile-banking', 'Bancos na Era Digital, internet banking e mobile banking', 'conteudo'),
  ('bb22-atual-open-banking-novos-modelos-de-negocios-e-fintechs', 'Open banking, novos modelos de negócios e fintechs', 'conteudo'),
  ('bb22-atual-sistema-de-bancos-sombra-shadow-banking', 'Sistema de bancos-sombra (Shadow banking)', 'conteudo'),
  ('bb22-atual-funcoes-da-moeda', 'Funções da moeda', 'conteudo'),
  ('bb22-atual-dinheiro-digital-blockchain-bitcoin-e-criptomoedas', 'Dinheiro digital, blockchain, bitcoin e criptomoedas', 'conteudo'),
  ('bb22-atual-marketplace', 'Marketplace', 'conteudo'),
  ('bb22-atual-correspondentes-bancarios', 'Correspondentes bancários', 'conteudo'),
  ('bb22-atual-arranjos-de-pagamentos-e-sistema-de-pagamentos-instantaneos', 'Arranjos de pagamentos e sistema de pagamentos instantâneos (PIX)', 'conteudo'),
  ('bb22-atual-segmentacao-e-interacoes-digitais', 'Segmentação e interações digitais', 'conteudo'),
  ('bb22-atual-transformacao-digital-no-sistema-financeiro', 'Transformação digital no Sistema Financeiro', 'conteudo'),
  ('bb22-prob-representacao-tabular-e-grafica', 'Representação tabular e gráfica', 'conteudo'),
  ('bb22-prob-medidas-de-tendencia-central-e-de-posicao', 'Medidas de tendência central e de posição', 'conteudo'),
  ('bb22-prob-variaveis-aleatorias-e-distribuicao-de-probabilidade', 'Variáveis aleatórias e distribuição de probabilidade', 'conteudo'),
  ('bb22-prob-teorema-de-bayes', 'Teorema de Bayes', 'conteudo'),
  ('bb22-prob-probabilidade-condicional', 'Probabilidade condicional', 'conteudo'),
  ('bb22-prob-populacao-e-amostra', 'População e amostra', 'conteudo'),
  ('bb22-prob-variancia-covariancia-e-correlacao-linear-simples', 'Variância, covariância e correlação linear simples', 'conteudo'),
  ('bb22-prob-distribuicoes-binomial-e-normal', 'Distribuições binomial e normal', 'conteudo'),
  ('bb22-prob-amostragem-e-inferencia-estatistica', 'Amostragem e inferência estatística', 'conteudo'),
  ('bb22-prob-medidas-de-dispersao-amplitude-variancia-desvio-padrao-coefi', 'Medidas de dispersão (amplitude, variância, desvio padrão, coeficiente de variação)', 'conteudo'),
  ('bb22-banc-sistema-financeiro-nacional-estrutura-orgaos-e-instituicoes', 'Sistema Financeiro Nacional: estrutura, órgãos e instituições', 'conteudo'),
  ('bb22-banc-orcamento-publico-titulos-do-tesouro-nacional-e-divida-publi', 'Orçamento público, títulos do Tesouro Nacional e dívida pública', 'conteudo'),
  ('bb22-banc-produtos-bancarios-e-servicos-financeiros', 'Produtos bancários e serviços financeiros', 'conteudo'),
  ('bb22-banc-mercado-bancario-tesouraria-varejo-e-recuperacao-de-credito', 'Mercado bancário: tesouraria, varejo e recuperação de crédito', 'conteudo'),
  ('bb22-banc-garantias-do-sistema-financeiro-nacional', 'Garantias do Sistema Financeiro Nacional', 'conteudo'),
  ('bb22-banc-lavagem-de-dinheiro-conceito-e-etapas', 'Lavagem de dinheiro: conceito e etapas', 'conteudo'),
  ('bb22-banc-lei-n-9-613-1998-lavagem-de-dinheiro', 'Lei nº 9.613/1998 – lavagem de dinheiro', 'lei'),
  ('bb22-banc-circular-n-3-978-2020', 'Circular nº 3.978/2020', 'lei'),
  ('bb22-banc-carta-circular-n-4-001-2020', 'Carta Circular nº 4.001/2020', 'lei'),
  ('bb22-banc-lei-complementar-n-105-2001-sigilo-bancario', 'Lei Complementar nº 105/2001 – sigilo bancário', 'lei'),
  ('bb22-banc-lei-n-13-709-2018-lei-geral-de-protecao-de-dados', 'Lei nº 13.709/2018 – Lei Geral de Proteção de Dados', 'lei'),
  ('bb22-banc-lei-n-12-846-2013-legislacao-anticorrupcao', 'Lei nº 12.846/2013 – legislação anticorrupção', 'lei'),
  ('bb22-banc-decreto-n-11-129-2022', 'Decreto nº 11.129/2022', 'lei'),
  ('bb22-banc-resolucao-cmn-n-4-893-2021-seguranca-cibernetica', 'Resolução CMN nº 4.893/2021 – segurança cibernética', 'lei'),
  ('bb22-banc-politica-de-responsabilidade-socioambiental-do-banco-do-bras', 'Política de Responsabilidade Socioambiental do Banco do Brasil', 'documento'),
  ('bb22-banc-mercados-financeiro-monetario-de-credito-de-capitais-e-inter', 'Mercados financeiro, monetário, de crédito, de capitais e interbancário', 'conteudo'),
  ('bb22-banc-moeda-politica-monetaria-selic-e-curva-de-juros', 'Moeda, política monetária, SELIC e curva de juros', 'conteudo'),
  ('bb22-banc-mercado-de-cambio-regimes-e-taxas-cambiais', 'Mercado de câmbio, regimes e taxas cambiais', 'conteudo'),
  ('bb22-banc-taxas-de-cambio-comercio-exterior-e-fluxo-de-capitais', 'Taxas de câmbio, comércio exterior e fluxo de capitais', 'conteudo'),
  ('bb22-banc-autorregulacao-bancaria-etica-e-codigo-de-etica-do-banco-do', 'Autorregulação bancária, ética e Código de Ética do Banco do Brasil', 'documento'),
  ('bb22-ti-aprendizagem-de-maquina-e-processamento-de-linguagem-natural', 'Aprendizagem de máquina e processamento de linguagem natural', 'conteudo'),
  ('bb22-ti-conceitos-de-banco-de-dados-e-sgbd', 'Conceitos de banco de dados e SGBD', 'conteudo'),
  ('bb22-ti-modelagem-conceitual-de-dados-e-entidade-relacionamento', 'Modelagem conceitual de dados e entidade-relacionamento', 'conteudo'),
  ('bb22-ti-modelo-relacional-normalizacao-e-postgresql', 'Modelo relacional, normalização e PostgreSQL', 'conteudo'),
  ('bb22-ti-nosql-bancos-orientados-a-diferentes-modelos-mongodb-e-sql20', 'NoSQL, bancos orientados a diferentes modelos, MongoDB e SQL2008', 'conteudo'),
  ('bb22-ti-data-warehouse-e-dados-multidimensionais', 'Data Warehouse e dados multidimensionais', 'conteudo'),
  ('bb22-ti-big-data-e-preparacao-e-apresentacao-de-dados', 'Big data e preparação e apresentação de dados', 'conteudo'),
  ('bb22-ti-linguagens-e-frameworks-para-desenvolvimento-mobile', 'Linguagens e frameworks para desenvolvimento mobile', 'conteudo'),
  ('bb22-ti-sistemas-android-e-ios', 'Sistemas Android e iOS', 'conteudo'),
  ('bb22-ti-estruturas-de-dados-busca-ordenacao-e-algoritmos', 'Estruturas de dados, busca, ordenação e algoritmos', 'conteudo'),
  ('bb22-ti-ansible', 'Ansible', 'conteudo'),
  ('bb22-ti-java-se-11-java-ee-8-e-typescript-4-0', 'Java SE 11, Java EE 8 e TypeScript 4.0', 'conteudo'),
  ('bb22-ti-python-para-ia-aprendizado-de-maquina-e-analytics', 'Python para IA, aprendizado de máquina e Analytics', 'conteudo'),
  ('bb22-matfin-valor-do-dinheiro-no-tempo', 'Valor do dinheiro no tempo', 'conteudo'),
  ('bb22-matfin-capital-juros-e-taxas-de-juros', 'Capital, juros e taxas de juros', 'conteudo'),
  ('bb22-matfin-capitalizacao-e-regimes-de-capitalizacao', 'Capitalização e regimes de capitalização', 'conteudo'),
  ('bb22-matfin-fluxos-de-caixa-e-equivalencia-financeira', 'Fluxos de caixa e equivalência financeira', 'conteudo'),
  ('bb22-matfin-juros-simples', 'Juros simples', 'conteudo'),
  ('bb22-matfin-juros-compostos', 'Juros compostos', 'conteudo'),
  ('bb22-matfin-sistemas-de-amortizacao-price-e-sac', 'Sistemas de amortização: Price e SAC', 'conteudo'),
  ('bb22-info-windows-10-e-ambiente-linux-suse-sles-15-sp2', 'Windows 10 e ambiente Linux SUSE SLES 15 SP2', 'conteudo'),
  ('bb22-info-microsoft-office-o365-word-excel-e-powerpoint', 'Microsoft Office O365: Word, Excel e PowerPoint', 'conteudo'),
  ('bb22-info-seguranca-da-informacao-fundamentos-e-mecanismos', 'Segurança da informação: fundamentos e mecanismos', 'conteudo'),
  ('bb22-info-protecao-de-estacoes-de-trabalho', 'Proteção de estações de trabalho', 'conteudo'),
  ('bb22-info-organizacao-e-gerenciamento-de-informacoes-arquivos-pastas-e', 'Organização e gerenciamento de informações, arquivos, pastas e programas', 'conteudo'),
  ('bb22-info-redes-de-computadores-internet-e-intranet', 'Redes de computadores, Internet e intranet', 'conteudo'),
  ('bb22-info-navegadores-web-e-pesquisa-na-web', 'Navegadores Web e pesquisa na Web', 'conteudo'),
  ('bb22-info-correio-eletronico-grupos-de-discussao-foruns-e-wikis', 'Correio eletrônico, grupos de discussão, fóruns e wikis', 'conteudo'),
  ('bb22-info-redes-sociais', 'Redes sociais', 'conteudo'),
  ('bb22-info-sistemas-de-suporte-a-decisao-e-inteligencia-de-negocio', 'Sistemas de suporte à decisão e inteligência de negócio', 'conteudo'),
  ('bb22-info-fundamentos-de-analise-de-dados', 'Fundamentos de análise de dados', 'conteudo'),
  ('bb22-info-educacao-a-distancia', 'Educação a distância', 'conteudo'),
  ('bb22-info-tecnologias-e-ferramentas-multimidia-para-audio-e-video', 'Tecnologias e ferramentas multimídia para áudio e vídeo', 'conteudo'),
  ('bb22-info-ferramentas-de-produtividade-e-trabalho-a-distancia', 'Ferramentas de produtividade e trabalho a distância', 'conteudo'),
  ('bb22-vendas-estrategia-empresarial-e-segmentacao-de-mercado', 'Estratégia empresarial e segmentação de mercado', 'conteudo'),
  ('bb22-vendas-valor-percebido-pelo-cliente-e-experiencia-do-cliente', 'Valor percebido pelo cliente e experiência do cliente', 'conteudo'),
  ('bb22-vendas-aprendizagem-e-sustentabilidade-organizacional', 'Aprendizagem e sustentabilidade organizacional', 'conteudo'),
  ('bb22-vendas-caracteristicas-e-qualidade-dos-servicos', 'Características e qualidade dos serviços', 'conteudo'),
  ('bb22-vendas-marketing-digital-e-tecnicas-de-atracao-de-clientes', 'Marketing digital e técnicas de atração de clientes', 'conteudo'),
  ('bb22-vendas-padroes-de-atendimento-e-canais-remotos-de-vendas', 'Padrões de atendimento e canais remotos de vendas', 'conteudo'),
  ('bb22-vendas-comportamento-do-consumidor-vendas-e-negociacao', 'Comportamento do consumidor, vendas e negociação', 'conteudo'),
  ('bb22-vendas-politica-de-relacionamento-com-o-cliente-resolucao-n-4-949-2', 'Política de Relacionamento com o Cliente – Resolução nº 4.949/2021', 'lei'),
  ('bb22-vendas-ouvidoria-nas-instituicoes-financeiras-resolucao-cmn-n-4-860', 'Ouvidoria nas instituições financeiras – Resolução CMN nº 4.860/2020', 'lei'),
  ('bb22-vendas-lei-brasileira-de-inclusao-lei-n-13-146-2015', 'Lei Brasileira de Inclusão – Lei nº 13.146/2015', 'lei'),
  ('bb22-vendas-codigo-de-defesa-do-consumidor-lei-n-8-078-1990', 'Código de Defesa do Consumidor – Lei nº 8.078/1990', 'lei'),
  ('bb22-vendas-tecnicas-de-vendas-e-etica-profissional-em-vendas', 'Técnicas de vendas e ética profissional em vendas', 'conteudo')
on conflict (slug) do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'bb-2022-escriturario-agente-tecnologia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Banco do Brasil – Escriturário (Agente de Tecnologia)', b.situation, b.exam_date, b.registration_start, b.registration_end, 2000, 362223, b.official_url, 5, 300, 50, '{"tipo":"dissertativo-argumentativo","pontos":100,"minimo":70,"criterios":["adequação ao tema proposto","adequação ao tipo de texto solicitado","emprego apropriado de mecanismos de coesão (referenciação, sequenciação e demarcação das partes do texto)","capacidade de selecionar, organizar e relacionar de forma coerente argumentos pertinentes ao tema","pleno domínio da modalidade escrita da norma-padrão"],"nota_zero":"fugir ao tipo dissertativo-argumentativo ou ao tema; texto não articulado (desenhos, palavras soltas, versos); identificação do candidato; escrita a lápis","observacao":"só é corrigida a redação de quem fica até o triplo de vagas + cadastro reserva na 1ª etapa"}'::jsonb, true, 'confirmada', 'Estrutura e conteúdo conferidos no edital 2022/001 (Cesgranrio), o último publicado: 70 questões de 5 alternativas, 100 pontos, 5 horas com a redação. Para passar: 50% do total, 50% dos Conhecimentos Básicos e 50% dos Específicos, sem zerar nenhuma disciplina; redação dissertativo-argumentativa (mínimo 70 de 100). Vagas da Microrregião 158 (TI). Novo concurso previsto, sem edital publicado: quando sair, conferimos de novo.'
from public.exams b where b.slug = 'bb-2022-escriturario-agente-comercial'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1.5, 1 from public.exams e where e.slug = 'bb-2022-escriturario-agente-tecnologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-lp-compreensao-de-textos', 'alta'),
  ('bb22-lp-ortografia-oficial', 'media'),
  ('bb22-lp-classes-e-emprego-de-palavras', 'media'),
  ('bb22-lp-emprego-do-acento-indicativo-de-crase', 'media'),
  ('bb22-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('bb22-lp-emprego-dos-sinais-de-pontuacao', 'media'),
  ('bb22-lp-concordancia-verbal-e-nominal', 'alta'),
  ('bb22-lp-regencia-verbal-e-nominal', 'media'),
  ('bb22-lp-colocacao-dos-pronomes-obliquos-atonos', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-tecnologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Inglesa', 5, 1, 2 from public.exams e where e.slug = 'bb-2022-escriturario-agente-tecnologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Inglesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-ing-vocabulario-fundamental-e-gramatica-basica-para-compreensao', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-tecnologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Inglesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Matemática', 5, 1.5, 3 from public.exams e where e.slug = 'bb-2022-escriturario-agente-tecnologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Matemática');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-mat-numeros-inteiros-racionais-e-reais-e-problemas-de-contagem', 'alta'),
  ('bb22-mat-sistema-legal-de-medidas', 'media'),
  ('bb22-mat-razoes-proporcoes-divisao-proporcional-regra-de-tres-e-porce', 'alta'),
  ('bb22-mat-logica-proposicional', 'media'),
  ('bb22-mat-nocoes-de-conjuntos', 'media'),
  ('bb22-mat-relacoes-e-funcoes-polinomiais-exponenciais-e-logaritmicas', 'alta'),
  ('bb22-mat-matrizes-determinantes-e-sistemas-lineares', 'media'),
  ('bb22-mat-sequencias-progressoes-aritmeticas-e-progressoes-geometricas', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-tecnologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Matemática'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Atualidades do Mercado Financeiro', 5, 1, 4 from public.exams e where e.slug = 'bb-2022-escriturario-agente-tecnologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Atualidades do Mercado Financeiro');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-atual-bancos-na-era-digital-internet-banking-e-mobile-banking', 'alta'),
  ('bb22-atual-open-banking-novos-modelos-de-negocios-e-fintechs', 'alta'),
  ('bb22-atual-sistema-de-bancos-sombra-shadow-banking', 'baixa'),
  ('bb22-atual-funcoes-da-moeda', 'media'),
  ('bb22-atual-dinheiro-digital-blockchain-bitcoin-e-criptomoedas', 'alta'),
  ('bb22-atual-marketplace', 'media'),
  ('bb22-atual-correspondentes-bancarios', 'media'),
  ('bb22-atual-arranjos-de-pagamentos-e-sistema-de-pagamentos-instantaneos', 'alta'),
  ('bb22-atual-segmentacao-e-interacoes-digitais', 'media'),
  ('bb22-atual-transformacao-digital-no-sistema-financeiro', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-tecnologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Atualidades do Mercado Financeiro'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Probabilidade e Estatística', 5, 1.5, 5 from public.exams e where e.slug = 'bb-2022-escriturario-agente-tecnologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Probabilidade e Estatística');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-prob-representacao-tabular-e-grafica', 'media'),
  ('bb22-prob-medidas-de-tendencia-central-e-de-posicao', 'alta'),
  ('bb22-prob-variaveis-aleatorias-e-distribuicao-de-probabilidade', 'alta'),
  ('bb22-prob-teorema-de-bayes', 'alta'),
  ('bb22-prob-probabilidade-condicional', 'alta'),
  ('bb22-prob-populacao-e-amostra', 'media'),
  ('bb22-prob-variancia-covariancia-e-correlacao-linear-simples', 'media'),
  ('bb22-prob-distribuicoes-binomial-e-normal', 'alta'),
  ('bb22-prob-amostragem-e-inferencia-estatistica', 'media'),
  ('bb22-prob-medidas-de-dispersao-amplitude-variancia-desvio-padrao-coefi', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-tecnologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Probabilidade e Estatística'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Bancários', 5, 1.5, 6 from public.exams e where e.slug = 'bb-2022-escriturario-agente-tecnologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Bancários');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-banc-sistema-financeiro-nacional-estrutura-orgaos-e-instituicoes', 'alta'),
  ('bb22-banc-orcamento-publico-titulos-do-tesouro-nacional-e-divida-publi', 'media'),
  ('bb22-banc-produtos-bancarios-e-servicos-financeiros', 'alta'),
  ('bb22-banc-mercado-bancario-tesouraria-varejo-e-recuperacao-de-credito', 'media'),
  ('bb22-banc-garantias-do-sistema-financeiro-nacional', 'media'),
  ('bb22-banc-lavagem-de-dinheiro-conceito-e-etapas', 'media'),
  ('bb22-banc-lei-n-9-613-1998-lavagem-de-dinheiro', 'media'),
  ('bb22-banc-circular-n-3-978-2020', 'media'),
  ('bb22-banc-carta-circular-n-4-001-2020', 'media'),
  ('bb22-banc-lei-complementar-n-105-2001-sigilo-bancario', 'media'),
  ('bb22-banc-lei-n-13-709-2018-lei-geral-de-protecao-de-dados', 'media'),
  ('bb22-banc-lei-n-12-846-2013-legislacao-anticorrupcao', 'media'),
  ('bb22-banc-decreto-n-11-129-2022', 'baixa'),
  ('bb22-banc-resolucao-cmn-n-4-893-2021-seguranca-cibernetica', 'media'),
  ('bb22-banc-politica-de-responsabilidade-socioambiental-do-banco-do-bras', 'baixa'),
  ('bb22-banc-mercados-financeiro-monetario-de-credito-de-capitais-e-inter', 'alta'),
  ('bb22-banc-moeda-politica-monetaria-selic-e-curva-de-juros', 'alta'),
  ('bb22-banc-mercado-de-cambio-regimes-e-taxas-cambiais', 'alta'),
  ('bb22-banc-taxas-de-cambio-comercio-exterior-e-fluxo-de-capitais', 'media'),
  ('bb22-banc-autorregulacao-bancaria-etica-e-codigo-de-etica-do-banco-do', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-tecnologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Bancários'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Tecnologia da Informação', 35, 1.5, 7 from public.exams e where e.slug = 'bb-2022-escriturario-agente-tecnologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Tecnologia da Informação');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('bb22-ti-aprendizagem-de-maquina-e-processamento-de-linguagem-natural', 'alta'),
  ('bb22-ti-conceitos-de-banco-de-dados-e-sgbd', 'alta'),
  ('bb22-ti-modelagem-conceitual-de-dados-e-entidade-relacionamento', 'media'),
  ('bb22-ti-modelo-relacional-normalizacao-e-postgresql', 'alta'),
  ('bb22-ti-nosql-bancos-orientados-a-diferentes-modelos-mongodb-e-sql20', 'alta'),
  ('bb22-ti-data-warehouse-e-dados-multidimensionais', 'media'),
  ('bb22-ti-big-data-e-preparacao-e-apresentacao-de-dados', 'media'),
  ('bb22-ti-linguagens-e-frameworks-para-desenvolvimento-mobile', 'media'),
  ('bb22-ti-sistemas-android-e-ios', 'baixa'),
  ('bb22-ti-estruturas-de-dados-busca-ordenacao-e-algoritmos', 'alta'),
  ('bb22-ti-ansible', 'baixa'),
  ('bb22-ti-java-se-11-java-ee-8-e-typescript-4-0', 'media'),
  ('bb22-ti-python-para-ia-aprendizado-de-maquina-e-analytics', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-tecnologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Tecnologia da Informação'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

