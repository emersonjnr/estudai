-- 0004 — Catálogo inicial: Santos 79/2026 (Professor Adjunto I, IBAM), gerado do preset SANTOS do protótipo,
-- e a função que cria o "Meu Edital" do aluno a partir de um edital do catálogo.

insert into public.organizations (slug, name, city, region)
values ('prefeitura-santos', 'Prefeitura de Santos', 'Santos', 'baixada_santista')
on conflict (slug) do nothing;

insert into public.exam_boards (slug, name, style_profile)
values ('ibam', 'IBAM', '{"alternativas":4,"caracteristicas":["enunciados longos que citam autor e ano","proposições I a IV (quantas corretas / apenas I e III)","assinale a INCORRETA / EXCETO","situações de sala de aula","lacunas em trechos de lei","alternativas longas e parecidas"],"autores_recorrentes":["Ferreiro","Lerner","Solé","Weisz","Smole e Diniz","Zilma de Oliveira","Freire","Moran","BNCC","DCNEI"],"fonte":"prova de Santos 2022 (impressão inicial; recalcular com a base regional)"}'::jsonb)
on conflict (slug) do update set style_profile = excluded.style_profile;

insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date,
  official_url, options_count, duration_minutes, min_score_pct, essay, published)
select 'santos-2026-79-professor-adjunto-i', o.id, b.id, p.id, '79/2026', 'Santos 79/2026 – Professor Adjunto I', 'prova_realizada', date '2026-11-29',
  'https://jcconcursos.com.br/media/uploads/anexos/concurso-prefeitura-santos-edital-79-2026-versao-retificada.pdf',
  4, 210, 50, '{"linhas":[20,25],"criterios":{"conteudo":20,"estrutura":20,"linguagem":60},"desconto_por_erro":2,"nota_minima":50}'::jsonb, true
from public.organizations o, public.exam_boards b, public.positions p
where o.slug = 'prefeitura-santos' and b.slug = 'ibam' and p.slug = 'professor-adjunto-i'
on conflict (slug) do nothing;

insert into public.exam_parts (exam_id, name, questions_count, weight, sort)
select e.id, v.name, v.n, v.w, v.s
from public.exams e,
  (values ('Língua Portuguesa', 5, 1, 1), ('Conhecimentos Gerais', 10, 2, 2), ('Conhecimentos Específicos', 25, 3, 3)) as v(name, n, w, s)
where e.slug = 'santos-2026-79-professor-adjunto-i'
  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id);

