# 002 — Claude para IA e para OCR de provas

**Contexto:** precisamos ler provas em PDF (inclusive escaneadas, em duas colunas), fotos de gabarito escrito à mão e de cadernos, e devolver **estrutura** (questão, alternativas, gabarito), não só texto.

**Decisão:** usar a API do Claude (modelo padrão `claude-opus-5-5`) lendo o PDF ou a imagem direto, com saída estruturada validada por zod. Lotes de importação rodam pela Batch API (50% mais barata). Chamadas só no servidor.

**Alternativas:** Tesseract (grátis, mas se perde em layout de duas colunas e não estrutura nada); Google Document AI ou Azure Document Intelligence (bom OCR, mas exige uma segunda etapa de IA para estruturar e mais um fornecedor).

**Revisão em 29/11/2026: Microsoft Foundry e dois modelos.** Por custo, os modelos rodam no Microsoft Foundry: `claude-sonnet-5-5` para as tarefas críticas (gerar e revisar questões, ler provas, corrigir redação) e `gpt-6-luna` (US$ 0,10 / 0,50) para as tarefas curtas e frequentes. O Claude Haiku não estava disponível na assinatura. O mapa tarefa → modelo fica em `src/ai/models.ts`. O Groq (plano grátis) fica para testes, mais adiante.

**Consequências:** um fornecedor só, e o mesmo pipeline serve para prova, gabarito e caderno. Custo estimado de ~US$ 0,25–0,50 por prova. Precisamos medir a qualidade com 3 provas reais antes de importar em massa. O uso de modelos mais baratos (Haiku/Sonnet 5.5) por tarefa fica para depois da medição no conjunto de avaliação.

**Revisão em 29/11/2026: modo dev no Groq (grátis).** Para não pagar a cada teste, `AI_MODE=dev` (padrão) manda as tarefas para o Groq: `openai/gpt-oss-120b` para gerar e revisar questões e corrigir redação, `openai/gpt-oss-20b` para as frequentes. Tarefas com PDF não existem no Groq e ficam **bloqueadas** em dev, a menos que se rode com `AI_ALLOW_PAID=1`. `AI_MODE=prod` usa o Foundry.

Primeira comparação (mesmo eval, 29/11):
- **Conferir resposta / me explica:** Groq acertou os 4 vereditos, inclusive a tentativa de injeção. Qualidade próxima do Luna, mas linguagem um pouco menos natural.
- **Gerar questões:** Sonnet 6/6 aprovadas nas regras automáticas, com distratores bons. gpt-oss-120b 3/6, com gabarito sem base literal na fonte, distratores curtos e alternativas numeradas. **Para produção, geração de questões continua no Sonnet.**
