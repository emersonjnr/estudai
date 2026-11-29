# Radar de editais

**O que faz (todo dia às 6h, Vercel Cron → `/api/cron/radar`):**
1. Lê as listas do **IBAM** ("Inscrições abertas" e "Em andamento") e a lista regional do **PCI Concursos** (todas as bancas; só SP é guardado).
2. Abre a página dos concursos da **Baixada** e dos que apareceram pela primeira vez: situação, cargos e documentos oficiais.
3. Documento **novo** (ex.: retificação, convocação, gabarito) de um concurso do catálogo → **aviso automático** para quem estuda aquele concurso (Início → "Novidades do seu concurso") e link em Meu Edital → Documentos oficiais.

**O que você faz** (Admin → 🔎 Radar de editais):
- **Baixada · professor · novos** → "Cadastrar no catálogo" (entra sem estrutura; aparece para os alunos com aviso) ou "Vincular" a um concurso que já existe.
- **Outras carreiras** → ficam guardados para quando Administrativo, Saúde etc. abrirem.
- Erro numa fonte (ex.: o site mudou de formato) aparece no topo da tela.

**Configurar:** variável `CRON_SECRET` na Vercel (senha longa; a Vercel envia no cabeçalho). O agendamento está em `vercel.json`.

**Boas maneiras com os sites:** 1 rodada por dia, uma página por vez com pausa, identificação honesta (`CadernoDeEstudos-radar/1.0`), respeitando o `robots.txt` (o IBAM permite busca/referência e proíbe só robôs de treino de IA; não treinamos IA). Guardamos só dados administrativos e o **link** do documento oficial.

**PCI Concursos:** agregador que cobre todas as bancas. Usamos **só a lista** (título, cargos resumidos, vagas, datas e link). O robots.txt do PCI proíbe baixar PDFs, e nós não baixamos. Os cargos da lista são resumidos, então um concurso com professor pode aparecer como "outros": confira pelo link.

**Próximos passos:** leitores próprios de FGV, VUNESP e Instituto Nosso Rumo (cargos completos e documentos oficiais); leitura do PDF do edital com IA para montar partes, pesos e assuntos (pago, ~R$ 2 por edital, com revisão no admin); aluno enviar o PDF do edital dele.
