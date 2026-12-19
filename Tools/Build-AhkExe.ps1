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

# Stop any running companion processes so Windows does not lock the target .exe files.
foreach ($procName in @("TabCopy", "ProofWorker")) {
    $running = Get-Process -Name $procName -ErrorAction SilentlyContinue
    if ($running) {
        Write-Host "Stopping running $procName.exe..."
        $running | Stop-Process -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 350
    }
}

foreach ($t in $Targets) {
    Write-Host "Syntax-checking $($t.In)..."
    $synErr = Join-Path $env:TEMP ("ahk_syn_" + [guid]::NewGuid().ToString("N") + ".log")
    $chk = Start-Process -FilePath $BaseExe -ArgumentList "/ErrorStdOut=UTF-8 /iLib NUL `"$($t.In)`"" -Wait -PassThru -NoNewWindow -RedirectStandardError $synErr
    $synText = if (Test-Path $synErr) { Get-Content $synErr -Raw -Encoding UTF8 } else { "" }
    Remove-Item $synErr -Force -ErrorAction SilentlyContinue
    if ($chk.ExitCode -ne 0 -or ($synText -and $synText.Trim().Length -gt 0)) {
        if ($synText) { Write-Host $synText -ForegroundColor Red }
        throw "AHK v2 syntax error in $($t.In) (exit code $($chk.ExitCode))"
    }
    Write-Host "Compiling $($t.In) -> $($t.Out)..."
    $ahkOut = Join-Path $env:TEMP ("ahk_out_" + [guid]::NewGuid().ToString("N") + ".log")
    $ahkErr = Join-Path $env:TEMP ("ahk_err_" + [guid]::NewGuid().ToString("N") + ".log")
    $argString = "/in `"$($t.In)`" /out `"$($t.Out)`" /icon `"$IconPath`" /base `"$BaseExe`" /silent verbose"
    $proc = Start-Process -FilePath $Ahk2Exe -ArgumentList $argString -Wait -PassThru -NoNewWindow -RedirectStandardOutput $ahkOut -RedirectStandardError $ahkErr
    $outText = if (Test-Path $ahkOut) { Get-Content $ahkOut -Raw -Encoding UTF8 } else { "" }
    $errText = if (Test-Path $ahkErr) { Get-Content $ahkErr -Raw -Encoding UTF8 } else { "" }
    Remove-Item $ahkOut, $ahkErr -Force -ErrorAction SilentlyContinue
    if ($proc.ExitCode -ne 0 -or -not (Test-Path $t.Out)) {
        if ($outText -and $outText.Trim().Length -gt 0) { Write-Host "Ahk2Exe stdout:`n$outText" -ForegroundColor Yellow }
        if ($errText -and $errText.Trim().Length -gt 0) { Write-Host "Ahk2Exe stderr:`n$errText" -ForegroundColor Red }
        throw "Compilation failed for $($t.In) (exit code $($proc.ExitCode))"
    }
    $size = (Get-Item $t.Out).Length
    Write-Host "  OK: $($t.Out) ($size bytes)"
}

Write-Host "Done! Standalone executables ready in AutoHotkey\."
