# O que cada plano pode acessar

Regras no código (a fonte da verdade): `src/domain/access.ts` (o que cada nível pode) e `src/domain/quota.ts` (cotas mensais de IA).
Toda ação no servidor confere o nível antes de executar; a tela só esconde/mostra.

| Recurso | Grátis (30 dias) | Essencial (R$ 29,99) | Essencial + IA+ (R$ 39,98) | Sem plano (modo leitura) |
|---|---|---|---|---|
| Edital, Jornada, caderno, cards (sem IA) | ✓ | ✓ | ✓ | só ver e baixar |
| Questões inéditas (banco revisado) | ✓ | ✓ | ✓ | — |
| **Provas anteriores** (questões reais com gabarito) | ✓ | ✓ | ✓ | — |
| Simulado no formato do edital | 1 (simulado final) | ✓ | ✓ | — |
| IA básica: conferir resposta, me explica | 100/mês | 300/mês | 600/mês | — |
| **Analisar o texto** (interpretação: tipo, tese, parágrafos) | 10/mês (para experimentar) | — (mostra o IA+) | 150/mês | — |
| Caderno → cards (IA) | 5/mês | — | 60/mês | — |
| Correção de redação (IA) | 2/mês | — | 12/mês | — |
| Concursos ao mesmo tempo | 1 | 1 | até 3 | — |

Notas:
- **Analisar o texto** usa cache: a análise de um texto é feita uma vez e reaproveitada. Quem pega do cache não gasta cota, mas continua precisando ter o recurso no plano (Essencial vê o convite do IA+).
- **Provas anteriores**: as tabelas `source_*` ficam fechadas para o aluno; o servidor entrega só questões aprovadas e só revela o gabarito depois da resposta. Respostas dadas pela IA (provas sem gabarito oficial) só aparecem depois de revisadas em Admin → Provas anteriores.
- Questões de lei de provas com mais de 5 anos mostram o aviso "a lei pode ter mudado".