insert into public.topics (slug, title, kind) values
  ('interpretacao-de-texto-tema-finalidade-inferencia', 'Interpretação de texto: tema, finalidade, inferência', 'conteudo'),
  ('coesao-coerencia-e-reescrita-mantendo-o-sentido', 'Coesão, coerência e reescrita mantendo o sentido', 'conteudo'),
  ('concordancia-regencia-crase-e-pontuacao', 'Concordância, regência, crase e pontuação', 'conteudo'),
  ('ortografia-acentuacao-pronomes-e-colocacao-pronominal', 'Ortografia, acentuação, pronomes e colocação pronominal', 'conteudo'),
  ('variacao-linguistica-e-oralidade-x-escrita', 'Variação linguística e oralidade x escrita', 'conteudo'),
  ('generos-escolares-e-administrativos-avisos-relatorios', 'Gêneros escolares e administrativos (avisos, relatórios)', 'conteudo'),
  ('redacao-texto-de-20-a-25-linhas', 'Redação: texto de 20 a 25 linhas', 'conteudo'),
  ('constituicao-federal-arts-5-37-e-205-a-214', 'Constituição Federal: arts. 5º, 37 e 205 a 214', 'lei'),
  ('ldb-9-394-96', 'LDB 9.394/96', 'lei'),
  ('eca-8-069-90', 'ECA 8.069/90', 'lei'),
  ('bncc-e-curriculo-santista', 'BNCC e Currículo Santista', 'documento'),
  ('dcns-res-cne-5-2009-7-2010-4-2009-e-cne-cp-1-2004', 'DCNs: Res. CNE 5/2009, 7/2010, 4/2009 e CNE/CP 1/2004', 'lei'),
  ('pne-e-plano-municipal-de-educacao-de-santos', 'PNE e Plano Municipal de Educação de Santos', 'lei'),
  ('inclusao-leis-12-764-12-13-146-15-10-436-02-14-191-21-e-dec-', 'Inclusão: Leis 12.764/12, 13.146/15, 10.436/02, 14.191/21 e Dec. 5.626/05', 'lei'),
  ('diversidade-leis-10-639-03-11-645-08-e-13-185-15-bullying', 'Diversidade: Leis 10.639/03, 11.645/08 e 13.185/15 (bullying)', 'lei'),
  ('lei-14-533-2023-educacao-digital-e-lei-15-388-2026', 'Lei 14.533/2023 (Educação Digital) e Lei 15.388/2026', 'lei'),
  ('legislacao-de-santos-lei-organica-lei-4-623-84-lc-752-2012-l', 'Legislação de Santos: Lei Orgânica, Lei 4.623/84, LC 752/2012, Lei 3.914/2021', 'lei'),
  ('planejamento-sequencias-didaticas-projetos-e-metodologias-at', 'Planejamento, sequências didáticas, projetos e metodologias ativas', 'conteudo'),
  ('avaliacao-diagnostica-formativa-e-somativa-recuperacao-conti', 'Avaliação: diagnóstica, formativa e somativa; recuperação contínua', 'conteudo'),
  ('ppp-gestao-democratica-e-gestao-da-sala-de-aula', 'PPP, gestão democrática e gestão da sala de aula', 'conteudo'),
  ('etica-profissional-e-protecao-a-crianca', 'Ética profissional e proteção à criança', 'conteudo'),
  ('infancia-cuidar-e-educar-transicao-ei-ef-e-eja-adjunto-i', 'Infância, cuidar e educar, transição EI–EF e EJA (Adjunto I)', 'conteudo'),
  ('freire-pedagogia-da-autonomia', 'Freire – Pedagogia da autonomia', 'autor_obra'),
  ('libaneo-didatica', 'Libâneo – Didática', 'autor_obra'),
  ('hoffmann-avaliar-para-promover', 'Hoffmann – Avaliar para promover', 'autor_obra'),
  ('zabala-a-pratica-educativa', 'Zabala – A prática educativa', 'autor_obra'),
  ('zabala-e-arnau-como-aprender-e-ensinar-competencias', 'Zabala e Arnau – Como aprender e ensinar competências', 'autor_obra'),
  ('perrenoud-dez-novas-competencias-para-ensinar', 'Perrenoud – Dez novas competências para ensinar', 'autor_obra'),
  ('lerner-ler-e-escrever-na-escola', 'Lerner – Ler e escrever na escola', 'autor_obra'),
  ('magda-soares-alfaletrar', 'Magda Soares – Alfaletrar', 'autor_obra'),
  ('sole-estrategias-de-leitura', 'Solé – Estratégias de leitura', 'autor_obra'),
  ('weisz-o-dialogo-entre-o-ensino-e-a-aprendizagem', 'Weisz – O diálogo entre o ensino e a aprendizagem', 'autor_obra'),
  ('mantoan-inclusao-escolar', 'Mantoan – Inclusão escolar', 'autor_obra'),
  ('ropoli-e-outros-a-escola-comum-inclusiva', 'Ropoli e outros – A escola comum inclusiva', 'autor_obra'),
  ('moran-masetto-e-behrens-novas-tecnologias-e-mediacao-pedagog', 'Moran, Masetto e Behrens – Novas tecnologias e mediação pedagógica', 'autor_obra'),
  ('novoa-professores-proteger-transformar-e-valorizar', 'Nóvoa – Professores: proteger, transformar e valorizar', 'autor_obra'),
  ('wiggins-e-mctighe-planejamento-para-a-compreensao', 'Wiggins e McTighe – Planejamento para a compreensão', 'autor_obra'),
  ('educacao-infantil-desenvolvimento-brincar-arte-musica-litera', 'Educação Infantil: desenvolvimento, brincar, arte, música, literatura, oralidade', 'conteudo'),
  ('direitos-de-aprendizagem-e-campos-de-experiencia-avaliacao-e', 'Direitos de aprendizagem e campos de experiência; avaliação e documentação na EI', 'conteudo'),
  ('alfabetizacao-psicogenese-consciencia-fonologica-leitura-e-e', 'Alfabetização: psicogênese, consciência fonológica, leitura e escrita', 'conteudo'),
  ('matematica-nos-anos-iniciais', 'Matemática nos anos iniciais', 'conteudo'),
  ('ciencias-nos-anos-iniciais', 'Ciências nos anos iniciais', 'conteudo'),
  ('ciencias-humanas-nos-anos-iniciais-e-santos-como-territorio-', 'Ciências Humanas nos anos iniciais e Santos como território educativo', 'conteudo'),
  ('arte-corpo-e-movimento', 'Arte, corpo e movimento', 'conteudo'),
  ('planejamento-interdisciplinar-e-replanejamento', 'Planejamento interdisciplinar e replanejamento', 'conteudo'),
  ('inclusao-na-pratica-acessibilidade-caa-tecnologia-assistiva', 'Inclusão na prática: acessibilidade, CAA, tecnologia assistiva', 'conteudo'),
  ('relacao-escola-familia-comunidade', 'Relação escola–família–comunidade', 'conteudo'),
  ('maria-carmen-barbosa-por-amor-e-por-forca-rotinas-na-ei', 'Maria Carmen Barbosa – Por amor e por força: rotinas na EI', 'autor_obra'),
  ('corsino-org-educacao-infantil-cotidiano-e-politicas', 'Corsino (org.) – Educação Infantil: cotidiano e políticas', 'autor_obra'),
  ('ferreiro-e-teberosky-psicogenese-da-lingua-escrita', 'Ferreiro e Teberosky – Psicogênese da língua escrita', 'autor_obra'),
  ('kishimoto-o-jogo-e-a-educacao-infantil', 'Kishimoto – O jogo e a Educação Infantil', 'autor_obra'),
  ('kramer-a-politica-do-pre-escolar-no-brasil', 'Kramer – A política do pré-escolar no Brasil', 'autor_obra'),
  ('zilma-de-oliveira-educacao-infantil-fundamentos-e-metodos', 'Zilma de Oliveira – Educação Infantil: fundamentos e métodos', 'autor_obra'),
  ('smole-e-diniz-ler-escrever-e-resolver-problemas', 'Smole e Diniz – Ler, escrever e resolver problemas', 'autor_obra'),
  ('nunes-e-bryant-criancas-fazendo-matematica', 'Nunes e Bryant – Crianças fazendo matemática', 'autor_obra'),
  ('dcn-da-educacao-infantil-res-cne-ceb-5-2009', 'DCN da Educação Infantil (Res. CNE/CEB 5/2009)', 'lei'),
  ('curriculo-santista', 'Currículo Santista', 'documento')
