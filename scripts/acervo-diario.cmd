@echo off
rem Checagem automática dos insumos locais, todo dia (tarefa do Windows "CadernoEstudos-Acervo", 7h30; se o PC estiver
rem desligado, roda quando ligar). Só trabalha nos arquivos NOVOS da pasta E:\insumos\downloads:
rem   1. indexa (texto + OCR grátis, tira a marca d'água do site de download)
rem   2. organiza as provas novas em questões e lê o gabarito oficial (IA paga, centavos; autorizado pelo dono)
rem   3. a IA responde as questões que ficaram sem gabarito (vão para conferência)
rem   4. outra IA (grátis) confere às cegas; o que as duas concordam com confiança alta é aprovado sozinho
rem   5. organiza as questões novas por matéria e assunto (IA paga, centavos)
rem   6. cards automáticos e figuras das aulas guiadas novas (IA paga, ~US$ 0,001 por assunto)
cd /d "%~dp0.."
if not exist logs mkdir logs
echo ==== %date% %time% >> logs\acervo-diario.log
call npx tsx scripts/acervo/indexar.mts "E:\insumos\downloads" >> logs\acervo-diario.log 2>&1
set AI_MODE=prod
set ACERVO_PAUSA_MS=300
call npx tsx scripts/acervo/processar.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/acervo/resolver-pendentes.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/acervo/conferir.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/acervo/classificar.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/acervo/mapear-assuntos.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/questions/conferir.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/acervo/completude.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/cards/gerar.mts >> logs\acervo-diario.log 2>&1
call npx tsx scripts/aulas/ilustrar.mts >> logs\acervo-diario.log 2>&1
