$ErrorActionPreference = "Stop"
$Rive = "C:\Users\karthikkrazy\.rive\bin\rive.exe"

$workspaces = & $Rive workspace --json | ForEach-Object { $_ | ConvertFrom-Json }
foreach ($ws in $workspaces) {
    Write-Host "Workspace: $($ws.name) ($($ws.id))"
    & $Rive workspace delete $ws.id
}
