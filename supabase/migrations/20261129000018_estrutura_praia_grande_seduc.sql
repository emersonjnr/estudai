-- 0018 — Estrutura conferida dos editais Praia Grande 003/2026 (IBAM) e SEDUC-SP 01/2026 (FGV).
-- Números da prova conferidos à mão no PDF oficial; assuntos pela IA (GPT-6 Luna, US$ 0,04 no total), cada um ancorado num trecho do edital.
-- Gerado por scripts/editais/to-sql.mts a partir de referencias/editais/*.json. Editais de alunos que já existem não mudam.

-- ===== Prefeitura de Praia Grande – Concurso Público 003/2026 (IBAM) – Professores =====
-- Fonte: https://anexos-r2.selecao.net.br/212/anexos/7f2b5680-1fb7-490c-bec5-1826514becd7.pdf
insert into public.topics (slug, title, kind) values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'Leitura e interpretação de textos', 'conteudo'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'Coesão, coerência e progressão textual', 'conteudo'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'Sentido das palavras e efeitos de sentido', 'conteudo'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'Variação linguística, norma-padrão e adequação', 'conteudo'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'Ortografia, acentuação e pontuação', 'conteudo'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'Classes de palavras, formação e flexão', 'conteudo'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'Pronomes e colocação pronominal', 'conteudo'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'Sintaxe da oração e do período', 'conteudo'),
  ('pg26-lp-concordancia-regencia-e-crase', 'Concordância, regência e crase', 'conteudo'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'Reescrita e equivalência de sentido', 'conteudo'),
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'Educação como direito social e função da escola pública', 'conteudo'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'Concepções de educação, escola, currículo, conhecimento, ensino e aprendizagem', 'conteudo'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'Piaget, Vigotski e Wallon: desenvolvimento e aprendizagem', 'autor_obra'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'Didática, planejamento e organização do trabalho docente', 'conteudo'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'Currículo, interdisciplinaridade e temas contemporâneos transversais', 'conteudo'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'Computação na Educação Básica – Complemento à BNCC', 'documento'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'Projeto político-pedagógico e gestão democrática', 'conteudo'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'Metodologias de ensino, metodologias ativas e práticas investigativas', 'conteudo'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'Educação inclusiva, equidade e acessibilidade curricular', 'conteudo'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'Educação para as relações étnico-raciais e combate às discriminações', 'conteudo'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'Avaliação, recuperação e acompanhamento das aprendizagens', 'conteudo'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'Convivência escolar, cultura de paz e prevenção de violências', 'conteudo'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'Saberes docentes, formação continuada e ética profissional', 'conteudo'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'Educação digital, letramento e cidadania digital', 'conteudo'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'Uso seguro e pedagógico das tecnologias no ambiente escolar', 'conteudo'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'Base Nacional Comum Curricular – BNCC', 'documento'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'Currículo Paulista: Educação Infantil e Ensino Fundamental', 'documento'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'Currículo da Educação Básica do Município de Praia Grande', 'documento'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'LDB – Lei 9.394/1996 (arts. 1º a 14, 21 a 34, 37 a 38, 58 a 67; arts. 4º, 26, 26-A e 79-B)', 'lei'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'ECA – Lei 8.069/1990 (arts. 4º a 6º, 15 a 18-B, 53 a 59 e 70 a 70-B)', 'lei'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'Plano Nacional de Educação – Lei 15.388/2026', 'lei'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'Política Nacional de Educação Especial Inclusiva – Decreto 12.686/2025, alterado pelo Decreto 12.773/2025', 'lei'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'Regulamentação da Política Nacional de Educação Especial Inclusiva – Portaria MEC 421/2026, alterada pela Portaria 550/2026', 'lei'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'Direitos da Pessoa com Transtorno do Espectro Autista – Lei 12.764/2012 (arts. 1º a 3º)', 'lei'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'História e Cultura Afro-Brasileira e Dia Nacional da Consciência Negra – Lei 10.639/2003', 'lei'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'História e Cultura Afro-Brasileira e Indígena – Lei 11.645/2008', 'lei'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'Diretrizes para a Educação das Relações Étnico-Raciais – Resolução CNE/CP 1/2004', 'documento'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'Política Nacional de Equidade e Educação Escolar Quilombola – Portaria MEC 470/2024', 'lei'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'Diretrizes para a Educação Escolar Indígena – Resolução CNE/CEB 5/2012', 'documento'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'Diretrizes para a Educação Escolar Quilombola – Resolução CNE/CEB 8/2012', 'documento'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'Qualidade e Equidade para a Educação Infantil – Resolução CNE/CEB 1/2024', 'documento'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'Diretrizes Operacionais para a EJA – Resolução CNE/CEB 3/2025, alterada pela Resolução 6/2025', 'documento'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'Política Nacional de Educação Digital – Lei 14.533/2023', 'lei'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'Normas sobre Computação na Educação Básica – Resolução CNE/CEB 1/2022', 'documento'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'Uso de aparelhos eletrônicos pessoais nas escolas – Lei 15.100/2025', 'lei'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'Regulamentação da Lei 15.100/2025 – Decreto 12.385/2025', 'lei'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'Dispositivos digitais e educação digital e midiática – Resolução CNE/CEB 2/2025', 'documento'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'Estatuto Digital da Criança e do Adolescente – Lei 15.211/2025 (arts. 1º a 8º)', 'lei'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'Direitos da Criança e do Adolescente no Ambiente Digital – Decreto 12.880/2026 (arts. 3º a 6º)', 'lei'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'Proteção de dados de crianças e adolescentes – LGPD, Lei 13.709/2018 (art. 14)', 'lei'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'Proteção contra violência em estabelecimentos educacionais – Lei 14.811/2024 (arts. 1º a 3º)', 'lei'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'Plano de Carreira e Estatuto do Magistério de Praia Grande – Lei Complementar 845/2020', 'lei'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'Constituição Federal de 1988 (art. 37; arts. 205 a 214 e 227)', 'lei'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'Lei Brasileira de Inclusão – Lei 13.146/2015 (arts. 27 a 30)', 'lei'),
  ('pg26-adj1-concepcoes-de-infancia-crianca-desenvolvimento-e-aprendizage', 'Concepções de infância, criança, desenvolvimento e aprendizagem', 'conteudo'),
  ('pg26-adj1-direitos-de-aprendizagem-e-campos-de-experiencias-na-educaca', 'Direitos de aprendizagem e campos de experiências na Educação Infantil', 'conteudo'),
  ('pg26-adj1-tempos-espacos-materiais-rotinas-brincadeiras-e-interacoes', 'Tempos, espaços, materiais, rotinas, brincadeiras e interações', 'conteudo'),
  ('pg26-adj1-observacao-avaliacao-e-transicao-na-educacao-infantil', 'Observação, avaliação e transição na Educação Infantil', 'conteudo'),
  ('pg26-adj1-alfabetizacao-letramento-e-sistema-de-escrita-alfabetica', 'Alfabetização, letramento e sistema de escrita alfabética', 'conteudo'),
  ('pg26-adj1-oralidade-leitura-producao-escrita-generos-e-literatura-infa', 'Oralidade, leitura, produção escrita, gêneros e literatura infantil', 'conteudo'),
  ('pg26-adj1-matematica-nos-anos-iniciais', 'Matemática nos anos iniciais', 'conteudo'),
  ('pg26-adj1-ciencias-da-natureza-historia-geografia-arte-e-educacao-fisi', 'Ciências da Natureza, História, Geografia, Arte e Educação Física', 'conteudo'),
  ('pg26-adj1-interdisciplinaridade-projetos-e-sequencias-didaticas', 'Interdisciplinaridade, projetos e sequências didáticas', 'conteudo'),
  ('pg26-adj1-eja-direito-a-educacao-sujeitos-e-educacao-popular', 'EJA: direito à educação, sujeitos e educação popular', 'conteudo'),
  ('pg26-adj1-eja-curriculo-praticas-sociais-metodologias-e-acesso', 'EJA: currículo, práticas sociais, metodologias e acesso', 'conteudo'),
  ('pg26-adj1-planejamento-avaliacao-recuperacao-e-acompanhamento-da-apren', 'Planejamento, avaliação, recuperação e acompanhamento da aprendizagem', 'conteudo'),
  ('pg26-adj1-educacao-especial-inclusiva-aee-e-acessibilidade-curricular', 'Educação Especial Inclusiva, AEE e acessibilidade curricular', 'conteudo'),
  ('pg26-adj1-relacao-escola-familia-e-comunidade-e-educacao-digital', 'Relação escola, família e comunidade e educação digital', 'conteudo'),
  ('pg26-p3cie-ensino-de-ciencias-nos-anos-finais-e-na-eja', 'Ensino de Ciências nos anos finais e na EJA', 'conteudo'),
  ('pg26-p3cie-natureza-historia-e-filosofia-das-ciencias-e-relacoes-com-a', 'Natureza, história e filosofia das ciências e relações com a sociedade', 'conteudo'),
  ('pg26-p3cie-materia-substancias-misturas-e-transformacoes', 'Matéria, substâncias, misturas e transformações', 'conteudo'),
  ('pg26-p3cie-energia-calor-ondas-eletricidade-magnetismo-e-movimento', 'Energia, calor, ondas, eletricidade, magnetismo e movimento', 'conteudo'),
  ('pg26-p3cie-organizacao-celular-diversidade-e-evolucao-dos-seres-vivos', 'Organização celular, diversidade e evolução dos seres vivos', 'conteudo'),
  ('pg26-p3cie-genetica-corpo-humano-saude-reproducao-e-sexualidade', 'Genética, corpo humano, saúde, reprodução e sexualidade', 'conteudo'),
  ('pg26-p3cie-ecologia-ciclos-biogeoquimicos-e-biodiversidade', 'Ecologia, ciclos biogeoquímicos e biodiversidade', 'conteudo'),
  ('pg26-p3cie-universo-sistema-solar-e-movimentos-da-terra-e-da-lua', 'Universo, Sistema Solar e movimentos da Terra e da Lua', 'conteudo'),
  ('pg26-p3cie-atmosfera-hidrosfera-geosfera-clima-e-dinamica-do-planeta', 'Atmosfera, hidrosfera, geosfera, clima e dinâmica do planeta', 'conteudo'),
  ('pg26-p3cie-educacao-ambiental-e-sustentabilidade', 'Educação ambiental e sustentabilidade', 'conteudo'),
  ('pg26-p3cie-ensino-por-investigacao-e-comunicacao-cientifica', 'Ensino por investigação e comunicação científica', 'conteudo'),
  ('pg26-p3cie-planejamento-de-atividades-praticas-e-seguranca-experimental', 'Planejamento de atividades práticas e segurança experimental', 'conteudo'),
  ('pg26-p3cie-leitura-e-interpretacao-de-textos-imagens-tabelas-e-graficos', 'Leitura e interpretação de textos, imagens, tabelas e gráficos', 'conteudo'),
  ('pg26-p3cie-interdisciplinaridade-inclusao-avaliacao-e-especificidades-d', 'Interdisciplinaridade, inclusão, avaliação e especificidades da EJA', 'conteudo'),
  ('pg26-p3di-educacao-especial-inclusiva-fundamentos-direitos-e-enfrentam', 'Educação Especial inclusiva: fundamentos, direitos e enfrentamento do capacitismo', 'conteudo'),
  ('pg26-p3di-deficiencia-intelectual-e-compreensao-das-necessidades-educa', 'Deficiência intelectual e compreensão das necessidades educacionais', 'conteudo'),
  ('pg26-p3di-politica-nacional-de-educacao-especial-inclusiva-e-rede-naci', 'Política Nacional de Educação Especial Inclusiva e Rede Nacional', 'documento'),
  ('pg26-p3di-atendimento-educacional-especializado-organizacao-oferta-e-a', 'Atendimento Educacional Especializado: organização, oferta e avaliação', 'conteudo'),
  ('pg26-p3di-avaliacao-pedagogica-estudo-de-caso-paee-e-pei', 'Avaliação pedagógica, estudo de caso, PAEE e PEI', 'conteudo'),
  ('pg26-p3di-acessibilidade-curricular-e-recursos-de-apoio-a-aprendizagem', 'Acessibilidade curricular e recursos de apoio à aprendizagem', 'conteudo'),
  ('pg26-p3di-estrategias-pedagogicas-e-apoios-para-estudantes-com-deficie', 'Estratégias pedagógicas e apoios para estudantes com deficiência intelectual', 'conteudo'),
  ('pg26-p3di-alfabetizacao-numeramento-autonomia-e-participacao-social', 'Alfabetização, numeramento, autonomia e participação social', 'conteudo'),
  ('pg26-p3di-materiais-acessiveis-e-avaliacao-inclusiva-individualizada', 'Materiais acessíveis e avaliação inclusiva individualizada', 'conteudo'),
  ('pg26-p3di-ensino-colaborativo-e-articulacao-com-familia-e-rede-interse', 'Ensino colaborativo e articulação com família e rede intersetorial', 'conteudo'),
  ('pg26-p3ef-fundamentos-da-educacao-fisica-escolar-e-cultura-corporal-de', 'Fundamentos da Educação Física escolar e cultura corporal de movimento', 'conteudo'),
  ('pg26-p3ef-corpo-movimento-ludicidade-expressao-e-aprendizagem', 'Corpo, movimento, ludicidade, expressão e aprendizagem', 'conteudo'),
  ('pg26-p3ef-educacao-fisica-na-educacao-infantil', 'Educação Física na Educação Infantil', 'conteudo'),
  ('pg26-p3ef-brincadeiras-jogos-e-esportes-no-ensino-fundamental-e-na-eja', 'Brincadeiras, jogos e esportes no Ensino Fundamental e na EJA', 'conteudo'),
  ('pg26-p3ef-ginasticas-dancas-lutas-e-praticas-corporais-de-aventura-e-c', 'Ginásticas, danças, lutas e práticas corporais de aventura e culturais', 'conteudo'),
  ('pg26-p3ef-corpo-atividade-fisica-saude-lazer-e-qualidade-de-vida', 'Corpo, atividade física, saúde, lazer e qualidade de vida', 'conteudo'),
  ('pg26-p3ef-esporte-escolar-participacao-cooperacao-e-competicao', 'Esporte escolar, participação, cooperação e competição', 'conteudo'),
  ('pg26-p3ef-planejamento-metodologias-organizacao-e-avaliacao', 'Planejamento, metodologias, organização e avaliação', 'conteudo'),
  ('pg26-p3ef-inclusao-acessibilidade-e-adaptacao-das-praticas-para-estuda', 'Inclusão, acessibilidade e adaptação das práticas para estudantes com deficiência', 'conteudo'),
  ('pg26-p3ef-seguranca-e-prevencao-de-acidentes-nas-praticas-corporais', 'Segurança e prevenção de acidentes nas práticas corporais', 'conteudo'),
  ('pg26-p3ef-interdisciplinaridade-etica-convivencia-e-diversidade-cultur', 'Interdisciplinaridade, ética, convivência e diversidade cultural', 'conteudo'),
  ('pg26-p3ef-uso-critico-e-pedagogico-de-recursos-digitais-na-educacao-fi', 'Uso crítico e pedagógico de recursos digitais na Educação Física', 'conteudo'),
  ('pg26-p3geo-educacao-geografica-conceitos-e-raciocinio-geografico', 'Educação geográfica, conceitos e raciocínio geográfico', 'conteudo'),
  ('pg26-p3geo-cartografia-e-geotecnologias', 'Cartografia e geotecnologias', 'conteudo'),
  ('pg26-p3geo-elementos-e-dinamicas-da-geografia-fisica', 'Elementos e dinâmicas da Geografia física', 'conteudo'),
  ('pg26-p3geo-riscos-mudancas-climaticas-e-sustentabilidade', 'Riscos, mudanças climáticas e sustentabilidade', 'conteudo'),
  ('pg26-p3geo-populacao-migracoes-e-urbanizacao', 'População, migrações e urbanização', 'conteudo'),
  ('pg26-p3geo-economia-globalizacao-e-desigualdades-socioespaciais', 'Economia, globalização e desigualdades socioespaciais', 'conteudo'),
  ('pg26-p3geo-brasil-estado-de-sao-paulo-e-baixada-santista', 'Brasil, Estado de São Paulo e Baixada Santista', 'conteudo'),
  ('pg26-p3geo-metodologias-e-praticas-de-ensino-de-geografia', 'Metodologias e práticas de ensino de Geografia', 'conteudo'),
  ('pg26-p3geo-inclusao-avaliacao-e-tecnologias-no-ensino-de-geografia', 'Inclusão, avaliação e tecnologias no ensino de Geografia', 'conteudo'),
  ('pg26-p3his-ensino-de-historia-nos-anos-finais-e-na-eja', 'Ensino de História nos anos finais e na EJA', 'conteudo'),
  ('pg26-p3his-conhecimento-historico-conceitos-fontes-e-relacoes-temporais', 'Conhecimento histórico: conceitos, fontes e relações temporais', 'conteudo'),
  ('pg26-p3his-historia-antiga-medieval-moderna-e-contemporanea', 'História Antiga, Medieval, Moderna e Contemporânea', 'conteudo'),
  ('pg26-p3his-historia-da-africa-diasporas-e-culturas-afro-brasileiras', 'História da África, diásporas e culturas afro-brasileiras', 'conteudo'),
  ('pg26-p3his-historia-e-culturas-dos-povos-indigenas', 'História e culturas dos povos indígenas', 'conteudo'),
  ('pg26-p3his-historia-do-brasil-da-colonizacao-as-transformacoes-contempo', 'História do Brasil: da colonização às transformações contemporâneas', 'conteudo'),
  ('pg26-p3his-historia-local-e-regional-praia-grande-baixada-santista-e-sa', 'História local e regional: Praia Grande, Baixada Santista e São Paulo', 'conteudo'),
  ('pg26-p3his-direitos-humanos-diversidade-e-grupos-historicamente-silenci', 'Direitos humanos, diversidade e grupos historicamente silenciados', 'conteudo'),
  ('pg26-p3his-investigacao-historica-e-uso-de-diferentes-fontes-e-recursos', 'Investigação histórica e uso de diferentes fontes e recursos', 'conteudo'),
  ('pg26-p3his-narrativas-argumentacao-interdisciplinaridade-inclusao-e-ava', 'Narrativas, argumentação, interdisciplinaridade, inclusão e avaliação', 'conteudo'),
  ('pg26-p3art-arte-como-conhecimento-linguagem-e-producao-cultural', 'Arte como conhecimento, linguagem e produção cultural', 'conteudo'),
  ('pg26-p3art-linguagens-artisticas-elementos-e-processos-de-criacao', 'Linguagens artísticas, elementos e processos de criação', 'conteudo'),
  ('pg26-p3art-historia-da-arte-e-manifestacoes-artisticas-em-diferentes-cu', 'História da arte e manifestações artísticas em diferentes culturas', 'conteudo'),
  ('pg26-p3art-cultura-visual-leitura-de-imagens-e-patrimonio-cultural', 'Cultura visual, leitura de imagens e patrimônio cultural', 'conteudo'),
  ('pg26-p3art-criacao-fruicao-reflexao-e-mediacao-cultural', 'Criação, fruição, reflexão e mediação cultural', 'conteudo'),
  ('pg26-p3art-ensino-de-arte-planejamento-e-avaliacao', 'Ensino de Arte, planejamento e avaliação', 'conteudo'),
  ('pg26-p3art-abordagem-triangular-e-praticas-contemporaneas', 'Abordagem Triangular e práticas contemporâneas', 'conteudo'),
  ('pg26-p3art-inclusao-acessibilidade-e-adaptacao-de-materiais', 'Inclusão, acessibilidade e adaptação de materiais', 'conteudo'),
  ('pg26-p3art-tecnologias-digitais-e-producao-multimodal-em-arte', 'Tecnologias digitais e produção multimodal em Arte', 'conteudo'),
  ('pg26-p3art-direitos-autorais-uso-etico-de-imagens-e-diversidade-cultura', 'Direitos autorais, uso ético de imagens e diversidade cultural', 'conteudo'),
  ('pg26-p3ing-ingles-como-lingua-franca-e-diversidade-linguistica', 'Inglês como língua franca e diversidade linguística', 'conteudo'),
  ('pg26-p3ing-letramentos-multiletramentos-e-letramento-critico', 'Letramentos, multiletramentos e letramento crítico', 'conteudo'),
  ('pg26-p3ing-compreensao-de-textos-e-construcao-de-sentidos', 'Compreensão de textos e construção de sentidos', 'conteudo'),
  ('pg26-p3ing-generos-textuais-e-situacoes-comunicativas', 'Gêneros textuais e situações comunicativas', 'conteudo'),
  ('pg26-p3ing-producao-e-interacao-oral-e-escrita', 'Produção e interação oral e escrita', 'conteudo'),
  ('pg26-p3ing-vocabulario-semantica-e-pronuncia', 'Vocabulário, semântica e pronúncia', 'conteudo'),
  ('pg26-p3ing-morfossintaxe-da-lingua-inglesa-em-contexto', 'Morfossintaxe da língua inglesa em contexto', 'conteudo'),
  ('pg26-p3ing-abordagens-comunicativas-ensino-por-tarefas-generos-e-projet', 'Abordagens comunicativas, ensino por tarefas, gêneros e projetos', 'conteudo'),
  ('pg26-p3ing-planejamento-materiais-didaticos-e-avaliacao', 'Planejamento, materiais didáticos e avaliação', 'conteudo'),
  ('pg26-p3ing-literatura-e-manifestacoes-culturais-de-paises-e-comunidades', 'Literatura e manifestações culturais de países e comunidades de língua inglesa', 'conteudo'),
  ('pg26-p3ing-recursos-digitais-educacao-midiatica-inclusao-e-acessibilida', 'Recursos digitais, educação midiática, inclusão e acessibilidade', 'conteudo'),
  ('pg26-p3ing-especificidades-da-educacao-de-jovens-e-adultos', 'Especificidades da Educação de Jovens e Adultos', 'conteudo'),
  ('pg26-p3lp-concepcoes-de-linguagem-lingua-texto-discurso-e-gramatica', 'Concepções de linguagem, língua, texto, discurso e gramática', 'conteudo'),
  ('pg26-p3lp-alfabetizacao-letramento-e-ensino-de-lingua-portuguesa-na-ej', 'Alfabetização, letramento e ensino de Língua Portuguesa na EJA', 'conteudo'),
  ('pg26-p3lp-praticas-de-linguagem-e-estrategias-de-leitura', 'Práticas de linguagem e estratégias de leitura', 'conteudo'),
  ('pg26-p3lp-generos-campos-de-atuacao-e-situacoes-comunicativas', 'Gêneros, campos de atuação e situações comunicativas', 'conteudo'),
  ('pg26-p3lp-producao-textual-e-etapas-do-processo-de-escrita', 'Produção textual e etapas do processo de escrita', 'conteudo'),
  ('pg26-p3lp-textualidade-coesao-coerencia-e-progressao-tematica', 'Textualidade, coesão, coerência e progressão temática', 'conteudo'),
  ('pg26-p3lp-fonetica-fonologia-ortografia-e-acentuacao', 'Fonética, fonologia, ortografia e acentuação', 'conteudo'),
  ('pg26-p3lp-morfologia-formacao-de-palavras-e-classes-gramaticais', 'Morfologia, formação de palavras e classes gramaticais', 'conteudo'),
  ('pg26-p3lp-sintaxe-da-oracao-e-do-periodo', 'Sintaxe da oração e do período', 'conteudo'),
  ('pg26-p3lp-concordancia-regencia-crase-colocacao-pronominal-e-pontuacao', 'Concordância, regência, crase, colocação pronominal e pontuação', 'conteudo'),
  ('pg26-p3lp-semantica-pragmatica-e-efeitos-de-sentido', 'Semântica, pragmática e efeitos de sentido', 'conteudo'),
  ('pg26-p3lp-literaturas-de-lingua-portuguesa-e-formacao-do-leitor', 'Literaturas de língua portuguesa e formação do leitor', 'conteudo'),
  ('pg26-p3lp-multiletramentos-educacao-midiatica-e-uso-etico-das-tecnolog', 'Multiletramentos, educação midiática e uso ético das tecnologias', 'conteudo'),
  ('pg26-p3lp-planejamento-avaliacao-inclusao-e-acessibilidade-no-ensino', 'Planejamento, avaliação, inclusão e acessibilidade no ensino', 'conteudo'),
  ('pg26-p3lp-variacao-linguistica-norma-padrao-e-preconceito-linguistico', 'Variação linguística, norma-padrão e preconceito linguístico', 'conteudo'),
  ('pg26-p3mat-educacao-matematica-numeramento-e-letramento-matematico', 'Educação matemática, numeramento e letramento matemático', 'conteudo'),
  ('pg26-p3mat-numeros-e-operacoes', 'Números e operações', 'conteudo'),
  ('pg26-p3mat-algebra-proporcionalidade-sequencias-e-funcoes', 'Álgebra, proporcionalidade, sequências e funções', 'conteudo'),
  ('pg26-p3mat-geometria-plana-e-espacial', 'Geometria plana e espacial', 'conteudo'),
  ('pg26-p3mat-grandezas-medidas-e-sistema-monetario', 'Grandezas, medidas e sistema monetário', 'conteudo'),
  ('pg26-p3mat-estatistica-e-probabilidade', 'Estatística e probabilidade', 'conteudo'),
  ('pg26-p3mat-resolucao-de-problemas-e-processos-investigativos', 'Resolução de problemas e processos investigativos', 'conteudo'),
  ('pg26-p3mat-historia-da-matematica-etnomatematica-e-praticas-sociocultur', 'História da Matemática, etnomatemática e práticas socioculturais', 'conteudo'),
  ('pg26-p3mat-jogos-materiais-manipulaveis-tecnologias-e-representacoes', 'Jogos, materiais manipuláveis, tecnologias e representações', 'conteudo'),
  ('pg26-p3mat-planejamento-e-organizacao-do-ensino-de-matematica', 'Planejamento e organização do ensino de Matemática', 'conteudo'),
  ('pg26-p3mat-avaliacao-analise-de-erros-e-acompanhamento-da-aprendizagem', 'Avaliação, análise de erros e acompanhamento da aprendizagem', 'conteudo'),
  ('pg26-p3mat-inclusao-acessibilidade-educacao-digital-e-especificidades-d', 'Inclusão, acessibilidade, educação digital e especificidades da EJA', 'conteudo')
on conflict (slug) do nothing;

update public.exams set title = 'Praia Grande 003/2026 – Professor Adjunto I (Ed. Infantil e Anos Iniciais)', vacancies = 10, salary_cents = 497464, note = 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.', options_count = 4, duration_minutes = 180, min_score_pct = 50, essay = null, structure_status = 'confirmada', template_exam_id = null, published = true where slug = 'praia-grande-2026-003-professor-adjunto-i';
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-adjunto-i'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-adjunto-i'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-adjunto-i'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-adjunto-i'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-adjunto-i'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-adj1-concepcoes-de-infancia-crianca-desenvolvimento-e-aprendizage', 'alta'),
  ('pg26-adj1-direitos-de-aprendizagem-e-campos-de-experiencias-na-educaca', 'media'),
  ('pg26-adj1-tempos-espacos-materiais-rotinas-brincadeiras-e-interacoes', 'media'),
  ('pg26-adj1-observacao-avaliacao-e-transicao-na-educacao-infantil', 'media'),
  ('pg26-adj1-alfabetizacao-letramento-e-sistema-de-escrita-alfabetica', 'alta'),
  ('pg26-adj1-oralidade-leitura-producao-escrita-generos-e-literatura-infa', 'media'),
  ('pg26-adj1-matematica-nos-anos-iniciais', 'alta'),
  ('pg26-adj1-ciencias-da-natureza-historia-geografia-arte-e-educacao-fisi', 'media'),
  ('pg26-adj1-interdisciplinaridade-projetos-e-sequencias-didaticas', 'baixa'),
  ('pg26-adj1-eja-direito-a-educacao-sujeitos-e-educacao-popular', 'alta'),
  ('pg26-adj1-eja-curriculo-praticas-sociais-metodologias-e-acesso', 'media'),
  ('pg26-adj1-planejamento-avaliacao-recuperacao-e-acompanhamento-da-apren', 'media'),
  ('pg26-adj1-educacao-especial-inclusiva-aee-e-acessibilidade-curricular', 'media'),
  ('pg26-adj1-relacao-escola-familia-e-comunidade-e-educacao-digital', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-adjunto-i'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-ciencias', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Ciências Físicas e Biológicas', b.situation, b.exam_date, b.registration_start, b.registration_end, 1, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-ciencias'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-ciencias'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-ciencias'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-ciencias'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-ciencias'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3cie-ensino-de-ciencias-nos-anos-finais-e-na-eja', 'alta'),
  ('pg26-p3cie-natureza-historia-e-filosofia-das-ciencias-e-relacoes-com-a', 'media'),
  ('pg26-p3cie-materia-substancias-misturas-e-transformacoes', 'alta'),
  ('pg26-p3cie-energia-calor-ondas-eletricidade-magnetismo-e-movimento', 'alta'),
  ('pg26-p3cie-organizacao-celular-diversidade-e-evolucao-dos-seres-vivos', 'alta'),
  ('pg26-p3cie-genetica-corpo-humano-saude-reproducao-e-sexualidade', 'media'),
  ('pg26-p3cie-ecologia-ciclos-biogeoquimicos-e-biodiversidade', 'media'),
  ('pg26-p3cie-universo-sistema-solar-e-movimentos-da-terra-e-da-lua', 'media'),
  ('pg26-p3cie-atmosfera-hidrosfera-geosfera-clima-e-dinamica-do-planeta', 'media'),
  ('pg26-p3cie-educacao-ambiental-e-sustentabilidade', 'media'),
  ('pg26-p3cie-ensino-por-investigacao-e-comunicacao-cientifica', 'alta'),
  ('pg26-p3cie-planejamento-de-atividades-praticas-e-seguranca-experimental', 'media'),
  ('pg26-p3cie-leitura-e-interpretacao-de-textos-imagens-tabelas-e-graficos', 'media'),
  ('pg26-p3cie-interdisciplinaridade-inclusao-avaliacao-e-especificidades-d', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-ciencias'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-educacao-especial-di', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Educação Especial (DI)', b.situation, b.exam_date, b.registration_start, b.registration_end, 2, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-educacao-especial-di'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-educacao-especial-di'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-educacao-especial-di'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-educacao-especial-di'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-educacao-especial-di'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3di-educacao-especial-inclusiva-fundamentos-direitos-e-enfrentam', 'alta'),
  ('pg26-p3di-deficiencia-intelectual-e-compreensao-das-necessidades-educa', 'alta'),
  ('pg26-p3di-politica-nacional-de-educacao-especial-inclusiva-e-rede-naci', 'media'),
  ('pg26-p3di-atendimento-educacional-especializado-organizacao-oferta-e-a', 'alta'),
  ('pg26-p3di-avaliacao-pedagogica-estudo-de-caso-paee-e-pei', 'media'),
  ('pg26-p3di-acessibilidade-curricular-e-recursos-de-apoio-a-aprendizagem', 'media'),
  ('pg26-p3di-estrategias-pedagogicas-e-apoios-para-estudantes-com-deficie', 'media'),
  ('pg26-p3di-alfabetizacao-numeramento-autonomia-e-participacao-social', 'media'),
  ('pg26-p3di-materiais-acessiveis-e-avaliacao-inclusiva-individualizada', 'baixa'),
  ('pg26-p3di-ensino-colaborativo-e-articulacao-com-familia-e-rede-interse', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-educacao-especial-di'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-educacao-fisica', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Educação Física', b.situation, b.exam_date, b.registration_start, b.registration_end, 2, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-educacao-fisica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-educacao-fisica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-educacao-fisica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-educacao-fisica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-educacao-fisica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3ef-fundamentos-da-educacao-fisica-escolar-e-cultura-corporal-de', 'alta'),
  ('pg26-p3ef-corpo-movimento-ludicidade-expressao-e-aprendizagem', 'alta'),
  ('pg26-p3ef-educacao-fisica-na-educacao-infantil', 'media'),
  ('pg26-p3ef-brincadeiras-jogos-e-esportes-no-ensino-fundamental-e-na-eja', 'alta'),
  ('pg26-p3ef-ginasticas-dancas-lutas-e-praticas-corporais-de-aventura-e-c', 'media'),
  ('pg26-p3ef-corpo-atividade-fisica-saude-lazer-e-qualidade-de-vida', 'media'),
  ('pg26-p3ef-esporte-escolar-participacao-cooperacao-e-competicao', 'media'),
  ('pg26-p3ef-planejamento-metodologias-organizacao-e-avaliacao', 'alta'),
  ('pg26-p3ef-inclusao-acessibilidade-e-adaptacao-das-praticas-para-estuda', 'alta'),
  ('pg26-p3ef-seguranca-e-prevencao-de-acidentes-nas-praticas-corporais', 'baixa'),
  ('pg26-p3ef-interdisciplinaridade-etica-convivencia-e-diversidade-cultur', 'media'),
  ('pg26-p3ef-uso-critico-e-pedagogico-de-recursos-digitais-na-educacao-fi', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-educacao-fisica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-geografia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Geografia', b.situation, b.exam_date, b.registration_start, b.registration_end, 1, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-geografia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-geografia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-geografia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-geografia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-geografia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3geo-educacao-geografica-conceitos-e-raciocinio-geografico', 'alta'),
  ('pg26-p3geo-cartografia-e-geotecnologias', 'alta'),
  ('pg26-p3geo-elementos-e-dinamicas-da-geografia-fisica', 'alta'),
  ('pg26-p3geo-riscos-mudancas-climaticas-e-sustentabilidade', 'media'),
  ('pg26-p3geo-populacao-migracoes-e-urbanizacao', 'alta'),
  ('pg26-p3geo-economia-globalizacao-e-desigualdades-socioespaciais', 'media'),
  ('pg26-p3geo-brasil-estado-de-sao-paulo-e-baixada-santista', 'media'),
  ('pg26-p3geo-metodologias-e-praticas-de-ensino-de-geografia', 'media'),
  ('pg26-p3geo-inclusao-avaliacao-e-tecnologias-no-ensino-de-geografia', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-geografia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-historia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · História', b.situation, b.exam_date, b.registration_start, b.registration_end, 1, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-historia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-historia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-historia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-historia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-historia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3his-ensino-de-historia-nos-anos-finais-e-na-eja', 'alta'),
  ('pg26-p3his-conhecimento-historico-conceitos-fontes-e-relacoes-temporais', 'alta'),
  ('pg26-p3his-historia-antiga-medieval-moderna-e-contemporanea', 'media'),
  ('pg26-p3his-historia-da-africa-diasporas-e-culturas-afro-brasileiras', 'media'),
  ('pg26-p3his-historia-e-culturas-dos-povos-indigenas', 'media'),
  ('pg26-p3his-historia-do-brasil-da-colonizacao-as-transformacoes-contempo', 'alta'),
  ('pg26-p3his-historia-local-e-regional-praia-grande-baixada-santista-e-sa', 'media'),
  ('pg26-p3his-direitos-humanos-diversidade-e-grupos-historicamente-silenci', 'media'),
  ('pg26-p3his-investigacao-historica-e-uso-de-diferentes-fontes-e-recursos', 'media'),
  ('pg26-p3his-narrativas-argumentacao-interdisciplinaridade-inclusao-e-ava', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-historia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-arte', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Educação Artística', b.situation, b.exam_date, b.registration_start, b.registration_end, 1, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-arte'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-arte'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-arte'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-arte'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-arte'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3art-arte-como-conhecimento-linguagem-e-producao-cultural', 'alta'),
  ('pg26-p3art-linguagens-artisticas-elementos-e-processos-de-criacao', 'alta'),
  ('pg26-p3art-historia-da-arte-e-manifestacoes-artisticas-em-diferentes-cu', 'alta'),
  ('pg26-p3art-cultura-visual-leitura-de-imagens-e-patrimonio-cultural', 'media'),
  ('pg26-p3art-criacao-fruicao-reflexao-e-mediacao-cultural', 'media'),
  ('pg26-p3art-ensino-de-arte-planejamento-e-avaliacao', 'alta'),
  ('pg26-p3art-abordagem-triangular-e-praticas-contemporaneas', 'media'),
  ('pg26-p3art-inclusao-acessibilidade-e-adaptacao-de-materiais', 'media'),
  ('pg26-p3art-tecnologias-digitais-e-producao-multimodal-em-arte', 'media'),
  ('pg26-p3art-direitos-autorais-uso-etico-de-imagens-e-diversidade-cultura', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-arte'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-ingles', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Inglês', b.situation, b.exam_date, b.registration_start, b.registration_end, 1, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-ingles'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-ingles'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-ingles'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-ingles'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-ingles'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3ing-ingles-como-lingua-franca-e-diversidade-linguistica', 'media'),
  ('pg26-p3ing-letramentos-multiletramentos-e-letramento-critico', 'alta'),
  ('pg26-p3ing-compreensao-de-textos-e-construcao-de-sentidos', 'alta'),
  ('pg26-p3ing-generos-textuais-e-situacoes-comunicativas', 'media'),
  ('pg26-p3ing-producao-e-interacao-oral-e-escrita', 'alta'),
  ('pg26-p3ing-vocabulario-semantica-e-pronuncia', 'media'),
  ('pg26-p3ing-morfossintaxe-da-lingua-inglesa-em-contexto', 'alta'),
  ('pg26-p3ing-abordagens-comunicativas-ensino-por-tarefas-generos-e-projet', 'media'),
  ('pg26-p3ing-planejamento-materiais-didaticos-e-avaliacao', 'media'),
  ('pg26-p3ing-literatura-e-manifestacoes-culturais-de-paises-e-comunidades', 'media'),
  ('pg26-p3ing-recursos-digitais-educacao-midiatica-inclusao-e-acessibilida', 'media'),
  ('pg26-p3ing-especificidades-da-educacao-de-jovens-e-adultos', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-ingles'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-lingua-portuguesa', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Língua Portuguesa', b.situation, b.exam_date, b.registration_start, b.registration_end, 2, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-lingua-portuguesa'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-lingua-portuguesa'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-lingua-portuguesa'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-lingua-portuguesa'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-lingua-portuguesa'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3lp-concepcoes-de-linguagem-lingua-texto-discurso-e-gramatica', 'alta'),
  ('pg26-p3lp-alfabetizacao-letramento-e-ensino-de-lingua-portuguesa-na-ej', 'media'),
  ('pg26-p3lp-praticas-de-linguagem-e-estrategias-de-leitura', 'alta'),
  ('pg26-p3lp-generos-campos-de-atuacao-e-situacoes-comunicativas', 'media'),
  ('pg26-p3lp-producao-textual-e-etapas-do-processo-de-escrita', 'alta'),
  ('pg26-p3lp-textualidade-coesao-coerencia-e-progressao-tematica', 'alta'),
  ('pg26-p3lp-fonetica-fonologia-ortografia-e-acentuacao', 'media'),
  ('pg26-p3lp-morfologia-formacao-de-palavras-e-classes-gramaticais', 'media'),
  ('pg26-p3lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-p3lp-concordancia-regencia-crase-colocacao-pronominal-e-pontuacao', 'media'),
  ('pg26-p3lp-semantica-pragmatica-e-efeitos-de-sentido', 'media'),
  ('pg26-p3lp-literaturas-de-lingua-portuguesa-e-formacao-do-leitor', 'media'),
  ('pg26-p3lp-multiletramentos-educacao-midiatica-e-uso-etico-das-tecnolog', 'media'),
  ('pg26-p3lp-planejamento-avaliacao-inclusao-e-acessibilidade-no-ensino', 'baixa'),
  ('pg26-p3lp-variacao-linguistica-norma-padrao-e-preconceito-linguistico', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-lingua-portuguesa'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'praia-grande-2026-003-professor-iii-matematica', b.organization_id, b.board_id, b.position_id, b.edital_number, 'Praia Grande 003/2026 – Professor III · Matemática', b.situation, b.exam_date, b.registration_start, b.registration_end, 2, 657349, b.official_url, 4, 180, 50, null, true, 'confirmada', 'Estrutura conferida no edital 003/2026 (IBAM) e na retificação de 13/11/2026: 40 questões de 4 alternativas, 100 pontos, 3 horas. Para passar: 50% dos pontos e não zerar nenhuma matéria. A data da prova sai no edital de convocação (previsto para 15/01/2027). Pode se inscrever em Adjunto I e em um Professor III.'
from public.exams b where b.slug = 'praia-grande-2026-003-professor-adjunto-i'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Língua Portuguesa', 10, 1, 1 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-matematica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Língua Portuguesa');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-lp-leitura-e-interpretacao-de-textos', 'alta'),
  ('pg26-lp-coesao-coerencia-e-progressao-textual', 'alta'),
  ('pg26-lp-sentido-das-palavras-e-efeitos-de-sentido', 'media'),
  ('pg26-lp-variacao-linguistica-norma-padrao-e-adequacao', 'media'),
  ('pg26-lp-ortografia-acentuacao-e-pontuacao', 'media'),
  ('pg26-lp-classes-de-palavras-formacao-e-flexao', 'media'),
  ('pg26-lp-pronomes-e-colocacao-pronominal', 'media'),
  ('pg26-lp-sintaxe-da-oracao-e-do-periodo', 'alta'),
  ('pg26-lp-concordancia-regencia-e-crase', 'media'),
  ('pg26-lp-reescrita-e-equivalencia-de-sentido', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-matematica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Língua Portuguesa'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Pedagógicos e Legislação de Ensino', 10, 3, 2 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-matematica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Pedagógicos e Legislação de Ensino');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-ped-educacao-como-direito-social-e-funcao-da-escola-publica', 'alta'),
  ('pg26-ped-concepcoes-de-educacao-escola-curriculo-conhecimento-ensino', 'media'),
  ('pg26-ped-piaget-vigotski-e-wallon-desenvolvimento-e-aprendizagem', 'alta'),
  ('pg26-ped-didatica-planejamento-e-organizacao-do-trabalho-docente', 'alta'),
  ('pg26-ped-curriculo-interdisciplinaridade-e-temas-contemporaneos-trans', 'media'),
  ('pg26-ped-computacao-na-educacao-basica-complemento-a-bncc', 'media'),
  ('pg26-ped-projeto-politico-pedagogico-e-gestao-democratica', 'alta'),
  ('pg26-ped-metodologias-de-ensino-metodologias-ativas-e-praticas-invest', 'media'),
  ('pg26-ped-educacao-inclusiva-equidade-e-acessibilidade-curricular', 'alta'),
  ('pg26-ped-educacao-para-as-relacoes-etnico-raciais-e-combate-as-discri', 'media'),
  ('pg26-ped-avaliacao-recuperacao-e-acompanhamento-das-aprendizagens', 'alta'),
  ('pg26-ped-convivencia-escolar-cultura-de-paz-e-prevencao-de-violencias', 'media'),
  ('pg26-ped-saberes-docentes-formacao-continuada-e-etica-profissional', 'media'),
  ('pg26-ped-educacao-digital-letramento-e-cidadania-digital', 'media'),
  ('pg26-ped-uso-seguro-e-pedagogico-das-tecnologias-no-ambiente-escolar', 'media'),
  ('pg26-ped-base-nacional-comum-curricular-bncc', 'alta'),
  ('pg26-ped-curriculo-paulista-educacao-infantil-e-ensino-fundamental', 'media'),
  ('pg26-ped-curriculo-da-educacao-basica-do-municipio-de-praia-grande', 'media'),
  ('pg26-leg-ldb-lei-9-394-1996-arts-1-a-14-21-a-34-37-a-38-58-a-67-arts', 'alta'),
  ('pg26-leg-eca-lei-8-069-1990-arts-4-a-6-15-a-18-b-53-a-59-e-70-a-70-b', 'alta'),
  ('pg26-leg-plano-nacional-de-educacao-lei-15-388-2026', 'alta'),
  ('pg26-leg-politica-nacional-de-educacao-especial-inclusiva-decreto-12', 'alta'),
  ('pg26-leg-regulamentacao-da-politica-nacional-de-educacao-especial-inc', 'media'),
  ('pg26-leg-direitos-da-pessoa-com-transtorno-do-espectro-autista-lei-12', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-dia-nacional-da-conscie', 'media'),
  ('pg26-leg-historia-e-cultura-afro-brasileira-e-indigena-lei-11-645-200', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-das-relacoes-etnico-raciais-resol', 'media'),
  ('pg26-leg-politica-nacional-de-equidade-e-educacao-escolar-quilombola', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-indigena-resolucao-cne-ce', 'media'),
  ('pg26-leg-diretrizes-para-a-educacao-escolar-quilombola-resolucao-cne', 'media'),
  ('pg26-leg-qualidade-e-equidade-para-a-educacao-infantil-resolucao-cne', 'media'),
  ('pg26-leg-diretrizes-operacionais-para-a-eja-resolucao-cne-ceb-3-2025', 'media'),
  ('pg26-leg-politica-nacional-de-educacao-digital-lei-14-533-2023', 'alta'),
  ('pg26-leg-normas-sobre-computacao-na-educacao-basica-resolucao-cne-ceb', 'media'),
  ('pg26-leg-uso-de-aparelhos-eletronicos-pessoais-nas-escolas-lei-15-100', 'media'),
  ('pg26-leg-regulamentacao-da-lei-15-100-2025-decreto-12-385-2025', 'baixa'),
  ('pg26-leg-dispositivos-digitais-e-educacao-digital-e-midiatica-resoluc', 'media'),
  ('pg26-leg-estatuto-digital-da-crianca-e-do-adolescente-lei-15-211-2025', 'media'),
  ('pg26-leg-direitos-da-crianca-e-do-adolescente-no-ambiente-digital-dec', 'baixa'),
  ('pg26-leg-protecao-de-dados-de-criancas-e-adolescentes-lgpd-lei-13-709', 'media'),
  ('pg26-leg-protecao-contra-violencia-em-estabelecimentos-educacionais-l', 'media'),
  ('pg26-leg-plano-de-carreira-e-estatuto-do-magisterio-de-praia-grande-l', 'media'),
  ('pg26-leg-constituicao-federal-de-1988-art-37-arts-205-a-214-e-227', 'alta'),
  ('pg26-leg-lei-brasileira-de-inclusao-lei-13-146-2015-arts-27-a-30', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-matematica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Pedagógicos e Legislação de Ensino'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos Específicos', 20, 3, 3 from public.exams e where e.slug = 'praia-grande-2026-003-professor-iii-matematica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos Específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('pg26-p3mat-educacao-matematica-numeramento-e-letramento-matematico', 'alta'),
  ('pg26-p3mat-numeros-e-operacoes', 'alta'),
  ('pg26-p3mat-algebra-proporcionalidade-sequencias-e-funcoes', 'alta'),
  ('pg26-p3mat-geometria-plana-e-espacial', 'alta'),
  ('pg26-p3mat-grandezas-medidas-e-sistema-monetario', 'media'),
  ('pg26-p3mat-estatistica-e-probabilidade', 'alta'),
  ('pg26-p3mat-resolucao-de-problemas-e-processos-investigativos', 'media'),
  ('pg26-p3mat-historia-da-matematica-etnomatematica-e-praticas-sociocultur', 'media'),
  ('pg26-p3mat-jogos-materiais-manipulaveis-tecnologias-e-representacoes', 'media'),
  ('pg26-p3mat-planejamento-e-organizacao-do-ensino-de-matematica', 'media'),
  ('pg26-p3mat-avaliacao-analise-de-erros-e-acompanhamento-da-aprendizagem', 'media'),
  ('pg26-p3mat-inclusao-acessibilidade-educacao-digital-e-especificidades-d', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'praia-grande-2026-003-professor-iii-matematica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos Específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

-- ===== SEDUC-SP – Concurso Público PEFM, Edital 01/2026 (FGV) – Professor de Ensino Fundamental e Médio =====
-- Fonte: https://conhecimento.fgv.br/sites/default/files/concursos/edital_pefm_2027_retificado_02-25.11.2026.pdf
insert into public.topics (slug, title, kind) values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'Planejamento e organização do trabalho pedagógico', 'conteudo'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'Gestão do tempo e do espaço pedagógico', 'conteudo'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'Condução do ensino e engajamento dos estudantes', 'conteudo'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'Metodologias ativas, participação e colaboração', 'conteudo'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'Mediação de conflitos e gestão do comportamento', 'conteudo'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'Ambiente de aprendizagem, respeito e cooperação', 'conteudo'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'Comunicação, orientação e intervenção docente', 'conteudo'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'Avaliação e acompanhamento da aprendizagem', 'conteudo'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'Inclusão, diversidade e adequação das práticas pedagógicas', 'conteudo'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'Cognição, memória e prática em Willingham', 'autor_obra'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'Técnicas de planejamento, participação e gestão da sala em Lemov', 'autor_obra'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'Articulação entre planejamento, currículo, ensino e avaliação', 'conteudo'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'Gestão da sala de aula, normas, tempo e motivação em Weinstein e Novodvorsky', 'autor_obra'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'Planejamento reverso e avaliação em Wiggins e McTighe', 'autor_obra'),
  ('seduc26-cie-misturas-propriedades-dos-materiais-estados-fisicos-e-modelo', 'Misturas, propriedades dos materiais, estados físicos e modelo de partículas', 'conteudo'),
  ('seduc26-cie-transformacoes-fisicas-e-quimicas-e-materiais-sinteticos', 'Transformações físicas e químicas e materiais sintéticos', 'conteudo'),
  ('seduc26-cie-modelos-atomicos-e-estrutura-da-materia', 'Modelos atômicos e estrutura da matéria', 'conteudo'),
  ('seduc26-cie-equacoes-quimicas-balanceamento-e-leis-ponderais', 'Equações químicas, balanceamento e leis ponderais', 'conteudo'),
  ('seduc26-cie-calor-temperatura-e-propagacao-do-calor', 'Calor, temperatura e propagação do calor', 'conteudo'),
  ('seduc26-cie-maquinas-simples-maquinas-termicas-e-combustiveis', 'Máquinas simples, máquinas térmicas e combustíveis', 'conteudo'),
  ('seduc26-cie-energia-circuitos-eletricos-e-consumo-consciente', 'Energia, circuitos elétricos e consumo consciente', 'conteudo'),
  ('seduc26-cie-radiacoes-eletromagneticas-aplicacoes-beneficios-e-riscos', 'Radiações eletromagnéticas, aplicações, benefícios e riscos', 'conteudo'),
  ('seduc26-cie-celulas-e-niveis-de-organizacao-biologica', 'Células e níveis de organização biológica', 'conteudo'),
  ('seduc26-cie-anatomia-fisiologia-e-integracao-dos-sistemas-do-corpo-human', 'Anatomia, fisiologia e integração dos sistemas do corpo humano', 'conteudo'),
  ('seduc26-cie-nutricao-saude-e-prevencao-de-doencas', 'Nutrição, saúde e prevenção de doenças', 'conteudo'),
  ('seduc26-cie-reproducao-sexualidade-e-saude-sexual-e-reprodutiva', 'Reprodução, sexualidade e saúde sexual e reprodutiva', 'conteudo'),
  ('seduc26-cie-hereditariedade-e-evolucao', 'Hereditariedade e evolução', 'conteudo'),
  ('seduc26-cie-ecossistemas-relacoes-ecologicas-e-biodiversidade', 'Ecossistemas, relações ecológicas e biodiversidade', 'conteudo'),
  ('seduc26-cie-impactos-ambientais-sustentabilidade-e-alteracoes-climaticas', 'Impactos ambientais, sustentabilidade e alterações climáticas', 'conteudo'),
  ('seduc26-cie-terra-movimentos-fases-da-lua-e-estacoes-do-ano', 'Terra, movimentos, fases da Lua e estações do ano', 'conteudo'),
  ('seduc26-cie-sistema-solar-e-universo', 'Sistema Solar e Universo', 'conteudo'),
  ('seduc26-cie-tempo-atmosferico-clima-e-variaveis-meteorologicas', 'Tempo atmosférico, clima e variáveis meteorológicas', 'conteudo'),
  ('seduc26-ef-esportes-paralimpicos-e-inclusao-de-pessoas-com-deficiencia', 'Esportes paralímpicos e inclusão de pessoas com deficiência', 'conteudo'),
  ('seduc26-ef-esportes-pouco-praticados-no-brasil', 'Esportes pouco praticados no Brasil', 'conteudo'),
  ('seduc26-ef-transformacoes-do-esporte-midia-e-industria-cultural', 'Transformações do esporte, mídia e indústria cultural', 'conteudo'),
  ('seduc26-ef-jogos-e-brincadeiras-populares-e-tradicionais', 'Jogos e brincadeiras populares e tradicionais', 'conteudo'),
  ('seduc26-ef-jogos-de-tabuleiro-jogos-eletronicos-e-cultura-digital', 'Jogos de tabuleiro, jogos eletrônicos e cultura digital', 'conteudo'),
  ('seduc26-ef-lutas-do-brasil-e-do-mundo', 'Lutas do Brasil e do mundo', 'conteudo'),
  ('seduc26-ef-dancas-urbanas-e-dancas-de-salao', 'Danças urbanas e danças de salão', 'conteudo'),
  ('seduc26-ef-identidade-cultural-diversidade-e-preconceitos-nas-praticas', 'Identidade cultural, diversidade e preconceitos nas práticas corporais', 'conteudo'),
  ('seduc26-ef-ginasticas-de-condicionamento-conscientizacao-corporal-e-par', 'Ginásticas de condicionamento, conscientização corporal e para todos', 'conteudo'),
  ('seduc26-ef-capacidades-fisicas-e-praticas-corporais', 'Capacidades físicas e práticas corporais', 'conteudo'),
  ('seduc26-ef-praticas-corporais-de-aventura-e-seguranca', 'Práticas corporais de aventura e segurança', 'conteudo'),
  ('seduc26-ef-aventura-lazer-espacos-e-acesso-as-praticas-corporais', 'Aventura, lazer, espaços e acesso às práticas corporais', 'conteudo'),
  ('seduc26-ef-atividade-fisica-exercicio-aptidao-fisica-e-sedentarismo', 'Atividade física, exercício, aptidão física e sedentarismo', 'conteudo'),
  ('seduc26-ef-treinamento-fisico-e-adaptacoes-do-organismo-ao-exercicio', 'Treinamento físico e adaptações do organismo ao exercício', 'conteudo'),
  ('seduc26-ef-composicao-corporal-imagem-corporal-e-padroes-de-beleza', 'Composição corporal, imagem corporal e padrões de beleza', 'conteudo'),
  ('seduc26-ef-atividade-fisica-qualidade-de-vida-e-prevencao-de-doencas', 'Atividade física, qualidade de vida e prevenção de doenças', 'conteudo'),
  ('seduc26-ef-saude-coletiva-e-fatores-sociais-culturais-e-ambientais', 'Saúde coletiva e fatores sociais, culturais e ambientais', 'conteudo'),
  ('seduc26-ef-modalidades-e-classificacao-dos-esportes', 'Modalidades e classificação dos esportes', 'conteudo'),
  ('seduc26-fis-cinematica', 'Cinemática', 'conteudo'),
  ('seduc26-fis-dinamica-trabalho-e-energia', 'Dinâmica, trabalho e energia', 'conteudo'),
  ('seduc26-fis-hidrostatica-e-hidrodinamica', 'Hidrostática e hidrodinâmica', 'conteudo'),
  ('seduc26-fis-gravitacao-universal-e-leis-de-kepler', 'Gravitação universal e leis de Kepler', 'conteudo'),
  ('seduc26-fis-astronomia-e-evolucao-do-universo', 'Astronomia e evolução do Universo', 'conteudo'),
  ('seduc26-fis-termologia', 'Termologia', 'conteudo'),
  ('seduc26-fis-termodinamica-e-maquinas-termicas', 'Termodinâmica e máquinas térmicas', 'conteudo'),
  ('seduc26-fis-ondulatoria', 'Ondulatória', 'conteudo'),
  ('seduc26-fis-acustica', 'Acústica', 'conteudo'),
  ('seduc26-fis-optica-geometrica', 'Óptica geométrica', 'conteudo'),
  ('seduc26-fis-eletrostatica', 'Eletrostática', 'conteudo'),
  ('seduc26-fis-eletrodinamica-e-circuitos-eletricos', 'Eletrodinâmica e circuitos elétricos', 'conteudo'),
  ('seduc26-fis-magnetismo', 'Magnetismo', 'conteudo'),
  ('seduc26-fis-eletromagnetismo-e-aplicacoes', 'Eletromagnetismo e aplicações', 'conteudo'),
  ('seduc26-fis-fisica-quantica', 'Física quântica', 'conteudo'),
  ('seduc26-geo-cartografia-orientacao-coordenadas-escalas-e-mapas-tematicos', 'Cartografia, orientação, coordenadas, escalas e mapas temáticos', 'conteudo'),
  ('seduc26-geo-leitura-e-interpretacao-de-representacoes-espaciais', 'Leitura e interpretação de representações espaciais', 'conteudo'),
  ('seduc26-geo-diversidade-regional-e-desigualdades-socioespaciais-no-brasi', 'Diversidade regional e desigualdades socioespaciais no Brasil', 'conteudo'),
  ('seduc26-geo-populacao-brasileira-indicadores-demograficos-e-migracoes', 'População brasileira, indicadores demográficos e migrações', 'conteudo'),
  ('seduc26-geo-urbanizacao-redes-urbanas-e-problemas-socioambientais', 'Urbanização, redes urbanas e problemas socioambientais', 'conteudo'),
  ('seduc26-geo-espaco-agrario-brasileiro-e-transformacoes-no-campo', 'Espaço agrário brasileiro e transformações no campo', 'conteudo'),
  ('seduc26-geo-atividades-economicas-e-organizacao-do-espaco-geografico', 'Atividades econômicas e organização do espaço geográfico', 'conteudo'),
  ('seduc26-geo-demografia-mundial-transicao-demografica-e-piramides-etarias', 'Demografia mundial, transição demográfica e pirâmides etárias', 'conteudo'),
  ('seduc26-geo-migracoes-deslocamentos-forcados-e-refugiados', 'Migrações, deslocamentos forçados e refugiados', 'conteudo'),
  ('seduc26-geo-geopolitica-contemporanea-disputas-territoriais-e-conflitos', 'Geopolítica contemporânea, disputas territoriais e conflitos', 'conteudo'),
  ('seduc26-geo-conceitos-geograficos-e-producao-do-espaco', 'Conceitos geográficos e produção do espaço', 'conteudo'),
  ('seduc26-geo-estrutura-terrestre-relevo-clima-e-mudancas-climaticas', 'Estrutura terrestre, relevo, clima e mudanças climáticas', 'conteudo'),
  ('seduc26-geo-hidrosfera-recursos-naturais-biomas-e-sustentabilidade', 'Hidrosfera, recursos naturais, biomas e sustentabilidade', 'conteudo'),
  ('seduc26-geo-formacao-territorial-e-regionalizacao-do-brasil', 'Formação territorial e regionalização do Brasil', 'conteudo'),
  ('seduc26-geo-capitalismo-globalizacao-economia-global-e-blocos-economicos', 'Capitalismo, globalização, economia global e blocos econômicos', 'conteudo'),
  ('seduc26-geo-industrializacao-industria-4-0-e-desigualdades-de-desenvolvi', 'Industrialização, indústria 4.0 e desigualdades de desenvolvimento', 'conteudo'),
  ('seduc26-geo-estado-nacao-territorio-soberania-e-relacoes-internacionais', 'Estado, nação, território, soberania e relações internacionais', 'conteudo'),
  ('seduc26-ing-vocabulario-para-interacao-apresentacoes-rotinas-lazer-e-pla', 'Vocabulário para interação, apresentações, rotinas, lazer e planos', 'conteudo'),
  ('seduc26-ing-compreensao-e-producao-oral-e-escrita-em-situacoes-comunicat', 'Compreensão e produção oral e escrita em situações comunicativas', 'conteudo'),
  ('seduc26-ing-pronomes-pessoais-e-possessivos-genitivo-e-verbo-to-be', 'Pronomes pessoais e possessivos, genitivo e verbo to be', 'conteudo'),
  ('seduc26-ing-presente-simples-auxiliares-do-e-does-e-adverbios-de-frequen', 'Presente simples, auxiliares do e does e advérbios de frequência', 'conteudo'),
  ('seduc26-ing-there-is-e-there-are-e-preposicoes-de-tempo-e-lugar', 'There is e there are e preposições de tempo e lugar', 'conteudo'),
  ('seduc26-ing-passado-simples-verbos-perguntas-e-negativas', 'Passado simples: verbos, perguntas e negativas', 'conteudo'),
  ('seduc26-ing-futuro-com-will-e-going-to-e-verbos-modais', 'Futuro com will e going to e verbos modais', 'conteudo'),
  ('seduc26-ing-comparativos-superlativos-e-substantivos-contaveis-e-inconta', 'Comparativos, superlativos e substantivos contáveis e incontáveis', 'conteudo'),
  ('seduc26-ing-prefixos-e-sufixos-na-formacao-de-palavras', 'Prefixos e sufixos na formação de palavras', 'conteudo'),
  ('seduc26-ing-pronomes-relativos-e-oracoes-condicionais', 'Pronomes relativos e orações condicionais', 'conteudo'),
  ('seduc26-ing-generos-e-tipos-de-textos-para-leitura-e-compreensao', 'Gêneros e tipos de textos para leitura e compreensão', 'conteudo'),
  ('seduc26-ing-estrategias-de-leitura-inferencia-skimming-e-scanning', 'Estratégias de leitura: inferência, skimming e scanning', 'conteudo'),
  ('seduc26-ing-finalidade-publico-contexto-e-organizacao-textual-fato-e-opi', 'Finalidade, público, contexto e organização textual; fato e opinião', 'conteudo'),
  ('seduc26-ing-planejamento-producao-revisao-e-edicao-de-textos', 'Planejamento, produção, revisão e edição de textos', 'conteudo'),
  ('seduc26-ing-producao-de-relatos-descricoes-narrativas-biografias-e-texto', 'Produção de relatos, descrições, narrativas, biografias e textos informativos', 'conteudo'),
  ('seduc26-ing-textos-digitais-e-multimodais', 'Textos digitais e multimodais', 'conteudo'),
  ('seduc26-ing-lingua-inglesa-diversidade-cultural-identidade-e-contextos-s', 'Língua inglesa, diversidade cultural, identidade e contextos sociais', 'conteudo'),
  ('seduc26-ing-argumentacao-persuasao-e-analise-critica-da-midia', 'Argumentação, persuasão e análise crítica da mídia', 'conteudo'),
  ('seduc26-lp-generos-discursivos-e-campos-de-atuacao', 'Gêneros discursivos e campos de atuação', 'conteudo'),
  ('seduc26-lp-construcao-de-sentidos-explicitos-e-implicitos', 'Construção de sentidos explícitos e implícitos', 'conteudo'),
  ('seduc26-lp-linguagem-verbal-e-nao-verbal-em-textos-multissemioticos', 'Linguagem verbal e não verbal em textos multissemióticos', 'conteudo'),
  ('seduc26-lp-coesao-e-coerencia-textual', 'Coesão e coerência textual', 'conteudo'),
  ('seduc26-lp-modalizacao-e-estrategias-argumentativas', 'Modalização e estratégias argumentativas', 'conteudo'),
  ('seduc26-lp-intertextualidade-citacao-alusao-e-parodia', 'Intertextualidade: citação, alusão e paródia', 'conteudo'),
  ('seduc26-lp-variacao-linguistica-e-adequacao-aos-contextos-de-uso', 'Variação linguística e adequação aos contextos de uso', 'conteudo'),
  ('seduc26-lp-figuras-de-linguagem-e-pontuacao', 'Figuras de linguagem e pontuação', 'conteudo'),
  ('seduc26-lp-funcoes-sintaticas-e-periodo-composto', 'Funções sintáticas e período composto', 'conteudo'),
  ('seduc26-lp-regencia-verbal-e-nominal-e-uso-da-crase', 'Regência verbal e nominal e uso da crase', 'conteudo'),
  ('seduc26-lp-ortografia-oficial-e-acentuacao-grafica', 'Ortografia oficial e acentuação gráfica', 'conteudo'),
  ('seduc26-lp-concordancia-verbal-e-nominal-e-colocacao-pronominal', 'Concordância verbal e nominal e colocação pronominal', 'conteudo'),
  ('seduc26-lp-generos-literarios-e-literatura-como-pratica-social', 'Gêneros literários e literatura como prática social', 'conteudo'),
  ('seduc26-lp-texto-literario-contexto-historico-e-movimentos-culturais', 'Texto literário, contexto histórico e movimentos culturais', 'conteudo'),
  ('seduc26-lp-construcao-literaria-e-dialogos-com-outras-manifestacoes-cul', 'Construção literária e diálogos com outras manifestações culturais', 'conteudo'),
  ('seduc26-lp-producao-de-textos-de-diferentes-generos-discursivos', 'Produção de textos de diferentes gêneros discursivos', 'conteudo'),
  ('seduc26-lp-planejamento-revisao-reescrita-e-adequacao-textual', 'Planejamento, revisão, reescrita e adequação textual', 'conteudo'),
  ('seduc26-mat-conjuntos-numericos-reais', 'Conjuntos numéricos reais', 'conteudo'),
  ('seduc26-mat-fracoes-porcentagem-potenciacao-radiciacao-e-notacao-cientif', 'Frações, porcentagem, potenciação, radiciação e notação científica', 'conteudo'),
  ('seduc26-mat-grandezas-diretamente-e-inversamente-proporcionais', 'Grandezas diretamente e inversamente proporcionais', 'conteudo'),
  ('seduc26-mat-expressoes-algebricas-e-equacoes-polinomiais', 'Expressões algébricas e equações polinomiais', 'conteudo'),
  ('seduc26-mat-sistemas-de-equacoes-lineares', 'Sistemas de equações lineares', 'conteudo'),
  ('seduc26-mat-funcoes-polinomiais-exponenciais-logaritmicas-e-trigonometri', 'Funções polinomiais, exponenciais, logarítmicas e trigonométricas', 'conteudo'),
  ('seduc26-mat-sequencias-numericas-padroes-e-regularidades', 'Sequências numéricas, padrões e regularidades', 'conteudo'),
  ('seduc26-mat-grandezas-e-medidas', 'Grandezas e medidas', 'conteudo'),
  ('seduc26-mat-figuras-geometricas-planas-area-e-perimetro', 'Figuras geométricas planas, área e perímetro', 'conteudo'),
  ('seduc26-mat-semelhanca-de-triangulos-teorema-de-pitagoras-e-trigonometri', 'Semelhança de triângulos, Teorema de Pitágoras e trigonometria', 'conteudo'),
  ('seduc26-mat-geometria-espacial-prismas-piramides-cilindros-e-cones', 'Geometria espacial: prismas, pirâmides, cilindros e cones', 'conteudo'),
  ('seduc26-mat-analise-combinatoria', 'Análise combinatória', 'conteudo'),
  ('seduc26-mat-probabilidade', 'Probabilidade', 'conteudo'),
  ('seduc26-mat-estatistica-graficos-tabelas-e-medidas', 'Estatística: gráficos, tabelas e medidas', 'conteudo'),
  ('seduc26-qui-funcoes-inorganicas', 'Funções inorgânicas', 'conteudo'),
  ('seduc26-qui-solucoes-equilibrio-quimico-e-propriedades-coligativas', 'Soluções, equilíbrio químico e propriedades coligativas', 'conteudo'),
  ('seduc26-qui-termodinamica-quimica', 'Termodinâmica química', 'conteudo'),
  ('seduc26-qui-cinetica-quimica', 'Cinética química', 'conteudo'),
  ('seduc26-qui-eletroquimica', 'Eletroquímica', 'conteudo'),
  ('seduc26-qui-nomenclatura-cadeias-grupos-e-propriedades-dos-compostos-org', 'Nomenclatura, cadeias, grupos e propriedades dos compostos orgânicos', 'conteudo'),
  ('seduc26-qui-reacoes-estereoquimica-sintese-organica-e-polimeros', 'Reações, estereoquímica, síntese orgânica e polímeros', 'conteudo'),
  ('seduc26-qui-quimica-ambiental-e-ecotoxicologia', 'Química ambiental e ecotoxicologia', 'conteudo'),
  ('seduc26-qui-quimica-nuclear-radioisotopos-e-decaimento-radioativo', 'Química nuclear, radioisótopos e decaimento radioativo', 'conteudo'),
  ('seduc26-qui-estrutura-e-funcao-de-biomoleculas', 'Estrutura e função de biomoléculas', 'conteudo'),
  ('seduc26-qui-estrutura-atomica-e-ligacoes-quimicas', 'Estrutura atômica e ligações químicas', 'conteudo'),
  ('seduc26-qui-transformacoes-quimicas-e-estequiometria', 'Transformações químicas e estequiometria', 'conteudo'),
  ('seduc26-qui-quimica-analitica-qualitativa-e-quantitativa-e-metodos-class', 'Química analítica qualitativa e quantitativa e métodos clássicos', 'conteudo'),
  ('seduc26-arte-elementos-da-linguagem-visual-e-relacoes-compositivas', 'Elementos da linguagem visual e relações compositivas', 'conteudo'),
  ('seduc26-arte-praticas-e-materialidades-bidimensionais-e-tridimensionais', 'Práticas e materialidades bidimensionais e tridimensionais', 'conteudo'),
  ('seduc26-arte-procedimentos-contemporaneos-intervencoes-espaciais-e-cultur', 'Procedimentos contemporâneos, intervenções espaciais e cultura digital', 'conteudo'),
  ('seduc26-arte-curadoria-expografia-e-mediacao-cultural', 'Curadoria, expografia e mediação cultural', 'conteudo'),
  ('seduc26-arte-movimento-consciencia-corporal-e-composicao-coreografica', 'Movimento, consciência corporal e composição coreográfica', 'conteudo'),
  ('seduc26-arte-dancas-tradicionais-e-populares-e-matrizes-culturais', 'Danças tradicionais e populares e matrizes culturais', 'conteudo'),
  ('seduc26-arte-dancas-contemporaneas-urbanas-e-cultura-juvenil', 'Danças contemporâneas, urbanas e cultura juvenil', 'conteudo'),
  ('seduc26-arte-parametros-do-som-elementos-musicais-e-paisagens-sonoras', 'Parâmetros do som, elementos musicais e paisagens sonoras', 'conteudo'),
  ('seduc26-arte-notacao-musical-composicao-arranjo-e-tecnologias-digitais', 'Notação musical, composição, arranjo e tecnologias digitais', 'conteudo'),
  ('seduc26-arte-matrizes-culturais-manifestacoes-e-relacoes-entre-musica-e-s', 'Matrizes culturais, manifestações e relações entre música e sociedade', 'conteudo'),
  ('seduc26-arte-jogos-teatrais-improvisacao-e-processos-colaborativos', 'Jogos teatrais, improvisação e processos colaborativos', 'conteudo'),
  ('seduc26-arte-elementos-e-materialidades-da-cena-teatral', 'Elementos e materialidades da cena teatral', 'conteudo'),
  ('seduc26-arte-formas-animadas-circo-historia-do-riso-e-generos-teatrais', 'Formas animadas, circo, história do riso e gêneros teatrais', 'conteudo'),
  ('seduc26-arte-teatro-contemporaneo-performatividade-e-interfaces-audiovisu', 'Teatro contemporâneo, performatividade e interfaces audiovisuais', 'conteudo'),
  ('seduc26-arte-teoria-e-historia-da-arte-e-producoes-decoloniais', 'Teoria e história da arte e produções decoloniais', 'conteudo'),
  ('seduc26-arte-sistema-das-artes-circulacao-e-direitos-de-imagem', 'Sistema das artes, circulação e direitos de imagem', 'conteudo'),
  ('seduc26-arte-cultura-identidades-patrimonio-e-relacoes-etnico-raciais', 'Cultura, identidades, patrimônio e relações étnico-raciais', 'conteudo'),
  ('seduc26-arte-fundamentos-e-praticas-pedagogicas-do-ensino-da-arte', 'Fundamentos e práticas pedagógicas do ensino da arte', 'conteudo'),
  ('seduc26-bio-organizacao-e-composicao-das-celulas', 'Organização e composição das células', 'conteudo'),
  ('seduc26-bio-ciclo-celular-mitose-e-meiose', 'Ciclo celular, mitose e meiose', 'conteudo'),
  ('seduc26-bio-fotossintese-respiracao-celular-e-fermentacao', 'Fotossíntese, respiração celular e fermentação', 'conteudo'),
  ('seduc26-bio-genetica-mendeliana-cruzamentos-e-heredogramas', 'Genética mendeliana, cruzamentos e heredogramas', 'conteudo'),
  ('seduc26-bio-ligacao-genica-recombinacao-e-variabilidade-genetica', 'Ligação gênica, recombinação e variabilidade genética', 'conteudo'),
  ('seduc26-bio-bases-moleculares-da-hereditariedade-e-expressao-genica', 'Bases moleculares da hereditariedade e expressão gênica', 'conteudo'),
  ('seduc26-bio-biotecnologia-engenharia-genetica-e-transgenia', 'Biotecnologia, engenharia genética e transgenia', 'conteudo'),
  ('seduc26-bio-origem-da-vida-hipoteses-e-experimentos', 'Origem da vida: hipóteses e experimentos', 'conteudo'),
  ('seduc26-bio-teorias-evolutivas-evidencias-e-evolucao-humana', 'Teorias evolutivas, evidências e evolução humana', 'conteudo'),
  ('seduc26-bio-classificacao-biologica-taxonomia-e-filogenia', 'Classificação biológica, taxonomia e filogenia', 'conteudo'),
  ('seduc26-bio-bacterias-fungos-virus-e-protozoarios', 'Bactérias, fungos, vírus e protozoários', 'conteudo'),
  ('seduc26-bio-diversidade-vegetal-e-adaptacoes-ao-ambiente-terrestre', 'Diversidade vegetal e adaptações ao ambiente terrestre', 'conteudo'),
  ('seduc26-bio-morfologia-e-anatomia-dos-orgaos-vegetais', 'Morfologia e anatomia dos órgãos vegetais', 'conteudo'),
  ('seduc26-bio-anatomia-e-fisiologia-humana-e-comparada', 'Anatomia e fisiologia humana e comparada', 'conteudo'),
  ('seduc26-bio-conceitos-ecologicos-e-ciclos-biogeoquimicos', 'Conceitos ecológicos e ciclos biogeoquímicos', 'conteudo'),
  ('seduc26-bio-impactos-ambientais-e-mudancas-climaticas', 'Impactos ambientais e mudanças climáticas', 'conteudo'),
  ('seduc26-bio-saude-publica-prevencao-e-saneamento', 'Saúde pública, prevenção e saneamento', 'conteudo'),
  ('seduc26-bio-bioetica-e-implicacoes-dos-organismos-geneticamente-modifica', 'Bioética e implicações dos organismos geneticamente modificados', 'conteudo'),
  ('seduc26-filo-atitude-filosofica-questionamento-dialogo-argumentacao-e-cri', 'Atitude filosófica: questionamento, diálogo, argumentação e crítica', 'conteudo'),
  ('seduc26-filo-argumentos-invalidos-e-falacias-informais', 'Argumentos inválidos e falácias informais', 'conteudo'),
  ('seduc26-filo-ser-e-arche-entre-os-pre-socraticos', 'Ser e arché entre os pré-socráticos', 'conteudo'),
  ('seduc26-filo-empirismo-racionalismo-e-criticismo-na-filosofia-moderna', 'Empirismo, racionalismo e criticismo na filosofia moderna', 'conteudo'),
  ('seduc26-filo-revolucao-cientifica-falseabilidade-e-programas-de-investiga', 'Revolução científica, falseabilidade e programas de investigação', 'conteudo'),
  ('seduc26-filo-etica-da-responsabilidade-bioetica-e-sociedade-tecnologica', 'Ética da responsabilidade, bioética e sociedade tecnológica', 'conteudo'),
  ('seduc26-filo-filosofia-antiga-e-autonomia-da-politica-em-maquiavel', 'Filosofia antiga e autonomia da política em Maquiavel', 'autor_obra'),
  ('seduc26-filo-contratualismo-classico-e-legitimidade-do-poder-soberano', 'Contratualismo clássico e legitimidade do poder soberano', 'conteudo'),
  ('seduc26-filo-dignidade-humana-como-principio-dos-direitos-humanos', 'Dignidade humana como princípio dos Direitos Humanos', 'conteudo'),
  ('seduc26-filo-cidadania-moderna-e-geracoes-de-direitos', 'Cidadania moderna e gerações de direitos', 'conteudo'),
  ('seduc26-filo-esfera-publica-totalitarismo-poder-disciplinar-e-biopolitica', 'Esfera pública, totalitarismo, poder disciplinar e biopolítica', 'conteudo'),
  ('seduc26-filo-liberdade-e-existencia-no-existencialismo', 'Liberdade e existência no existencialismo', 'conteudo'),
  ('seduc26-filo-pos-modernidade-capitalismo-tardio-e-subjetividade-contempor', 'Pós-modernidade, capitalismo tardio e subjetividade contemporânea', 'conteudo'),
  ('seduc26-filo-origem-da-filosofia-consequencias-politicas-e-mythos-e-logos', 'Origem da filosofia, consequências políticas e mythos e logos', 'conteudo'),
  ('seduc26-filo-teses-argumentos-silogismos-e-argumentos-indutivos', 'Teses, argumentos, silogismos e argumentos indutivos', 'conteudo'),
  ('seduc26-filo-monismo-dualismo-realismo-e-nominalismo', 'Monismo, dualismo, realismo e nominalismo', 'conteudo'),
  ('seduc26-filo-etica-e-principios-da-acao-moral', 'Ética e princípios da ação moral', 'conteudo'),
  ('seduc26-filo-condicao-humana-subjetividade-humanidade-natureza-e-cultura', 'Condição humana, subjetividade, humanidade, natureza e cultura', 'conteudo'),
  ('seduc26-his-conhecimento-historico-origens-humanas-e-primeiras-sociedade', 'Conhecimento histórico, origens humanas e primeiras sociedades', 'conteudo'),
  ('seduc26-his-grecia-e-roma-na-antiguidade', 'Grécia e Roma na Antiguidade', 'conteudo'),
  ('seduc26-his-mundo-medieval-renascimento-e-reformas-religiosas', 'Mundo medieval, Renascimento e Reformas Religiosas', 'conteudo'),
  ('seduc26-his-sociedades-africanas-e-povos-indigenas-nas-americas', 'Sociedades africanas e povos indígenas nas Américas', 'conteudo'),
  ('seduc26-his-expansao-maritima-e-colonizacao-das-americas', 'Expansão marítima e colonização das Américas', 'conteudo'),
  ('seduc26-his-trafico-transatlantico-escravidao-e-diaspora-africana', 'Tráfico transatlântico, escravidão e diáspora africana', 'conteudo'),
  ('seduc26-his-iluminismo-revolucoes-e-revolucao-industrial', 'Iluminismo, revoluções e Revolução Industrial', 'conteudo'),
  ('seduc26-his-independencia-do-brasil-e-primeiro-reinado', 'Independência do Brasil e Primeiro Reinado', 'conteudo'),
  ('seduc26-his-constituicao-politica-do-imperio-do-brasil-1824', 'Constituição Política do Império do Brasil – 1824', 'lei'),
  ('seduc26-his-periodo-regencial-e-consolidacao-do-estado-nacional', 'Período Regencial e consolidação do Estado nacional', 'conteudo'),
  ('seduc26-his-segundo-reinado-escravidao-e-crise-do-imperio', 'Segundo Reinado, escravidão e crise do Império', 'conteudo'),
  ('seduc26-his-imperialismo-e-neocolonialismo', 'Imperialismo e neocolonialismo', 'conteudo'),
  ('seduc26-his-primeira-republica-e-conflitos-sociais-no-brasil', 'Primeira República e conflitos sociais no Brasil', 'conteudo'),
  ('seduc26-his-guerras-mundiais-revolucao-russa-e-regimes-totalitarios', 'Guerras Mundiais, Revolução Russa e regimes totalitários', 'conteudo'),
  ('seduc26-his-era-vargas-e-republica-brasileira-de-1930-a-1964', 'Era Vargas e República brasileira de 1930 a 1964', 'conteudo'),
  ('seduc26-his-guerra-fria-ditaduras-e-redemocratizacao', 'Guerra Fria, ditaduras e redemocratização', 'conteudo'),
  ('seduc26-his-constituicao-federal-de-1988', 'Constituição Federal de 1988', 'lei'),
  ('seduc26-his-nova-republica-globalizacao-e-desafios-contemporaneos', 'Nova República, globalização e desafios contemporâneos', 'conteudo'),
  ('seduc26-soc-estranhamento-desnaturalizacao-e-senso-comum', 'Estranhamento, desnaturalização e senso comum', 'conteudo'),
  ('seduc26-soc-teorias-sociologicas-classicas-durkheim-weber-e-marx', 'Teorias sociológicas clássicas: Durkheim, Weber e Marx', 'autor_obra'),
  ('seduc26-soc-metodos-e-tecnicas-de-pesquisa-nas-ciencias-sociais', 'Métodos e técnicas de pesquisa nas Ciências Sociais', 'conteudo'),
  ('seduc26-soc-cultura-etnocentrismo-relativismo-e-trocas-culturais', 'Cultura, etnocentrismo, relativismo e trocas culturais', 'conteudo'),
  ('seduc26-soc-socializacao-e-formacao-das-identidades', 'Socialização e formação das identidades', 'conteudo'),
  ('seduc26-soc-diversidade-cultural-no-brasil-e-culturas-indigenas-e-afro-b', 'Diversidade cultural no Brasil e culturas indígenas e afro-brasileiras', 'conteudo'),
  ('seduc26-soc-industria-cultural-e-meios-de-comunicacao', 'Indústria cultural e meios de comunicação', 'conteudo'),
  ('seduc26-soc-desigualdades-no-brasil-mobilidade-exclusao-e-racismo-estrut', 'Desigualdades no Brasil, mobilidade, exclusão e racismo estrutural', 'conteudo'),
  ('seduc26-soc-conflitos-preconceito-discriminacao-e-intolerancia', 'Conflitos, preconceito, discriminação e intolerância', 'conteudo'),
  ('seduc26-soc-direitos-humanos-dignidade-igualdade-e-nao-discriminacao', 'Direitos Humanos: dignidade, igualdade e não discriminação', 'conteudo'),
  ('seduc26-soc-cidadania-civil-politica-e-social-e-sua-construcao-historica', 'Cidadania civil, política e social e sua construção histórica', 'conteudo'),
  ('seduc26-soc-movimentos-sociais-e-acao-coletiva', 'Movimentos sociais e ação coletiva', 'conteudo'),
  ('seduc26-soc-estado-moderno-e-divisao-dos-poderes', 'Estado moderno e divisão dos poderes', 'conteudo'),
  ('seduc26-soc-democracia-participacao-e-ciclo-das-politicas-publicas', 'Democracia, participação e ciclo das políticas públicas', 'conteudo'),
  ('seduc26-soc-cultura-politica-brasileira-patrimonialismo-autoritarismo-e', 'Cultura política brasileira, patrimonialismo, autoritarismo e populismo', 'conteudo'),
  ('seduc26-soc-globalizacao-modernidade-desencaixe-e-reflexividade', 'Globalização, modernidade, desencaixe e reflexividade', 'conteudo'),
  ('seduc26-soc-trabalho-contemporaneo-reestruturacao-produtiva-e-precarizac', 'Trabalho contemporâneo, reestruturação produtiva e precarização', 'conteudo'),
  ('seduc26-soc-surgimento-da-sociologia-e-conhecimento-cientifico', 'Surgimento da Sociologia e conhecimento científico', 'conteudo'),
  ('seduc26-soc-producao-das-diferencas-estratificacao-e-marcadores-sociais', 'Produção das diferenças, estratificação e marcadores sociais', 'conteudo'),
  ('seduc26-ai-sistema-de-numeracao-decimal-e-funcoes-dos-numeros', 'Sistema de numeração decimal e funções dos números', 'conteudo'),
  ('seduc26-ai-resolucao-de-problemas-aditivos-e-multiplicativos', 'Resolução de problemas aditivos e multiplicativos', 'conteudo'),
  ('seduc26-ai-conjuntos-numericos-naturais-e-racionais', 'Conjuntos numéricos: naturais e racionais', 'conteudo'),
  ('seduc26-ai-fracoes-representacao-comparacao-equivalencia-e-operacoes', 'Frações: representação, comparação, equivalência e operações', 'conteudo'),
  ('seduc26-ai-sequencias-numericas-padroes-e-regularidades', 'Sequências numéricas, padrões e regularidades', 'conteudo'),
  ('seduc26-ai-grandezas-e-medidas', 'Grandezas e medidas', 'conteudo'),
  ('seduc26-ai-figuras-geometricas-planas-e-espaciais', 'Figuras geométricas planas e espaciais', 'conteudo'),
  ('seduc26-ai-area-e-perimetro-de-figuras-planas', 'Área e perímetro de figuras planas', 'conteudo'),
  ('seduc26-ai-probabilidade-e-estatistica-graficos-e-tabelas', 'Probabilidade e estatística: gráficos e tabelas', 'conteudo'),
  ('seduc26-ai-generos-discursivos-orais-escritos-e-multissemioticos', 'Gêneros discursivos orais, escritos e multissemióticos', 'conteudo'),
  ('seduc26-ai-alfabetizacao-letramento-e-metodos-de-alfabetizacao', 'Alfabetização, letramento e métodos de alfabetização', 'conteudo'),
  ('seduc26-ai-consciencia-fonologica-e-sistema-de-escrita-alfabetica', 'Consciência fonológica e sistema de escrita alfabética', 'conteudo'),
  ('seduc26-ai-analise-linguistica-e-ortografia', 'Análise linguística e ortografia', 'conteudo'),
  ('seduc26-ai-fluencia-leitora', 'Fluência leitora', 'conteudo'),
  ('seduc26-ai-praticas-estrategias-e-compreensao-em-leitura', 'Práticas, estratégias e compreensão em leitura', 'conteudo'),
  ('seduc26-ai-producao-textual-analise-de-textos-e-compreensao', 'Produção textual, análise de textos e compreensão', 'conteudo'),
  ('seduc26-ai-oralidade', 'Oralidade', 'conteudo'),
  ('seduc26-di-educacao-inclusiva-direitos-diversidade-e-combate-a-infantil', 'Educação inclusiva, direitos, diversidade e combate à infantilização', 'conteudo'),
  ('seduc26-di-barreiras-a-inclusao-e-atuacao-do-professor-especializado', 'Barreiras à inclusão e atuação do Professor Especializado', 'conteudo'),
  ('seduc26-di-dua-e-planejamento-curricular-inclusivo', 'DUA e planejamento curricular inclusivo', 'conteudo'),
  ('seduc26-di-acessibilidade-pedagogica-recursos-e-flexibilizacao-do-ensin', 'Acessibilidade pedagógica, recursos e flexibilização do ensino', 'conteudo'),
  ('seduc26-di-avaliacao-processual-e-formativa-de-estudantes-com-di', 'Avaliação processual e formativa de estudantes com DI', 'conteudo'),
  ('seduc26-di-estudo-de-caso-paee-e-identificacao-de-necessidades-educacio', 'Estudo de Caso, PAEE e identificação de necessidades educacionais', 'conteudo'),
  ('seduc26-di-estrategias-pedagogicas-tecnologia-assistiva-e-adaptacoes-de', 'Estratégias pedagógicas, tecnologia assistiva e adaptações de materiais', 'conteudo'),
  ('seduc26-di-independencia-transicao-para-a-vida-adulta-e-trabalho-colabo', 'Independência, transição para a vida adulta e trabalho colaborativo', 'conteudo'),
  ('seduc26-di-estrategias-especificas-para-di-comunicacao-funcional-e-habi', 'Estratégias específicas para DI, comunicação funcional e habilidades adaptativas', 'conteudo'),
  ('seduc26-di-documentacao-pedagogica-paee-pei-e-relatorio-as-familias', 'Documentação pedagógica: PAEE, PEI e relatório às famílias', 'conteudo'),
  ('seduc26-di-resolucao-seduc-n-129-2025', 'Resolução SEDUC nº 129/2025', 'lei'),
  ('seduc26-tea-educacao-inclusiva-e-neurodiversidade', 'Educação inclusiva e neurodiversidade', 'conteudo'),
  ('seduc26-tea-equidade-singularidades-e-participacao-escolar-no-tea', 'Equidade, singularidades e participação escolar no TEA', 'conteudo'),
  ('seduc26-tea-acessibilidade-barreiras-e-ambientes-escolares-inclusivos', 'Acessibilidade, barreiras e ambientes escolares inclusivos', 'conteudo'),
  ('seduc26-tea-desenho-universal-para-a-aprendizagem-aplicado-ao-tea', 'Desenho Universal para a Aprendizagem aplicado ao TEA', 'conteudo'),
  ('seduc26-tea-planejamento-curricular-flexibilidade-e-avaliacao-no-tea', 'Planejamento curricular, flexibilidade e avaliação no TEA', 'conteudo'),
  ('seduc26-tea-estrategias-pedagogicas-baseadas-em-evidencias-e-autorregula', 'Estratégias pedagógicas baseadas em evidências e autorregulação', 'conteudo'),
  ('seduc26-tea-comunicacao-aumentativa-e-alternativa-tecnologia-assistiva-e', 'Comunicação Aumentativa e Alternativa, Tecnologia Assistiva e PECS', 'conteudo'),
  ('seduc26-tea-rotinas-visuais-ambientes-estruturados-e-acolhimento', 'Rotinas visuais, ambientes estruturados e acolhimento', 'conteudo'),
  ('seduc26-tea-trabalho-colaborativo-e-articulacao-com-as-familias', 'Trabalho colaborativo e articulação com as famílias', 'conteudo'),
  ('seduc26-tea-caracteristicas-educacionais-e-necessidades-de-apoio-no-tea', 'Características educacionais e necessidades de apoio no TEA', 'conteudo'),
  ('seduc26-tea-comunicacao-interacao-social-e-convivencia-escolar', 'Comunicação, interação social e convivência escolar', 'conteudo'),
  ('seduc26-tea-dupla-excepcionalidade-tea-e-altas-habilidades-ou-superdotac', 'Dupla excepcionalidade: TEA e altas habilidades ou superdotação', 'conteudo'),
  ('seduc26-tea-prevencao-de-discriminacao-isolamento-exclusao-e-bullying', 'Prevenção de discriminação, isolamento, exclusão e bullying', 'conteudo'),
  ('seduc26-tea-estudo-de-caso-e-identificacao-de-apoios-necessarios', 'Estudo de Caso e identificação de apoios necessários', 'conteudo'),
  ('seduc26-tea-paee-e-pei-planejamento-do-atendimento-e-da-aprendizagem', 'PAEE e PEI: planejamento do atendimento e da aprendizagem', 'conteudo'),
  ('seduc26-tea-relatorio-de-acolhimento-e-acompanhamento-bimestral-da-famil', 'Relatório de acolhimento e acompanhamento bimestral da família', 'conteudo'),
  ('seduc26-tea-resolucao-seduc-n-129-2025', 'Resolução SEDUC nº 129/2025', 'lei')
on conflict (slug) do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-ciencias', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Ciências', b.situation, b.exam_date, b.registration_start, b.registration_end, 449, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-ciencias'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-ciencias'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-ciencias'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-cie-misturas-propriedades-dos-materiais-estados-fisicos-e-modelo', 'media'),
  ('seduc26-cie-transformacoes-fisicas-e-quimicas-e-materiais-sinteticos', 'alta'),
  ('seduc26-cie-modelos-atomicos-e-estrutura-da-materia', 'media'),
  ('seduc26-cie-equacoes-quimicas-balanceamento-e-leis-ponderais', 'alta'),
  ('seduc26-cie-calor-temperatura-e-propagacao-do-calor', 'media'),
  ('seduc26-cie-maquinas-simples-maquinas-termicas-e-combustiveis', 'baixa'),
  ('seduc26-cie-energia-circuitos-eletricos-e-consumo-consciente', 'alta'),
  ('seduc26-cie-radiacoes-eletromagneticas-aplicacoes-beneficios-e-riscos', 'media'),
  ('seduc26-cie-celulas-e-niveis-de-organizacao-biologica', 'media'),
  ('seduc26-cie-anatomia-fisiologia-e-integracao-dos-sistemas-do-corpo-human', 'alta'),
  ('seduc26-cie-nutricao-saude-e-prevencao-de-doencas', 'alta'),
  ('seduc26-cie-reproducao-sexualidade-e-saude-sexual-e-reprodutiva', 'media'),
  ('seduc26-cie-hereditariedade-e-evolucao', 'media'),
  ('seduc26-cie-ecossistemas-relacoes-ecologicas-e-biodiversidade', 'alta'),
  ('seduc26-cie-impactos-ambientais-sustentabilidade-e-alteracoes-climaticas', 'media'),
  ('seduc26-cie-terra-movimentos-fases-da-lua-e-estacoes-do-ano', 'media'),
  ('seduc26-cie-sistema-solar-e-universo', 'media'),
  ('seduc26-cie-tempo-atmosferico-clima-e-variaveis-meteorologicas', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-ciencias'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-educacao-fisica', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Educação Física', b.situation, b.exam_date, b.registration_start, b.registration_end, 415, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-educacao-fisica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-educacao-fisica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-educacao-fisica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-ef-esportes-paralimpicos-e-inclusao-de-pessoas-com-deficiencia', 'media'),
  ('seduc26-ef-esportes-pouco-praticados-no-brasil', 'baixa'),
  ('seduc26-ef-transformacoes-do-esporte-midia-e-industria-cultural', 'media'),
  ('seduc26-ef-jogos-e-brincadeiras-populares-e-tradicionais', 'media'),
  ('seduc26-ef-jogos-de-tabuleiro-jogos-eletronicos-e-cultura-digital', 'media'),
  ('seduc26-ef-lutas-do-brasil-e-do-mundo', 'alta'),
  ('seduc26-ef-dancas-urbanas-e-dancas-de-salao', 'alta'),
  ('seduc26-ef-identidade-cultural-diversidade-e-preconceitos-nas-praticas', 'media'),
  ('seduc26-ef-ginasticas-de-condicionamento-conscientizacao-corporal-e-par', 'media'),
  ('seduc26-ef-capacidades-fisicas-e-praticas-corporais', 'media'),
  ('seduc26-ef-praticas-corporais-de-aventura-e-seguranca', 'media'),
  ('seduc26-ef-aventura-lazer-espacos-e-acesso-as-praticas-corporais', 'media'),
  ('seduc26-ef-atividade-fisica-exercicio-aptidao-fisica-e-sedentarismo', 'alta'),
  ('seduc26-ef-treinamento-fisico-e-adaptacoes-do-organismo-ao-exercicio', 'media'),
  ('seduc26-ef-composicao-corporal-imagem-corporal-e-padroes-de-beleza', 'media'),
  ('seduc26-ef-atividade-fisica-qualidade-de-vida-e-prevencao-de-doencas', 'alta'),
  ('seduc26-ef-saude-coletiva-e-fatores-sociais-culturais-e-ambientais', 'media'),
  ('seduc26-ef-modalidades-e-classificacao-dos-esportes', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-educacao-fisica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-fisica', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Física', b.situation, b.exam_date, b.registration_start, b.registration_end, 452, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-fisica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-fisica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-fisica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-fis-cinematica', 'alta'),
  ('seduc26-fis-dinamica-trabalho-e-energia', 'alta'),
  ('seduc26-fis-hidrostatica-e-hidrodinamica', 'media'),
  ('seduc26-fis-gravitacao-universal-e-leis-de-kepler', 'media'),
  ('seduc26-fis-astronomia-e-evolucao-do-universo', 'media'),
  ('seduc26-fis-termologia', 'alta'),
  ('seduc26-fis-termodinamica-e-maquinas-termicas', 'alta'),
  ('seduc26-fis-ondulatoria', 'alta'),
  ('seduc26-fis-acustica', 'media'),
  ('seduc26-fis-optica-geometrica', 'media'),
  ('seduc26-fis-eletrostatica', 'media'),
  ('seduc26-fis-eletrodinamica-e-circuitos-eletricos', 'alta'),
  ('seduc26-fis-magnetismo', 'media'),
  ('seduc26-fis-eletromagnetismo-e-aplicacoes', 'media'),
  ('seduc26-fis-fisica-quantica', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-fisica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-geografia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Geografia', b.situation, b.exam_date, b.registration_start, b.registration_end, 320, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-geografia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-geografia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-geografia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-geo-cartografia-orientacao-coordenadas-escalas-e-mapas-tematicos', 'alta'),
  ('seduc26-geo-leitura-e-interpretacao-de-representacoes-espaciais', 'media'),
  ('seduc26-geo-diversidade-regional-e-desigualdades-socioespaciais-no-brasi', 'media'),
  ('seduc26-geo-populacao-brasileira-indicadores-demograficos-e-migracoes', 'media'),
  ('seduc26-geo-urbanizacao-redes-urbanas-e-problemas-socioambientais', 'alta'),
  ('seduc26-geo-espaco-agrario-brasileiro-e-transformacoes-no-campo', 'media'),
  ('seduc26-geo-atividades-economicas-e-organizacao-do-espaco-geografico', 'media'),
  ('seduc26-geo-demografia-mundial-transicao-demografica-e-piramides-etarias', 'media'),
  ('seduc26-geo-migracoes-deslocamentos-forcados-e-refugiados', 'media'),
  ('seduc26-geo-geopolitica-contemporanea-disputas-territoriais-e-conflitos', 'alta'),
  ('seduc26-geo-conceitos-geograficos-e-producao-do-espaco', 'alta'),
  ('seduc26-geo-estrutura-terrestre-relevo-clima-e-mudancas-climaticas', 'alta'),
  ('seduc26-geo-hidrosfera-recursos-naturais-biomas-e-sustentabilidade', 'media'),
  ('seduc26-geo-formacao-territorial-e-regionalizacao-do-brasil', 'alta'),
  ('seduc26-geo-capitalismo-globalizacao-economia-global-e-blocos-economicos', 'alta'),
  ('seduc26-geo-industrializacao-industria-4-0-e-desigualdades-de-desenvolvi', 'media'),
  ('seduc26-geo-estado-nacao-territorio-soberania-e-relacoes-internacionais', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-geografia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-lingua-inglesa', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Língua Inglesa', b.situation, b.exam_date, b.registration_start, b.registration_end, 430, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-lingua-inglesa'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-lingua-inglesa'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-lingua-inglesa'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-ing-vocabulario-para-interacao-apresentacoes-rotinas-lazer-e-pla', 'media'),
  ('seduc26-ing-compreensao-e-producao-oral-e-escrita-em-situacoes-comunicat', 'alta'),
  ('seduc26-ing-pronomes-pessoais-e-possessivos-genitivo-e-verbo-to-be', 'media'),
  ('seduc26-ing-presente-simples-auxiliares-do-e-does-e-adverbios-de-frequen', 'alta'),
  ('seduc26-ing-there-is-e-there-are-e-preposicoes-de-tempo-e-lugar', 'media'),
  ('seduc26-ing-passado-simples-verbos-perguntas-e-negativas', 'alta'),
  ('seduc26-ing-futuro-com-will-e-going-to-e-verbos-modais', 'alta'),
  ('seduc26-ing-comparativos-superlativos-e-substantivos-contaveis-e-inconta', 'media'),
  ('seduc26-ing-prefixos-e-sufixos-na-formacao-de-palavras', 'baixa'),
  ('seduc26-ing-pronomes-relativos-e-oracoes-condicionais', 'media'),
  ('seduc26-ing-generos-e-tipos-de-textos-para-leitura-e-compreensao', 'media'),
  ('seduc26-ing-estrategias-de-leitura-inferencia-skimming-e-scanning', 'alta'),
  ('seduc26-ing-finalidade-publico-contexto-e-organizacao-textual-fato-e-opi', 'media'),
  ('seduc26-ing-planejamento-producao-revisao-e-edicao-de-textos', 'media'),
  ('seduc26-ing-producao-de-relatos-descricoes-narrativas-biografias-e-texto', 'media'),
  ('seduc26-ing-textos-digitais-e-multimodais', 'baixa'),
  ('seduc26-ing-lingua-inglesa-diversidade-cultural-identidade-e-contextos-s', 'media'),
  ('seduc26-ing-argumentacao-persuasao-e-analise-critica-da-midia', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-lingua-inglesa'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-lingua-portuguesa', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Língua Portuguesa', b.situation, b.exam_date, b.registration_start, b.registration_end, 1197, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-lingua-portuguesa'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-lingua-portuguesa'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-lingua-portuguesa'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-lp-generos-discursivos-e-campos-de-atuacao', 'alta'),
  ('seduc26-lp-construcao-de-sentidos-explicitos-e-implicitos', 'alta'),
  ('seduc26-lp-linguagem-verbal-e-nao-verbal-em-textos-multissemioticos', 'media'),
  ('seduc26-lp-coesao-e-coerencia-textual', 'alta'),
  ('seduc26-lp-modalizacao-e-estrategias-argumentativas', 'alta'),
  ('seduc26-lp-intertextualidade-citacao-alusao-e-parodia', 'media'),
  ('seduc26-lp-variacao-linguistica-e-adequacao-aos-contextos-de-uso', 'media'),
  ('seduc26-lp-figuras-de-linguagem-e-pontuacao', 'media'),
  ('seduc26-lp-funcoes-sintaticas-e-periodo-composto', 'alta'),
  ('seduc26-lp-regencia-verbal-e-nominal-e-uso-da-crase', 'media'),
  ('seduc26-lp-ortografia-oficial-e-acentuacao-grafica', 'media'),
  ('seduc26-lp-concordancia-verbal-e-nominal-e-colocacao-pronominal', 'media'),
  ('seduc26-lp-generos-literarios-e-literatura-como-pratica-social', 'media'),
  ('seduc26-lp-texto-literario-contexto-historico-e-movimentos-culturais', 'media'),
  ('seduc26-lp-construcao-literaria-e-dialogos-com-outras-manifestacoes-cul', 'baixa'),
  ('seduc26-lp-producao-de-textos-de-diferentes-generos-discursivos', 'alta'),
  ('seduc26-lp-planejamento-revisao-reescrita-e-adequacao-textual', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-lingua-portuguesa'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-matematica', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Matemática', b.situation, b.exam_date, b.registration_start, b.registration_end, 1262, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-matematica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-matematica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-matematica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-mat-conjuntos-numericos-reais', 'media'),
  ('seduc26-mat-fracoes-porcentagem-potenciacao-radiciacao-e-notacao-cientif', 'media'),
  ('seduc26-mat-grandezas-diretamente-e-inversamente-proporcionais', 'media'),
  ('seduc26-mat-expressoes-algebricas-e-equacoes-polinomiais', 'alta'),
  ('seduc26-mat-sistemas-de-equacoes-lineares', 'media'),
  ('seduc26-mat-funcoes-polinomiais-exponenciais-logaritmicas-e-trigonometri', 'alta'),
  ('seduc26-mat-sequencias-numericas-padroes-e-regularidades', 'media'),
  ('seduc26-mat-grandezas-e-medidas', 'media'),
  ('seduc26-mat-figuras-geometricas-planas-area-e-perimetro', 'alta'),
  ('seduc26-mat-semelhanca-de-triangulos-teorema-de-pitagoras-e-trigonometri', 'media'),
  ('seduc26-mat-geometria-espacial-prismas-piramides-cilindros-e-cones', 'media'),
  ('seduc26-mat-analise-combinatoria', 'media'),
  ('seduc26-mat-probabilidade', 'media'),
  ('seduc26-mat-estatistica-graficos-tabelas-e-medidas', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-matematica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-quimica', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Química', b.situation, b.exam_date, b.registration_start, b.registration_end, 231, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-quimica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-quimica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-quimica'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-qui-funcoes-inorganicas', 'media'),
  ('seduc26-qui-solucoes-equilibrio-quimico-e-propriedades-coligativas', 'alta'),
  ('seduc26-qui-termodinamica-quimica', 'media'),
  ('seduc26-qui-cinetica-quimica', 'media'),
  ('seduc26-qui-eletroquimica', 'media'),
  ('seduc26-qui-nomenclatura-cadeias-grupos-e-propriedades-dos-compostos-org', 'alta'),
  ('seduc26-qui-reacoes-estereoquimica-sintese-organica-e-polimeros', 'media'),
  ('seduc26-qui-quimica-ambiental-e-ecotoxicologia', 'media'),
  ('seduc26-qui-quimica-nuclear-radioisotopos-e-decaimento-radioativo', 'baixa'),
  ('seduc26-qui-estrutura-e-funcao-de-biomoleculas', 'baixa'),
  ('seduc26-qui-estrutura-atomica-e-ligacoes-quimicas', 'alta'),
  ('seduc26-qui-transformacoes-quimicas-e-estequiometria', 'alta'),
  ('seduc26-qui-quimica-analitica-qualitativa-e-quantitativa-e-metodos-class', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-quimica'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-educacao-especial-di', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Educação Especial (DI)', b.situation, b.exam_date, b.registration_start, b.registration_end, 138, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-di'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-di'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-di'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-di-educacao-inclusiva-direitos-diversidade-e-combate-a-infantil', 'alta'),
  ('seduc26-di-barreiras-a-inclusao-e-atuacao-do-professor-especializado', 'media'),
  ('seduc26-di-dua-e-planejamento-curricular-inclusivo', 'alta'),
  ('seduc26-di-acessibilidade-pedagogica-recursos-e-flexibilizacao-do-ensin', 'media'),
  ('seduc26-di-avaliacao-processual-e-formativa-de-estudantes-com-di', 'media'),
  ('seduc26-di-estudo-de-caso-paee-e-identificacao-de-necessidades-educacio', 'alta'),
  ('seduc26-di-estrategias-pedagogicas-tecnologia-assistiva-e-adaptacoes-de', 'media'),
  ('seduc26-di-independencia-transicao-para-a-vida-adulta-e-trabalho-colabo', 'media'),
  ('seduc26-di-estrategias-especificas-para-di-comunicacao-funcional-e-habi', 'media'),
  ('seduc26-di-documentacao-pedagogica-paee-pei-e-relatorio-as-familias', 'media'),
  ('seduc26-di-resolucao-seduc-n-129-2025', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-di'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-educacao-especial-tea', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Educação Especial (TEA)', b.situation, b.exam_date, b.registration_start, b.registration_end, 106, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-tea'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-tea'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-tea'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-tea-educacao-inclusiva-e-neurodiversidade', 'alta'),
  ('seduc26-tea-equidade-singularidades-e-participacao-escolar-no-tea', 'alta'),
  ('seduc26-tea-acessibilidade-barreiras-e-ambientes-escolares-inclusivos', 'alta'),
  ('seduc26-tea-desenho-universal-para-a-aprendizagem-aplicado-ao-tea', 'alta'),
  ('seduc26-tea-planejamento-curricular-flexibilidade-e-avaliacao-no-tea', 'alta'),
  ('seduc26-tea-estrategias-pedagogicas-baseadas-em-evidencias-e-autorregula', 'alta'),
  ('seduc26-tea-comunicacao-aumentativa-e-alternativa-tecnologia-assistiva-e', 'media'),
  ('seduc26-tea-rotinas-visuais-ambientes-estruturados-e-acolhimento', 'media'),
  ('seduc26-tea-trabalho-colaborativo-e-articulacao-com-as-familias', 'media'),
  ('seduc26-tea-caracteristicas-educacionais-e-necessidades-de-apoio-no-tea', 'media'),
  ('seduc26-tea-comunicacao-interacao-social-e-convivencia-escolar', 'media'),
  ('seduc26-tea-dupla-excepcionalidade-tea-e-altas-habilidades-ou-superdotac', 'baixa'),
  ('seduc26-tea-prevencao-de-discriminacao-isolamento-exclusao-e-bullying', 'media'),
  ('seduc26-tea-estudo-de-caso-e-identificacao-de-apoios-necessarios', 'media'),
  ('seduc26-tea-paee-e-pei-planejamento-do-atendimento-e-da-aprendizagem', 'media'),
  ('seduc26-tea-relatorio-de-acolhimento-e-acompanhamento-bimestral-da-famil', 'baixa'),
  ('seduc26-tea-resolucao-seduc-n-129-2025', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-educacao-especial-tea'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-arte', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Arte (só PSS)', b.situation, b.exam_date, b.registration_start, b.registration_end, null, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027. Este componente não tem vagas efetivas: a nota vale para a lista de contratação temporária (PSS).'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-arte'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-arte'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-arte'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-arte-elementos-da-linguagem-visual-e-relacoes-compositivas', 'alta'),
  ('seduc26-arte-praticas-e-materialidades-bidimensionais-e-tridimensionais', 'media'),
  ('seduc26-arte-procedimentos-contemporaneos-intervencoes-espaciais-e-cultur', 'media'),
  ('seduc26-arte-curadoria-expografia-e-mediacao-cultural', 'baixa'),
  ('seduc26-arte-movimento-consciencia-corporal-e-composicao-coreografica', 'alta'),
  ('seduc26-arte-dancas-tradicionais-e-populares-e-matrizes-culturais', 'media'),
  ('seduc26-arte-dancas-contemporaneas-urbanas-e-cultura-juvenil', 'media'),
  ('seduc26-arte-parametros-do-som-elementos-musicais-e-paisagens-sonoras', 'alta'),
  ('seduc26-arte-notacao-musical-composicao-arranjo-e-tecnologias-digitais', 'media'),
  ('seduc26-arte-matrizes-culturais-manifestacoes-e-relacoes-entre-musica-e-s', 'media'),
  ('seduc26-arte-jogos-teatrais-improvisacao-e-processos-colaborativos', 'alta'),
  ('seduc26-arte-elementos-e-materialidades-da-cena-teatral', 'media'),
  ('seduc26-arte-formas-animadas-circo-historia-do-riso-e-generos-teatrais', 'baixa'),
  ('seduc26-arte-teatro-contemporaneo-performatividade-e-interfaces-audiovisu', 'media'),
  ('seduc26-arte-teoria-e-historia-da-arte-e-producoes-decoloniais', 'alta'),
  ('seduc26-arte-sistema-das-artes-circulacao-e-direitos-de-imagem', 'media'),
  ('seduc26-arte-cultura-identidades-patrimonio-e-relacoes-etnico-raciais', 'media'),
  ('seduc26-arte-fundamentos-e-praticas-pedagogicas-do-ensino-da-arte', 'alta')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-arte'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-biologia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Biologia (só PSS)', b.situation, b.exam_date, b.registration_start, b.registration_end, null, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027. Este componente não tem vagas efetivas: a nota vale para a lista de contratação temporária (PSS).'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-biologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-biologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-biologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-bio-organizacao-e-composicao-das-celulas', 'alta'),
  ('seduc26-bio-ciclo-celular-mitose-e-meiose', 'media'),
  ('seduc26-bio-fotossintese-respiracao-celular-e-fermentacao', 'alta'),
  ('seduc26-bio-genetica-mendeliana-cruzamentos-e-heredogramas', 'alta'),
  ('seduc26-bio-ligacao-genica-recombinacao-e-variabilidade-genetica', 'media'),
  ('seduc26-bio-bases-moleculares-da-hereditariedade-e-expressao-genica', 'alta'),
  ('seduc26-bio-biotecnologia-engenharia-genetica-e-transgenia', 'media'),
  ('seduc26-bio-origem-da-vida-hipoteses-e-experimentos', 'media'),
  ('seduc26-bio-teorias-evolutivas-evidencias-e-evolucao-humana', 'alta'),
  ('seduc26-bio-classificacao-biologica-taxonomia-e-filogenia', 'media'),
  ('seduc26-bio-bacterias-fungos-virus-e-protozoarios', 'media'),
  ('seduc26-bio-diversidade-vegetal-e-adaptacoes-ao-ambiente-terrestre', 'media'),
  ('seduc26-bio-morfologia-e-anatomia-dos-orgaos-vegetais', 'media'),
  ('seduc26-bio-anatomia-e-fisiologia-humana-e-comparada', 'alta'),
  ('seduc26-bio-conceitos-ecologicos-e-ciclos-biogeoquimicos', 'alta'),
  ('seduc26-bio-impactos-ambientais-e-mudancas-climaticas', 'media'),
  ('seduc26-bio-saude-publica-prevencao-e-saneamento', 'media'),
  ('seduc26-bio-bioetica-e-implicacoes-dos-organismos-geneticamente-modifica', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-biologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-filosofia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Filosofia (só PSS)', b.situation, b.exam_date, b.registration_start, b.registration_end, null, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027. Este componente não tem vagas efetivas: a nota vale para a lista de contratação temporária (PSS).'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-filosofia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-filosofia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-filosofia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-filo-atitude-filosofica-questionamento-dialogo-argumentacao-e-cri', 'alta'),
  ('seduc26-filo-argumentos-invalidos-e-falacias-informais', 'media'),
  ('seduc26-filo-ser-e-arche-entre-os-pre-socraticos', 'media'),
  ('seduc26-filo-empirismo-racionalismo-e-criticismo-na-filosofia-moderna', 'alta'),
  ('seduc26-filo-revolucao-cientifica-falseabilidade-e-programas-de-investiga', 'media'),
  ('seduc26-filo-etica-da-responsabilidade-bioetica-e-sociedade-tecnologica', 'media'),
  ('seduc26-filo-filosofia-antiga-e-autonomia-da-politica-em-maquiavel', 'media'),
  ('seduc26-filo-contratualismo-classico-e-legitimidade-do-poder-soberano', 'alta'),
  ('seduc26-filo-dignidade-humana-como-principio-dos-direitos-humanos', 'media'),
  ('seduc26-filo-cidadania-moderna-e-geracoes-de-direitos', 'media'),
  ('seduc26-filo-esfera-publica-totalitarismo-poder-disciplinar-e-biopolitica', 'media'),
  ('seduc26-filo-liberdade-e-existencia-no-existencialismo', 'media'),
  ('seduc26-filo-pos-modernidade-capitalismo-tardio-e-subjetividade-contempor', 'baixa'),
  ('seduc26-filo-origem-da-filosofia-consequencias-politicas-e-mythos-e-logos', 'media'),
  ('seduc26-filo-teses-argumentos-silogismos-e-argumentos-indutivos', 'alta'),
  ('seduc26-filo-monismo-dualismo-realismo-e-nominalismo', 'media'),
  ('seduc26-filo-etica-e-principios-da-acao-moral', 'alta'),
  ('seduc26-filo-condicao-humana-subjetividade-humanidade-natureza-e-cultura', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-filosofia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-historia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · História (só PSS)', b.situation, b.exam_date, b.registration_start, b.registration_end, null, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027. Este componente não tem vagas efetivas: a nota vale para a lista de contratação temporária (PSS).'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-historia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-historia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-historia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-his-conhecimento-historico-origens-humanas-e-primeiras-sociedade', 'alta'),
  ('seduc26-his-grecia-e-roma-na-antiguidade', 'alta'),
  ('seduc26-his-mundo-medieval-renascimento-e-reformas-religiosas', 'media'),
  ('seduc26-his-sociedades-africanas-e-povos-indigenas-nas-americas', 'media'),
  ('seduc26-his-expansao-maritima-e-colonizacao-das-americas', 'alta'),
  ('seduc26-his-trafico-transatlantico-escravidao-e-diaspora-africana', 'alta'),
  ('seduc26-his-iluminismo-revolucoes-e-revolucao-industrial', 'alta'),
  ('seduc26-his-independencia-do-brasil-e-primeiro-reinado', 'media'),
  ('seduc26-his-constituicao-politica-do-imperio-do-brasil-1824', 'media'),
  ('seduc26-his-periodo-regencial-e-consolidacao-do-estado-nacional', 'media'),
  ('seduc26-his-segundo-reinado-escravidao-e-crise-do-imperio', 'media'),
  ('seduc26-his-imperialismo-e-neocolonialismo', 'baixa'),
  ('seduc26-his-primeira-republica-e-conflitos-sociais-no-brasil', 'media'),
  ('seduc26-his-guerras-mundiais-revolucao-russa-e-regimes-totalitarios', 'alta'),
  ('seduc26-his-era-vargas-e-republica-brasileira-de-1930-a-1964', 'media'),
  ('seduc26-his-guerra-fria-ditaduras-e-redemocratizacao', 'media'),
  ('seduc26-his-constituicao-federal-de-1988', 'media'),
  ('seduc26-his-nova-republica-globalizacao-e-desafios-contemporaneos', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-historia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-sociologia', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Sociologia (só PSS)', b.situation, b.exam_date, b.registration_start, b.registration_end, null, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027. Este componente não tem vagas efetivas: a nota vale para a lista de contratação temporária (PSS).'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-sociologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-sociologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-sociologia'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-soc-estranhamento-desnaturalizacao-e-senso-comum', 'media'),
  ('seduc26-soc-teorias-sociologicas-classicas-durkheim-weber-e-marx', 'alta'),
  ('seduc26-soc-metodos-e-tecnicas-de-pesquisa-nas-ciencias-sociais', 'media'),
  ('seduc26-soc-cultura-etnocentrismo-relativismo-e-trocas-culturais', 'alta'),
  ('seduc26-soc-socializacao-e-formacao-das-identidades', 'media'),
  ('seduc26-soc-diversidade-cultural-no-brasil-e-culturas-indigenas-e-afro-b', 'media'),
  ('seduc26-soc-industria-cultural-e-meios-de-comunicacao', 'media'),
  ('seduc26-soc-desigualdades-no-brasil-mobilidade-exclusao-e-racismo-estrut', 'alta'),
  ('seduc26-soc-conflitos-preconceito-discriminacao-e-intolerancia', 'media'),
  ('seduc26-soc-direitos-humanos-dignidade-igualdade-e-nao-discriminacao', 'alta'),
  ('seduc26-soc-cidadania-civil-politica-e-social-e-sua-construcao-historica', 'media'),
  ('seduc26-soc-movimentos-sociais-e-acao-coletiva', 'media'),
  ('seduc26-soc-estado-moderno-e-divisao-dos-poderes', 'media'),
  ('seduc26-soc-democracia-participacao-e-ciclo-das-politicas-publicas', 'alta'),
  ('seduc26-soc-cultura-politica-brasileira-patrimonialismo-autoritarismo-e', 'media'),
  ('seduc26-soc-globalizacao-modernidade-desencaixe-e-reflexividade', 'media'),
  ('seduc26-soc-trabalho-contemporaneo-reestruturacao-produtiva-e-precarizac', 'media'),
  ('seduc26-soc-surgimento-da-sociologia-e-conhecimento-cientifico', 'alta'),
  ('seduc26-soc-producao-das-diferencas-estratificacao-e-marcadores-sociais', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-sociologia'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)
select 'seduc-sp-2026-01-pefm-anos-iniciais', b.organization_id, b.board_id, b.position_id, b.edital_number, 'SEDUC-SP 01/2026 – PEFM · Anos Iniciais (só PSS)', b.situation, b.exam_date, b.registration_start, b.registration_end, null, null, b.official_url, 5, 180, 50, '{"tipo":"discursiva","questoes":2,"linhas_por_questao":20,"pontos":20,"minimo":"nota acima de zero em cada questão","criterios":{"pertinencia_ao_tema":2,"dominio_do_conteudo":4,"fundamentacao_metodologica":2,"organizacao_coesao":1,"norma_padrao":1},"observacao":"critérios por questão (até 10 pontos cada); temas do Currículo Paulista e aspectos metodológicos do componente"}'::jsonb, true, 'confirmada', 'Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027. Este componente não tem vagas efetivas: a nota vale para a lista de contratação temporária (PSS).'
from public.exams b where b.slug = 'seduc-sp-2026-01-pefm'
on conflict (slug) do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Gestão de sala de aula', 10, 1, 1 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-anos-iniciais'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Gestão de sala de aula');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-gestao-planejamento-e-organizacao-do-trabalho-pedagogico', 'alta'),
  ('seduc26-gestao-gestao-do-tempo-e-do-espaco-pedagogico', 'media'),
  ('seduc26-gestao-conducao-do-ensino-e-engajamento-dos-estudantes', 'alta'),
  ('seduc26-gestao-metodologias-ativas-participacao-e-colaboracao', 'media'),
  ('seduc26-gestao-mediacao-de-conflitos-e-gestao-do-comportamento', 'alta'),
  ('seduc26-gestao-ambiente-de-aprendizagem-respeito-e-cooperacao', 'media'),
  ('seduc26-gestao-comunicacao-orientacao-e-intervencao-docente', 'media'),
  ('seduc26-gestao-avaliacao-e-acompanhamento-da-aprendizagem', 'alta'),
  ('seduc26-gestao-inclusao-diversidade-e-adequacao-das-praticas-pedagogicas', 'media'),
  ('seduc26-gestao-cognicao-memoria-e-pratica-em-willingham', 'baixa'),
  ('seduc26-gestao-tecnicas-de-planejamento-participacao-e-gestao-da-sala-em-le', 'alta'),
  ('seduc26-gestao-articulacao-entre-planejamento-curriculo-ensino-e-avaliacao', 'media'),
  ('seduc26-gestao-gestao-da-sala-de-aula-normas-tempo-e-motivacao-em-weinstein', 'media'),
  ('seduc26-gestao-planejamento-reverso-e-avaliacao-em-wiggins-e-mctighe', 'media')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-anos-iniciais'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Gestão de sala de aula'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, 'Conhecimentos específicos', 20, 1, 2 from public.exams e where e.slug = 'seduc-sp-2026-01-pefm-anos-iniciais'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = 'Conhecimentos específicos');
insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level from (values
  ('seduc26-ai-sistema-de-numeracao-decimal-e-funcoes-dos-numeros', 'alta'),
  ('seduc26-ai-resolucao-de-problemas-aditivos-e-multiplicativos', 'alta'),
  ('seduc26-ai-conjuntos-numericos-naturais-e-racionais', 'media'),
  ('seduc26-ai-fracoes-representacao-comparacao-equivalencia-e-operacoes', 'alta'),
  ('seduc26-ai-sequencias-numericas-padroes-e-regularidades', 'media'),
  ('seduc26-ai-grandezas-e-medidas', 'media'),
  ('seduc26-ai-figuras-geometricas-planas-e-espaciais', 'media'),
  ('seduc26-ai-area-e-perimetro-de-figuras-planas', 'baixa'),
  ('seduc26-ai-probabilidade-e-estatistica-graficos-e-tabelas', 'media'),
  ('seduc26-ai-generos-discursivos-orais-escritos-e-multissemioticos', 'media'),
  ('seduc26-ai-alfabetizacao-letramento-e-metodos-de-alfabetizacao', 'alta'),
  ('seduc26-ai-consciencia-fonologica-e-sistema-de-escrita-alfabetica', 'alta'),
  ('seduc26-ai-analise-linguistica-e-ortografia', 'media'),
  ('seduc26-ai-fluencia-leitora', 'media'),
  ('seduc26-ai-praticas-estrategias-e-compreensao-em-leitura', 'alta'),
  ('seduc26-ai-producao-textual-analise-de-textos-e-compreensao', 'media'),
  ('seduc26-ai-oralidade', 'baixa')
) as v(topic_slug, prio)
join public.exams e on e.slug = 'seduc-sp-2026-01-pefm-anos-iniciais'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = 'Conhecimentos específicos'
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

-- O concurso genérico (sem componente) sai da lista; quem já estuda por ele continua com o seu edital.
update public.exams set published = false, note = 'Substituído pelas opções por componente (16). Estrutura conferida no Edital 01/2026 da FGV (versão retificada de 25/11/2026). Prova em 25/04/2027: 30 objetivas de 5 alternativas (10 de gestão de sala de aula + 20 do componente) e 2 discursivas, em 4 horas. Para passar na objetiva: 15 de 30 pontos. Depois: aula gravada em vídeo e títulos. Inscrições até 15/02/2027.' where slug = 'seduc-sp-2026-01-pefm';

