@echo off
echo === Sauvegarde ClaraVerse vers GitHub ===
echo.
echo [1/5] Ajout des fichiers...
git add . >nul 2>&1
echo Fichiers ajoutes!
echo.
echo [2/5] Creation du commit...
git commit -m "Sauvegarde ClaraVerse - %date% %time%"
echo.
echo [3/5] Configuration du remote...
git remote remove origin >nul 2>&1
git remote add origin https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git
echo Remote configure!
echo.
echo [4/5] Renommage de la branche en main...
git branch -M main
echo.
echo [5/5] Push vers GitHub...
echo.
echo Branche: main
echo Repository: https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git
echo.
echo Appuyez sur une touche pour lancer le push (vous aurez besoin de vos identifiants GitHub)...
pause
git push -u origin main
echo.
echo === Sauvegarde terminee! ===
pause
