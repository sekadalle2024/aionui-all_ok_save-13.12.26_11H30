# Script d'initialisation Git et sauvegarde vers GitHub
# Repository: https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git

Write-Host "=== Initialisation Git et Sauvegarde ClaraVerse ===" -ForegroundColor Cyan

# 0. Vérifier si Git est déjà initialisé
Write-Host "`n[0/8] Vérification de l'état Git..." -ForegroundColor Yellow
$gitExists = Test-Path ".git"

if (-not $gitExists) {
    Write-Host "Repository Git non trouvé. Initialisation en cours..." -ForegroundColor Yellow
    git init
    Write-Host "Repository Git initialisé avec succès!" -ForegroundColor Green
} else {
    Write-Host "Repository Git déjà existant" -ForegroundColor Green
}

# 1. Vérifier l'état actuel
Write-Host "`n[1/8] État des fichiers:" -ForegroundColor Yellow
git status

# 2. Voir/Créer la branche
Write-Host "`n[2/8] Gestion des branches..." -ForegroundColor Yellow
$currentBranch = git branch --show-current

if ([string]::IsNullOrEmpty($currentBranch)) {
    Write-Host "Aucune branche trouvée. Création de la branche 'main'..." -ForegroundColor Yellow
    $currentBranch = "main"
} else {
    Write-Host "Branche actuelle: $currentBranch" -ForegroundColor Green
}

# 3. Ajouter tous les fichiers
Write-Host "`n[3/8] Ajout de tous les fichiers..." -ForegroundColor Yellow
git add .
Write-Host "Fichiers ajoutés avec succès" -ForegroundColor Green

# 4. Créer un commit avec timestamp
Write-Host "`n[4/8] Création du commit..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm"
$commitMessage = "Sauvegarde ClaraVerse - Version $timestamp"
git commit -m $commitMessage

$commitResult = $LASTEXITCODE
if ($commitResult -eq 0) {
    Write-Host "Commit créé: $commitMessage" -ForegroundColor Green
} else {
    Write-Host "Aucun changement à commiter ou commit déjà effectué" -ForegroundColor Yellow
}

# 5. Renommer la branche en 'main' si nécessaire (bonne pratique)
Write-Host "`n[5/8] Vérification de la branche principale..." -ForegroundColor Yellow
$defaultBranch = git branch --show-current
if ($defaultBranch -eq "master") {
    Write-Host "Renommage de 'master' en 'main'..." -ForegroundColor Yellow
    git branch -M main
    $currentBranch = "main"
} elseif ([string]::IsNullOrEmpty($defaultBranch)) {
    git branch -M main
    $currentBranch = "main"
}
Write-Host "Branche: $currentBranch" -ForegroundColor Green

# 6. Configurer le repository distant
Write-Host "`n[6/8] Configuration du repository distant..." -ForegroundColor Yellow
$repoUrl = "https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git"

# Vérifier si origin existe déjà
$remoteExists = git remote | Select-String "origin"
if ($remoteExists) {
    Write-Host "Mise à jour de l'URL origin existante..." -ForegroundColor Cyan
    git remote set-url origin $repoUrl
} else {
    Write-Host "Ajout du remote origin..." -ForegroundColor Cyan
    git remote add origin $repoUrl
}

# 7. Vérifier la connexion
Write-Host "`n[7/8] Vérification de la connexion..." -ForegroundColor Yellow
git remote -v
Write-Host "Remote configuré avec succès" -ForegroundColor Green

# 8. Instructions finales
Write-Host "`n[8/8] Prêt pour le push!" -ForegroundColor Yellow
Write-Host "`nRepository configuré:" -ForegroundColor Cyan
Write-Host "  URL: $repoUrl" -ForegroundColor White
Write-Host "  Branche: $currentBranch" -ForegroundColor White

Write-Host "`n=== Pour pousser vers GitHub, exécutez: ===" -ForegroundColor Green
Write-Host "git push -u origin $currentBranch" -ForegroundColor Yellow

Write-Host "`nNote: Vous aurez besoin de vos identifiants GitHub ou d'un token personnel" -ForegroundColor Cyan
Write-Host "Pour créer un token: GitHub > Settings > Developer settings > Personal access tokens" -ForegroundColor Cyan
