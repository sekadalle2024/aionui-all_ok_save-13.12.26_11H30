# Script de sauvegarde ClaraVerse vers GitHub
# Repository: https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git

Write-Host "=== Sauvegarde ClaraVerse vers GitHub ===" -ForegroundColor Cyan

# 1. Vérifier l'état actuel de Git
Write-Host "`n[1/7] Vérification de l'état Git..." -ForegroundColor Yellow
git status

# 2. Voir la branche actuelle
Write-Host "`n[2/7] Branche actuelle:" -ForegroundColor Yellow
$currentBranch = git branch --show-current
Write-Host "Branche: $currentBranch" -ForegroundColor Green

# 3. Ajouter tous les fichiers
Write-Host "`n[3/7] Ajout de tous les fichiers..." -ForegroundColor Yellow
git add .
Write-Host "Fichiers ajoutés avec succès" -ForegroundColor Green

# 4. Créer un commit avec timestamp
Write-Host "`n[4/7] Création du commit..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm"
$commitMessage = "Sauvegarde ClaraVerse - Version $timestamp"
git commit -m $commitMessage
Write-Host "Commit créé: $commitMessage" -ForegroundColor Green

# 5. Configurer le repository distant
Write-Host "`n[5/7] Configuration du repository distant..." -ForegroundColor Yellow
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

# 6. Vérifier la connexion
Write-Host "`n[6/7] Vérification de la connexion..." -ForegroundColor Yellow
git remote -v
Write-Host "Remote configuré avec succès" -ForegroundColor Green

# 7. Envoyer vers GitHub
Write-Host "`n[7/7] Envoi vers GitHub..." -ForegroundColor Yellow
Write-Host "Branche à pousser: $currentBranch" -ForegroundColor Cyan

# Demander confirmation
$confirm = Read-Host "`nVoulez-vous pousser vers GitHub? (O/N)"
if ($confirm -eq "O" -or $confirm -eq "o") {
    git push -u origin $currentBranch
    Write-Host "`n=== Sauvegarde terminée avec succès! ===" -ForegroundColor Green
} else {
    Write-Host "`n=== Opération annulée par l'utilisateur ===" -ForegroundColor Yellow
}

Write-Host "`nRepository: $repoUrl" -ForegroundColor Cyan
Write-Host "Branche: $currentBranch" -ForegroundColor Cyan
