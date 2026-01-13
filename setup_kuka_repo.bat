@echo off
echo Configurando repositorio Git para KUKA...

REM Atualizar o remote origin para o novo repositorio
git remote set-url origin https://github.com/jacanidjar/robot_demo_kuka.git

REM Adicionar todas as mudancas
git add .

REM Fazer commit das mudancas
git commit -m "Migrated from ABB/RAPID to KUKA/KRL - Updated all code and documentation"

REM Push para o repositorio
git push -u origin main

echo.
echo Concluido! Codigo enviado para https://github.com/jacanidjar/robot_demo_kuka.git
pause
