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

## Admin → Materiais (30/11/2026)
- Os textos daqui estão também na tela **Administração → Materiais** (importados por `npx tsx scripts/materiais/importar-referencias.mts`; rodar de novo atualiza).
- Pela tela dá para enviar novos materiais (PDF, TXT ou colar o texto), confirmar tipo/assunto/banca sugeridos, marcar como validado e **gerar questões** de cada trecho (entram em revisão).
- Leis entram validadas (texto oficial). Resumos de autores e conteúdos entram como rascunho até uma professora conferir.
- PDF escaneado não tem texto: cole o texto à mão.
