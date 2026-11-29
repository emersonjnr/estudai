# 004 — Base regional de provas e "RAG"

**Contexto:** queremos usar várias provas reais da região como base para gerar questões no estilo da banca e medir incidência. A pergunta foi: isso é um RAG?

**Decisão:** sim, mas com **recuperação estruturada primeiro** e vetores depois.
1. **Coleta** (`scripts/corpus/sources.json` + `download.ts`): PDF público → bucket privado `corpus` → `source_exams` (hash SHA-256, URL de origem, nota de licença). Idempotente.
2. **Extração** (próximo script): Claude lê o PDF → JSON validado (zod) → `source_questions` (enunciado, alternativas, gabarito, estilo da questão, confiança) → revisão humana.
3. **Classificação**: cada questão ganha um `topic_id` canônico (Ferreiro, LDB, BNCC…).
4. **Recuperação para geração**: filtro por **banca + tópico + estilo** (SQL) e busca textual em português (`tsvector`, já no esquema). Isso cobre o caso principal: "me dê 3 exemplos IBAM de proposições I–IV sobre Ferreiro".
5. **Vetores (pgvector + embeddings)**: só quando a busca estruturada não bastar, por exemplo "questões parecidas com esta" ou deduplicação. A Anthropic não tem endpoint de embeddings; a opção natural é o Voyage AI. Decidir com dados.

**Usos da base:** incidência por tópico (prioridades e as 15 questões do dia), perfil de estilo da banca, exemplos de estilo para o gerador (nunca copiados para o aluno) e conjunto de avaliação.

**Alternativas:** vetorizar tudo desde o início. É mais caro e mais complexo, e a pergunta real é quase sempre filtrável por banca e tópico.

**Consequências:** `source_*` não tem policy de RLS (só service_role acessa). O aluno nunca vê questão original, só um link para a fonte oficial. Parecer jurídico antes de qualquer exibição.
