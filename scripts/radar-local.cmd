@echo off
rem Radar de editais rodando no PC do dono (o site do IBAM recusa servidores de nuvem). Agendado no Windows:
rem   tarefa "CadernoEstudos-Radar", todo dia 7h; se o PC estiver desligado, roda quando ligar.
cd /d "%~dp0.."
if not exist logs mkdir logs
echo ==== %date% %time% >> logs\radar.log
call npm run radar >> logs\radar.log 2>&1
