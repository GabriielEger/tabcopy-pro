$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$AhkDir = Join-Path $Root "AutoHotkey"
$IconPath = Join-Path $AhkDir "TabCopy.ico"

Write-Host "1. Generating multi-resolution icon ($IconPath)..."
python -B (Join-Path $PSScriptRoot "Build-Icon.py")
if ($LASTEXITCODE -ne 0) { throw "Failed to build TabCopy.ico" }

$Ahk2ExeCandidates = @(
    "$env:ProgramFiles\AutoHotkey\v2\Compiler\Ahk2Exe.exe",
    "$env:ProgramFiles\AutoHotkey\Compiler\Ahk2Exe.exe",
    "${env:ProgramFiles(x86)}\AutoHotkey\Compiler\Ahk2Exe.exe",
    "$env:LocalAppData\Programs\AutoHotkey\v2\Compiler\Ahk2Exe.exe",
    "$env:LocalAppData\Programs\AutoHotkey\Compiler\Ahk2Exe.exe"
)
$Ahk2Exe = $Ahk2ExeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $Ahk2Exe) {
    throw "Ahk2Exe.exe not found. Install AutoHotkey v2 with Ahk2Exe compiler."
}

$BaseCandidates = @(
    "$env:ProgramFiles\AutoHotkey\v2\AutoHotkey64.exe",
    "$env:LocalAppData\Programs\AutoHotkey\v2\AutoHotkey64.exe",
    "$env:ProgramFiles\AutoHotkey\v2\AutoHotkey32.exe"
)
$BaseExe = $BaseCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $BaseExe) {
    throw "AutoHotkey v2 base executable (AutoHotkey64.exe) not found."
}

Write-Host "Compiler: $Ahk2Exe"
Write-Host "Base:     $BaseExe"

$Targets = @(
    @{ In = (Join-Path $AhkDir "TabCopy.ahk");     Out = (Join-Path $AhkDir "TabCopy.exe") },
    @{ In = (Join-Path $AhkDir "ProofWorker.ahk"); Out = (Join-Path $AhkDir "ProofWorker.exe") }
)

foreach ($t in $Targets) {
    Write-Host "Compiling $($t.In) -> $($t.Out)..."
    & $Ahk2Exe /in $t.In /out $t.Out /icon $IconPath /base $BaseExe /silent verbose
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $t.Out)) {
        throw "Compilation failed for $($t.In) (exit code $LASTEXITCODE)"
    }
    $size = (Get-Item $t.Out).Length
    Write-Host "  OK: $($t.Out) ($size bytes)"
}

Write-Host "Done! Standalone executables ready in AutoHotkey\."
