-- 0017 — Abre a carreira Bancários com o Banco do Brasil (Escriturário – Agente Comercial), pelo edital 2022 (Cesgranrio).
-- Estrutura (nº de questões e pontos por questão) confere em várias fontes e soma 100 pontos.
-- Os assuntos de cada matéria são PROVISÓRIOS (o que costuma cair); conferir no PDF oficial do edital.

update public.careers set active = true, status = 'disponivel' where slug = 'bancaria';

insert into public.exam_boards (slug, name, style_profile) values
  ('cesgranrio', 'CESGRANRIO', '{"alternativas":5,"caracteristicas":["5 alternativas (A a E)","enunciados com situações do dia a dia bancário e de atendimento","cálculos de matemática financeira com taxas e prazos","questões de informática sobre uso prático de ferramentas","vendas e negociação com casos de atendimento ao cliente"]}'::jsonb)
on conflict (slug) do nothing;

insert into public.organizations (slug, name, city, region) values
  ('banco-do-brasil', 'Banco do Brasil', 'Nacional', 'nacional')
on conflict (slug) do nothing;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, options_count,
  min_score_pct, published, structure_status, note)
select 'bb-2022-escriturario-agente-comercial', o.id, b.id, p.id, '1/2022', 'Banco do Brasil – Escriturário (Agente Comercial)',
  'previsto', 5, null, true, 'provisoria',
  'Novo concurso previsto, sem edital publicado (o BB informou em 07/2026 que não há data). Estrutura pelo edital 2022 (Cesgranrio): 70 questões, 100 pontos. Assuntos de cada matéria provisórios: confira no edital oficial quando sair.'
from public.organizations o, public.exam_boards b, public.positions p
where o.slug = 'banco-do-brasil' and b.slug = 'cesgranrio' and p.slug = 'bb-escriturario'
on conflict (slug) do nothing;

insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, v.name, v.n, v.w, v.s from public.exams e,
  (values
    ('Língua Portuguesa', 10, 1.5, 1),
    ('Língua Inglesa', 5, 1, 2),
    ('Matemática', 5, 1.5, 3),
    ('Atualidades do Mercado Financeiro', 5, 1, 4),
    ('Matemática Financeira', 5, 1.5, 5),
    ('Conhecimentos Bancários', 10, 1.5, 6),
    ('Conhecimentos de Informática', 15, 1.5, 7),
    ('Vendas e Negociação', 15, 1.5, 8)
  ) as v(name, n, w, s)
where e.slug = 'bb-2022-escriturario-agente-comercial'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id);

