param(
    [string]$Message = "Publish updated leetlingo-mascot.riv"
)

$ErrorActionPreference = "Stop"
$Rive = "C:\Users\karthikkrazy\.rive\bin\rive.exe"

# 1. Create a fresh workspace with a random ID
$rand = -join ((48..57) + (97..102) | Get-Random -Count 8 | ForEach-Object { [char]$_ })
$wsName = "leetlingo-$rand"
Write-Host "Creating workspace: $wsName"
& $Rive workspace create $wsName

# 2. Verify and publish .riv
& $Rive . --verify
& $Rive . --publish

# 3. Commit and push to GitHub
git add scene.rml
git add -f build/leetlingo-mascot.riv
git commit -m $Message
git push
