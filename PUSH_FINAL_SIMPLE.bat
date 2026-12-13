@echo off
chcp 65001 >nul
cls
echo.
echo ═══════════════════════════════════════════════════
echo   SAUVEGARDE CLARAVERSE VERS GITHUB
echo ═══════════════════════════════════════════════════
echo.
echo Repository: aionui-all_ok_save-13.12.26_11H30
echo.

REM Vérifier si Git est initialisé
if not exist ".git" (
    echo [INIT] Initialisation du repository Git...
    git init
    echo.
)

echo [1/6] Ajout des fichiers au staging...
echo (Cette étape peut prendre quelques minutes pour un grand projet)
git add . 
if errorlevel 1 (
    echo ERREUR lors de l'ajout des fichiers!
    pause
    exit /b 1
)
echo ✓ Fichiers ajoutés
echo.

echo [2/6] Création du commit...
git commit -m "Sauvegarde ClaraVerse - %date:~-4,4%-%date:~-7,2%-%date:~-10,2% %time:~0,2%h%time:~3,2%"
if errorlevel 1 (
    echo Note: Aucun changement à commiter ou déjà commité
)
echo.

echo [3/6] Configuration de la branche principale...
git branch -M main
echo ✓ Branche 'main' configurée
echo.

echo [4/6] Configuration du repository distant...
git remote remove origin 2>nul
git remote add origin https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git
if errorlevel 1 (
    echo Tentative de mise à jour de l'URL...
    git remote set-url origin https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git
)
echo ✓ Remote configuré
echo.

echo [5/6] Vérification de la configuration...
git remote -v
echo.
git branch
echo.

echo [6/6] Prêt pour le PUSH!
echo.
echo ═══════════════════════════════════════════════════
echo   ATTENTION
echo ═══════════════════════════════════════════════════
echo.
echo Vous allez pousser vers:
echo   https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git
echo   Branche: main
echo.
echo Vous aurez besoin de:
echo   - Votre nom d'utilisateur GitHub: sekadalle2024
echo   - Votre token personnel (PAS le mot de passe!)
echo.
echo Pour créer un token:
echo   1. GitHub → Settings → Developer settings
echo   2. Personal access tokens → Tokens (classic)
echo   3. Generate new token
echo   4. Cocher: repo (toutes les cases)
echo   5. Generate token et COPIER le token
echo.
echo ═══════════════════════════════════════════════════
echo.
pause
echo.
echo Lancement du push...
echo.
git push -u origin main
echo.
if errorlevel 1 (
    echo.
    echo ═══════════════════════════════════════════════════
    echo   ERREUR DE PUSH
    echo ═══════════════════════════════════════════════════
    echo.
    echo Problèmes possibles:
    echo   1. Identifiants incorrects
    echo   2. Token sans les bonnes permissions
    echo   3. Repository n'existe pas sur GitHub
    echo   4. Pas de connexion internet
    echo.
    echo Solutions:
    echo   - Vérifiez votre token
    echo   - Créez le repository sur GitHub d'abord
    echo   - Vérifiez votre connexion
    echo.
) else (
    echo.
    echo ═══════════════════════════════════════════════════
    echo   ✓ SAUVEGARDE REUSSIE!
    echo ═══════════════════════════════════════════════════
    echo.
    echo Votre code est maintenant sur GitHub:
    echo https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30
    echo.
)
pause
