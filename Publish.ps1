# Run only from this application's independent Git checkout.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath '.git')) { throw 'Open the original project folder with its .git directory.' }
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw 'Install GitHub CLI with winget install --id GitHub.cli -e and reopen PowerShell.' }
$login = gh api user --jq .login
if ($LASTEXITCODE -ne 0) { throw 'Run gh auth login --web first.' }
$repo = "$login/mandarin-for-engineers"
Write-Output "GitHub account: $login"
if ((git branch --show-current) -ne 'main') { throw 'Switch to main first.' }
if (git status --porcelain) { throw 'Review and commit local changes before publishing.' }
if (git remote) { throw 'A remote is configured. Inspect git remote -v and use the normal update workflow.' }
$found = gh repo list $login --limit 1000 --json name --jq '.[].name'
if ($LASTEXITCODE -ne 0 -or $found -contains 'mandarin-for-engineers') { throw 'Cannot confirm an unused repository name. Inspect your repository list.' }
gh repo create $repo --public --source=. --remote=origin
if ($LASTEXITCODE -ne 0) { throw 'Repository creation failed. No push attempted.' }
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push -u origin main
if ($LASTEXITCODE -ne 0) { throw 'Push failed. Verify Git authentication and retry git push -u origin main.' }
gh api --method POST "repos/$repo/pages" -f build_type=workflow
if ($LASTEXITCODE -ne 0) { throw 'Set Settings > Pages > Source to GitHub Actions and rerun the workflow.' }
Write-Output "Check https://github.com/$repo/actions and open the deployment link after a successful run."


