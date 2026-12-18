# Run as the current Windows user. No administrator privileges needed.
param([string]$ExtensionIds)
$ErrorActionPreference = 'Stop'
if (-not $ExtensionIds) { $ExtensionIds = Read-Host 'Cole o ID da extensao TabCopy 0.6.0 (se houver varios IDs, separe por virgula)' }
$ids = @($ExtensionIds -split '[,;\s]+' | Where-Object { $_ } | Select-Object -Unique)
if ($ids.Count -eq 0 -or @($ids | Where-Object { $_ -cnotmatch '^[a-p]{32}$' }).Count -gt 0) { throw 'ID invalido. Consulte chrome://extensions.' }
$arch = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
$binary = switch ($arch) { 'AMD64' {'tabcopy-host-amd64.exe'} 'ARM64' {'tabcopy-host-arm64.exe'} 'x86' {'tabcopy-host-386.exe'} default {throw "Arquitetura nao suportada: $arch"} }
$exe = Join-Path $PSScriptRoot $binary
if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { throw 'Executavel do host ausente.' }
# Use versioned install directories; source package can be moved afterward.
$dir = Join-Path $env:LOCALAPPDATA 'TabCopy\Host\0.6.0'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$target = Join-Path $dir 'tabcopy-host.exe'
Copy-Item -LiteralPath $exe -Destination $target -Force
$manifest = Join-Path $dir 'com.tabcopy.local.json'
$origins = @($ids | ForEach-Object { "chrome-extension://$_/" })
$config = [ordered]@{name='com.tabcopy.local';description='TabCopy local transaction broker';path=$target;type='stdio';allowed_origins=$origins}
[System.IO.File]::WriteAllText($manifest, ($config | ConvertTo-Json -Depth 4), (New-Object System.Text.UTF8Encoding($false)))
$key = 'HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.tabcopy.local'
New-Item -Path $key -Force | Out-Null
Set-Item -Path $key -Value $manifest
Write-Host 'Host registrado para os IDs informados. Reinicie/recarregue a extensao em cada perfil.'
Write-Host 'Nao precisa manter o instalador aberto.'
