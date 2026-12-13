# Guide de Sauvegarde GitHub - ClaraVerse

## Repository Cible
**URL:** https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git

## Utilisation du Script Automatique

### Option 1: Script PowerShell (Recommandé)
```powershell
.\push-to-github.ps1
```

Le script va:
1. Vérifier l'état Git
2. Afficher la branche actuelle
3. Ajouter tous les fichiers (`git add .`)
4. Créer un commit avec timestamp automatique
5. Configurer le repository distant
6. Vérifier la connexion
7. Demander confirmation avant de pousser

### Option 2: Commandes Manuelles

```powershell
# 1. Vérifier l'état
git status

# 2. Voir votre branche
git branch

# 3. Ajouter tous les fichiers
git add .

# 4. Créer un commit
git commit -m "Sauvegarde ClaraVerse - Version $(Get-Date -Format 'yyyy-MM-dd_HH-mm')"

# 5. Configurer le repository (si première fois ou changement)
git remote set-url origin https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git

# OU si origin n'existe pas encore:
git remote add origin https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git

# 6. Vérifier la connexion
git remote -v

# 7. Envoyer vers GitHub (remplacez VOTRE_BRANCHE par le nom de votre branche)
git push -u origin VOTRE_BRANCHE
```

## Prérequis

### Vérifier l'installation de Git
```powershell
git --version
```

### Configuration Git (si première utilisation)
```powershell
git config --global user.name "Votre Nom"
git config --global user.email "votre.email@example.com"
```

### Authentification GitHub

#### Option A: Token Personnel (Recommandé)
1. Aller sur GitHub → Settings → Developer settings → Personal access tokens
2. Générer un nouveau token (classic)
3. Cocher: `repo` (tous les sous-items)
4. Copier le token
5. Lors du push, utiliser le token comme mot de passe

#### Option B: GitHub CLI
```powershell
# Installer GitHub CLI
winget install --id GitHub.cli

# Se connecter
gh auth login
```

## Dépannage

### Erreur: "remote origin already exists"
```powershell
git remote set-url origin https://github.com/sekadalle2024/aionui-all_ok_save-13.12.26_11H30.git
```

### Erreur: "failed to push some refs"
```powershell
# Récupérer d'abord les changements distants
git pull origin VOTRE_BRANCHE --rebase

# Puis pousser à nouveau
git push -u origin VOTRE_BRANCHE
```

### Voir toutes les branches
```powershell
git branch -a
```

### Changer de branche
```powershell
git checkout nom-de-la-branche
```

## Bonnes Pratiques

1. **Commits fréquents**: Commitez régulièrement avec des messages descriptifs
2. **Vérification avant push**: Toujours vérifier `git status` avant de pousser
3. **Branches séparées**: Utilisez des branches pour différentes fonctionnalités
4. **Pull avant Push**: Récupérez les changements distants avant de pousser
5. **Sauvegardes multiples**: Comme vous le faites, maintenir plusieurs repositories de sauvegarde

## Historique des Sauvegardes

| Date | Repository | Branche | Notes |
|------|-----------|---------|-------|
| Initial | n8n_node | - | Branche initiale |
| Actuel | aionui-all_ok_save-13.12.26_11H30 | À définir | Nouvelle sauvegarde |

## Notes
- C'est un nouveau repository différent du repo source
- Plusieurs sauvegardes sont maintenues pour sécurité
- Le script ajoute automatiquement un timestamp au commit
