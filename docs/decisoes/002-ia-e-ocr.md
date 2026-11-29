# 002 — Claude para IA e para OCR de provas

**Contexto:** precisamos ler provas em PDF (inclusive escaneadas, em duas colunas), fotos de gabarito escrito à mão e de cadernos, e devolver **estrutura** (questão, alternativas, gabarito), não só texto.

**Decisão:** usar a API do Claude (modelo padrão `claude-opus-5-5`) lendo o PDF ou a imagem direto, com saída estruturada validada por zod. Lotes de importação rodam pela Batch API (50% mais barata). Chamadas só no servidor.

**Alternativas:** Tesseract (grátis, mas se perde em layout de duas colunas e não estrutura nada); Google Document AI ou Azure Document Intelligence (bom OCR, mas exige uma segunda etapa de IA para estruturar e mais um fornecedor).

**Revisão em 29/11/2026: Microsoft Foundry e dois modelos.** Por custo, os modelos rodam no Microsoft Foundry: `claude-sonnet-5-5` para as tarefas críticas (gerar e revisar questões, ler provas, corrigir redação) e `gpt-6-luna` (US$ 0,10 / 0,50) para as tarefas curtas e frequentes. O Claude Haiku não estava disponível na assinatura. O mapa tarefa → modelo fica em `src/ai/models.ts`. O Groq (plano grátis) fica para testes, mais adiante.

**Consequências:** um fornecedor só, e o mesmo pipeline serve para prova, gabarito e caderno. Custo estimado de ~US$ 0,25–0,50 por prova. Precisamos medir a qualidade com 3 provas reais antes de importar em massa. O uso de modelos mais baratos (Haiku/Sonnet 5.5) por tarefa fica para depois da medição no conjunto de avaliação.