on conflict (slug) do nothing;

insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)
select e.id, ep.id, t.id, v.prio::public.priority_level
from (values
  ('interpretacao-de-texto-tema-finalidade-inferencia', 'Língua Portuguesa', 'alta'),
  ('coesao-coerencia-e-reescrita-mantendo-o-sentido', 'Língua Portuguesa', 'media'),
  ('concordancia-regencia-crase-e-pontuacao', 'Língua Portuguesa', 'media'),
  ('ortografia-acentuacao-pronomes-e-colocacao-pronominal', 'Língua Portuguesa', 'baixa'),
  ('variacao-linguistica-e-oralidade-x-escrita', 'Língua Portuguesa', 'baixa'),
  ('generos-escolares-e-administrativos-avisos-relatorios', 'Língua Portuguesa', 'baixa'),
  ('redacao-texto-de-20-a-25-linhas', 'Língua Portuguesa', 'alta'),
  ('constituicao-federal-arts-5-37-e-205-a-214', 'Conhecimentos Gerais', 'alta'),
  ('ldb-9-394-96', 'Conhecimentos Gerais', 'alta'),
  ('eca-8-069-90', 'Conhecimentos Gerais', 'alta'),
  ('bncc-e-curriculo-santista', 'Conhecimentos Gerais', 'alta'),
  ('dcns-res-cne-5-2009-7-2010-4-2009-e-cne-cp-1-2004', 'Conhecimentos Gerais', 'media'),
  ('pne-e-plano-municipal-de-educacao-de-santos', 'Conhecimentos Gerais', 'baixa'),
  ('inclusao-leis-12-764-12-13-146-15-10-436-02-14-191-21-e-dec-', 'Conhecimentos Gerais', 'alta'),
  ('diversidade-leis-10-639-03-11-645-08-e-13-185-15-bullying', 'Conhecimentos Gerais', 'media'),
  ('lei-14-533-2023-educacao-digital-e-lei-15-388-2026', 'Conhecimentos Gerais', 'baixa'),
  ('legislacao-de-santos-lei-organica-lei-4-623-84-lc-752-2012-l', 'Conhecimentos Gerais', 'media'),
  ('planejamento-sequencias-didaticas-projetos-e-metodologias-at', 'Conhecimentos Gerais', 'media'),
  ('avaliacao-diagnostica-formativa-e-somativa-recuperacao-conti', 'Conhecimentos Gerais', 'alta'),
  ('ppp-gestao-democratica-e-gestao-da-sala-de-aula', 'Conhecimentos Gerais', 'media'),
  ('etica-profissional-e-protecao-a-crianca', 'Conhecimentos Gerais', 'baixa'),
  ('infancia-cuidar-e-educar-transicao-ei-ef-e-eja-adjunto-i', 'Conhecimentos Gerais', 'media'),
  ('freire-pedagogia-da-autonomia', 'Conhecimentos Gerais', 'alta'),
  ('libaneo-didatica', 'Conhecimentos Gerais', 'media'),
  ('hoffmann-avaliar-para-promover', 'Conhecimentos Gerais', 'alta'),
  ('zabala-a-pratica-educativa', 'Conhecimentos Gerais', 'alta'),
  ('zabala-e-arnau-como-aprender-e-ensinar-competencias', 'Conhecimentos Gerais', 'media'),
  ('perrenoud-dez-novas-competencias-para-ensinar', 'Conhecimentos Gerais', 'media'),
  ('lerner-ler-e-escrever-na-escola', 'Conhecimentos Gerais', 'alta'),
  ('magda-soares-alfaletrar', 'Conhecimentos Gerais', 'alta'),
  ('sole-estrategias-de-leitura', 'Conhecimentos Gerais', 'media'),
  ('weisz-o-dialogo-entre-o-ensino-e-a-aprendizagem', 'Conhecimentos Gerais', 'media'),
  ('mantoan-inclusao-escolar', 'Conhecimentos Gerais', 'alta'),
  ('ropoli-e-outros-a-escola-comum-inclusiva', 'Conhecimentos Gerais', 'media'),
  ('moran-masetto-e-behrens-novas-tecnologias-e-mediacao-pedagog', 'Conhecimentos Gerais', 'baixa'),
  ('novoa-professores-proteger-transformar-e-valorizar', 'Conhecimentos Gerais', 'baixa'),
  ('wiggins-e-mctighe-planejamento-para-a-compreensao', 'Conhecimentos Gerais', 'media'),
  ('educacao-infantil-desenvolvimento-brincar-arte-musica-litera', 'Conhecimentos Específicos', 'alta'),
  ('direitos-de-aprendizagem-e-campos-de-experiencia-avaliacao-e', 'Conhecimentos Específicos', 'alta'),
  ('alfabetizacao-psicogenese-consciencia-fonologica-leitura-e-e', 'Conhecimentos Específicos', 'alta'),
  ('matematica-nos-anos-iniciais', 'Conhecimentos Específicos', 'alta'),
  ('ciencias-nos-anos-iniciais', 'Conhecimentos Específicos', 'media'),
  ('ciencias-humanas-nos-anos-iniciais-e-santos-como-territorio-', 'Conhecimentos Específicos', 'media'),
  ('arte-corpo-e-movimento', 'Conhecimentos Específicos', 'media'),
  ('planejamento-interdisciplinar-e-replanejamento', 'Conhecimentos Específicos', 'media'),
  ('inclusao-na-pratica-acessibilidade-caa-tecnologia-assistiva', 'Conhecimentos Específicos', 'alta'),
  ('relacao-escola-familia-comunidade', 'Conhecimentos Específicos', 'baixa'),
  ('maria-carmen-barbosa-por-amor-e-por-forca-rotinas-na-ei', 'Conhecimentos Específicos', 'alta'),
  ('corsino-org-educacao-infantil-cotidiano-e-politicas', 'Conhecimentos Específicos', 'media'),
  ('ferreiro-e-teberosky-psicogenese-da-lingua-escrita', 'Conhecimentos Específicos', 'alta'),
  ('kishimoto-o-jogo-e-a-educacao-infantil', 'Conhecimentos Específicos', 'alta'),
  ('kramer-a-politica-do-pre-escolar-no-brasil', 'Conhecimentos Específicos', 'media'),
  ('zilma-de-oliveira-educacao-infantil-fundamentos-e-metodos', 'Conhecimentos Específicos', 'alta'),
  ('smole-e-diniz-ler-escrever-e-resolver-problemas', 'Conhecimentos Específicos', 'alta'),
  ('nunes-e-bryant-criancas-fazendo-matematica', 'Conhecimentos Específicos', 'media'),
  ('dcn-da-educacao-infantil-res-cne-ceb-5-2009', 'Conhecimentos Específicos', 'alta'),
  ('curriculo-santista', 'Conhecimentos Específicos', 'alta')
) as v(topic_slug, part_name, prio)
join public.exams e on e.slug = 'santos-2026-79-professor-adjunto-i'
join public.exam_parts ep on ep.exam_id = e.id and ep.name = v.part_name
join public.topics t on t.slug = v.topic_slug
on conflict do nothing;