insert into public.topics (slug, title, kind) values
  ('bb-lp-compreensao-de-textos', 'Compreensão e interpretação de textos', 'conteudo'),
  ('bb-lp-gramatica', 'Ortografia, classes de palavras, concordância, regência, crase e pontuação', 'conteudo'),
  ('bb-lp-reescrita', 'Reescrita, coesão e equivalência de sentido', 'conteudo'),
  ('bb-ingles-compreensao', 'Inglês: compreensão de textos e vocabulário', 'conteudo'),
  ('bb-mat-numeros-porcentagem', 'Números, razões, proporções, porcentagem e regra de três', 'conteudo'),
  ('bb-mat-funcoes-progressoes', 'Funções de 1º e 2º grau e progressões', 'conteudo'),
  ('bb-mat-contagem-probabilidade', 'Contagem, probabilidade e noções de estatística', 'conteudo'),
  ('bb-atual-sistema-financeiro-digital', 'Bancos na era digital: Pix, Open Finance, fintechs e moedas digitais', 'conteudo'),
  ('bb-atual-sustentabilidade-esg', 'Sustentabilidade e ESG no mercado financeiro', 'conteudo'),
  ('bb-matfin-juros-taxas', 'Juros simples e compostos; taxas nominal, efetiva, equivalentes, real e aparente', 'conteudo'),
  ('bb-matfin-descontos-rendas', 'Descontos, capitalização e rendas (séries de pagamentos)', 'conteudo'),
  ('bb-matfin-amortizacao-vpl-tir', 'Sistemas de amortização (SAC e Price), VPL e TIR', 'conteudo'),
  ('bb-banc-sfn', 'Sistema Financeiro Nacional: CMN, Banco Central e CVM', 'conteudo'),
  ('bb-banc-produtos-servicos', 'Produtos e serviços bancários, mercado de capitais e câmbio', 'conteudo'),
  ('bb-banc-lavagem-dinheiro', 'Prevenção à lavagem de dinheiro (Lei 9.613/1998)', 'lei'),
  ('bb-banc-lgpd-seguranca', 'LGPD e segurança cibernética no sistema financeiro', 'lei'),
  ('bb-banc-cdc-etica', 'Código de Defesa do Consumidor, ética e autorregulação bancária', 'lei'),
  ('bb-info-sistemas-office', 'Sistemas operacionais, editores de texto e planilhas', 'conteudo'),
  ('bb-info-redes-internet', 'Redes, internet, navegadores e correio eletrônico', 'conteudo'),
  ('bb-info-seguranca-nuvem', 'Segurança da informação, backup e computação em nuvem', 'conteudo'),
  ('bb-vendas-marketing', 'Marketing: conceitos, segmentação e composto de marketing', 'conteudo'),
  ('bb-vendas-tecnicas-negociacao', 'Técnicas de vendas e de negociação', 'conteudo'),
  ('bb-vendas-atendimento-crm', 'Qualidade no atendimento, relacionamento e fidelização (CRM)', 'conteudo')
on conflict (slug) do nothing;

insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level
from (values
  ('bb-lp-compreensao-de-textos', 'Língua Portuguesa', 'alta'),
  ('bb-lp-gramatica', 'Língua Portuguesa', 'alta'),
  ('bb-lp-reescrita', 'Língua Portuguesa', 'media'),
  ('bb-ingles-compreensao', 'Língua Inglesa', 'media'),
  ('bb-mat-numeros-porcentagem', 'Matemática', 'alta'),
  ('bb-mat-funcoes-progressoes', 'Matemática', 'media'),
  ('bb-mat-contagem-probabilidade', 'Matemática', 'media'),
  ('bb-atual-sistema-financeiro-digital', 'Atualidades do Mercado Financeiro', 'alta'),
  ('bb-atual-sustentabilidade-esg', 'Atualidades do Mercado Financeiro', 'baixa'),
  ('bb-matfin-juros-taxas', 'Matemática Financeira', 'alta'),
  ('bb-matfin-descontos-rendas', 'Matemática Financeira', 'media'),
  ('bb-matfin-amortizacao-vpl-tir', 'Matemática Financeira', 'media'),
  ('bb-banc-sfn', 'Conhecimentos Bancários', 'alta'),
  ('bb-banc-produtos-servicos', 'Conhecimentos Bancários', 'alta'),
  ('bb-banc-lavagem-dinheiro', 'Conhecimentos Bancários', 'media'),
  ('bb-banc-lgpd-seguranca', 'Conhecimentos Bancários', 'media'),
  ('bb-banc-cdc-etica', 'Conhecimentos Bancários', 'media'),
  ('bb-info-sistemas-office', 'Conhecimentos de Informática', 'alta'),
  ('bb-info-redes-internet', 'Conhecimentos de Informática', 'alta'),
  ('bb-info-seguranca-nuvem', 'Conhecimentos de Informática', 'alta'),
  ('bb-vendas-marketing', 'Vendas e Negociação', 'alta'),
  ('bb-vendas-tecnicas-negociacao', 'Vendas e Negociação', 'alta'),
  ('bb-vendas-atendimento-crm', 'Vendas e Negociação', 'alta')
) as v(topic_slug, part_name, prio)
join public.exams e on e.slug = 'bb-2022-escriturario-agente-comercial'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = v.part_name
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;
