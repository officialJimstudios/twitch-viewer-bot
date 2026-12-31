# One-time setup: push this folder to GitHub so the cloud VOD bot runs every 6h
# Usage:  .\setup-github.ps1 -Repo "twitch-vod-bot"   (or just .\setup-github.ps1)
param([string]$Repo = "twitch-vod-bot")

Set-Location $PSScriptRoot
git init
git add .
git commit -m "VOD views bot" 2>$null

if (Get-Command gh -ErrorAction SilentlyContinue) {
  gh repo create $Repo --public --source . --push
  Write-Host "Done! GitHub Actions will run every 6 hours automatically." -ForegroundColor Green
  Write-Host "Watch it: https://github.com/$((gh api user --jq .login))/$Repo/actions" -ForegroundColor Cyan
} else {
  Write-Host "GitHub CLI not found. Install it, then run:  gh repo create $Repo --public --source . --push" -ForegroundColor Yellow
  Write-Host "Or create the repo on github.com, then:  git remote add origin https://github.com/YOURNAME/$Repo.git; git push -u origin main" -ForegroundColor Yellow
}