-- Cria o "Meu Edital" do aluno logado copiando partes e assuntos de um edital do catálogo.
-- security invoker: roda com as permissões do aluno, então a RLS vale para todos os inserts.
create or replace function public.create_user_exam_from_catalog(p_exam_id uuid, p_exam_date date default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_exam public.exams%rowtype;
  v_user_exam uuid;
  v_part record;
  v_user_part uuid;
  v_colors text[] := array['blue', 'purple', 'green', 'orange', 'teal', 'pink'];
begin
  if v_user is null then raise exception 'precisa estar logado'; end if;
  select * into v_exam from public.exams where id = p_exam_id and published;
  if not found then raise exception 'edital não encontrado'; end if;

  update public.user_exams set active = false where user_id = v_user and active;

  insert into public.user_exams (user_id, exam_id, title, exam_date, active)
  values (v_user, v_exam.id, v_exam.title, coalesce(p_exam_date, v_exam.exam_date), true)
  returning id into v_user_exam;

  for v_part in select * from public.exam_parts where exam_id = v_exam.id order by sort loop
    insert into public.user_parts (user_id, user_exam_id, name, color, questions_count, weight, sort)
    values (v_user, v_user_exam, v_part.name, v_colors[1 + ((v_part.sort - 1) % 6)], v_part.questions_count, v_part.weight, v_part.sort)
    returning id into v_user_part;

    insert into public.user_topics (user_id, user_part_id, topic_id, title, priority)
    select v_user, v_user_part, t.id, t.title, et.default_priority
    from public.exam_topics et
    join public.topics t on t.id = et.topic_id
    where et.exam_id = v_exam.id and et.part_id = v_part.id;
  end loop;

  return v_user_exam;
end $$;

grant execute on function public.create_user_exam_from_catalog(uuid, date) to authenticated;

-- Edital montado à mão (sem catálogo): só cria o cabeçalho; partes e assuntos o aluno adiciona.
create or replace function public.create_manual_user_exam(p_title text, p_exam_date date default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'precisa estar logado'; end if;
  update public.user_exams set active = false where user_id = auth.uid() and active;
  insert into public.user_exams (user_id, title, exam_date, active) values (auth.uid(), p_title, p_exam_date, true)
  returning id into v_id;
  return v_id;
end $$;

grant execute on function public.create_manual_user_exam(text, date) to authenticated;
