# Estruturar um edital (partes, pesos e assuntos)

Para quando um concurso está no catálogo "sem estrutura" ou com "assuntos provisórios".

## Quem faz o quê
- **Números da prova** (questões, pesos, alternativas, duração, nota mínima, discursiva): **conferidos à mão** no PDF oficial e escritos em `referencias/editais/<edital>.config.json`. Retificação vale sobre o edital.
- **Assuntos** de cada matéria: a IA (GPT-6 Luna, centavos) divide o conteúdo programático. Cada assunto traz um trecho copiado do edital; o script **descarta** o que não achar no texto.
- **Um concurso por cargo/componente** (ex.: SEDUC por componente, Praia Grande por cargo). Na tela de escolha, títulos com o mesmo prefixo antes de " – " aparecem num cartão só, com seletor.

## Passo a passo
1. Baixe o PDF só do site oficial (respeite o robots.txt) e extraia o texto: `npx tsx scripts/editais/pdf2txt.mts arquivo.pdf`.
   - Acentos trocados ("P˙blico")? `npx tsx scripts/editais/fix-macroman.mts arquivo.txt` (conserta linha a linha; confira as sobras).
2. Recorte o anexo de conteúdo para `referencias/editais/<edital>.anexo.txt` e escreva o `.config.json` (veja os dois exemplos da pasta).
3. Confira os recortes sem gastar nada: `npx tsx scripts/editais/estruturar.mts <config> <anexo> --seco`.
4. Rode a IA: `AI_MODE=prod npx tsx scripts/editais/estruturar.mts <config> <anexo>` (seções já feitas são puladas, então dá para retomar; `--so <chave>` refaz uma seção). Sem `AI_MODE=prod`, usa o Groq grátis.
5. Revise `<edital>.assuntos.json` (títulos, prioridades, `descartados`).
6. Gere a migração: `npx tsx scripts/editais/to-sql.mts <config> > supabase/migrations/<n>_<nome>.sql` e aplique (`npx supabase db push`).

## Cuidados
- Editais de alunos que **já existem não mudam** (cada aluno tem a própria cópia). Quem já estudava aquele concurso vê a estrutura nova ao trocar de concurso (Escolher concurso → Substituir), sem perder caderno e cards do concurso antigo, que vai para o arquivo.
- A bibliografia fica no `.assuntos.json` (ainda não vai para o banco).

## Feitos
| Edital | Concursos | Custo da IA |
|---|---|---|
| Praia Grande 003/2026 (IBAM) | Adjunto I + 9 de Professor III (172 assuntos) | US$ 0,015 |
| SEDUC-SP 01/2026 (FGV) | 16 componentes (10 com vagas efetivas, 6 só PSS; 280 assuntos) | US$ 0,022 |
