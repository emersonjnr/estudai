# Textos de referência para gerar questões

Cada questão inédita só pode usar o texto de referência como fonte (o gabarito precisa estar literalmente nele).

- **Legislação:** copiar do site oficial (planalto.gov.br, Diário Oficial do município) e colocar a data da consulta no topo.
- **Autores e obras:** resumo de ideias-chave, escrito ou validado por uma professora. Nunca trechos longos do livro.
- Questões geradas entram como `em_revisao`. Só vão para aluno depois de revisão humana (`aprovada`).

> Os arquivos abaixo são versões de TESTE. Valide antes de aprovar questões geradas a partir deles.

## O que tem aqui (29/11/2026)
- `leis/`: textos **oficiais e atualizados** da Câmara dos Deputados (CF arts. 205–214, LDB, ECA, Lei 12.764, LBI, Lei 13.185), extraídos por `scripts/referencias/extrair-leis.mts`, com fonte e data no topo.
- `autores/`: **rascunhos** de ideias-chave das obras da bibliografia (Ferreiro, Lerner, Solé, Zabala, Hoffmann, Freire, Weisz, Kishimoto, Mantoan, BNCC EI). **Precisam de validação por uma professora** antes de aprovar questões feitas a partir deles.
- `mutirao.json`: qual referência gera questões para qual assunto (`npm run questions:mutirao`).

## Leis de Santos (02/12/2026)
- `leis/santos-*.txt`: texto oficial do portal de legislação da Prefeitura de Santos (egov.santos.sp.gov.br/legis), montado por `scripts/referencias/leis-santos.mts`:
  - Estatuto dos Funcionários (Lei 4.623/84) e Lei Orgânica: versões **consolidadas** pela Prefeitura (Lei Orgânica atualizada em 06/10/2026, Estatuto em 11/11/2026). No PDF o texto revogado aparece **riscado**; `scripts/referencias/pdf-tachado.mts` lê as linhas desenhadas sobre as letras e tira esse texto (a extração comum misturaria revogado com vigente).
  - LC 752/2012 (Estatuto do Magistério): o portal só tem o texto de 2012. Os artigos alterados depois (6, 10, 12, 32, 33, 58 a 61, 102) e os anexos saem do texto original; a redação nova está em `santos-lc752-3-alteracoes.txt` (LC 768/2012, 847/2014, 877/2015, 1.210/2023, 1.248/2024, 1.265/2024, 1.267/2024 e 1.296/2025). Se sair lei nova alterando a LC 752, acrescentar em `ALTERADOS`/`AMEND` do script.
  - Plano Municipal de Educação (Lei 3.914/2021): artigos + enunciado das 20 metas. A Meta 2 tem número e extenso divergentes no texto oficial (aviso no arquivo).
- `mutirao-santos.json`: plano das questões (`npm run questions:mutirao -- --plano referencias/mutirao-santos.json`).

## Admin → Materiais (30/11/2026)
- Os textos daqui estão também na tela **Administração → Materiais** (importados por `npx tsx scripts/materiais/importar-referencias.mts`; rodar de novo atualiza).
- Pela tela dá para enviar novos materiais (PDF, TXT ou colar o texto), confirmar tipo/assunto/banca sugeridos, marcar como validado e **gerar questões** de cada trecho (entram em revisão).
- Leis entram validadas (texto oficial). Resumos de autores e conteúdos entram como rascunho até uma professora conferir.
- PDF escaneado não tem texto: cole o texto à mão.
