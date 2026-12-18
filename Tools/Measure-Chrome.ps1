# Manual diagnostic; no network, URLs, process command lines or persistent service.
param(
    [ValidateRange(10,600)][int]$Seconds = 60,
    [ValidateRange(1,10)][int]$Interval = 1,
    [string]$Label = 'sample',
    [string]$Output = (Join-Path (Get-Location) ('TabCopy-perf-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.csv'))
)
$ErrorActionPreference = 'Stop'
if (Test-Path -LiteralPath $Output) { throw "Arquivo já existe: $Output" }
$rows = [System.Collections.Generic.List[object]]::new()
$prior = @{}
$watch = [Diagnostics.Stopwatch]::StartNew()
$last = 0.0
$cores = [Environment]::ProcessorCount
while ($true) {
    $now = $watch.Elapsed.TotalSeconds
    $current = @{}
    $delta = 0.0; $private = 0L; $working = 0L; $count = 0
    foreach ($p in @(Get-Process -Name chrome -ErrorAction SilentlyContinue)) {
        try {
            $key = "$($p.Id):$($p.StartTime.Ticks)"
            $cpu = [double]$p.TotalProcessorTime.TotalSeconds
            $private += $p.PrivateMemorySize64; $working += $p.WorkingSet64; $count++
            $current[$key] = $cpu
            if ($prior.ContainsKey($key)) { $delta += [Math]::Max(0, $cpu - $prior[$key]) }
        } catch { continue }
    }
    $cpuPct = if ($rows.Count -gt 0 -and $now -gt $last) { [Math]::Round(100 * $delta / (($now - $last) * $cores), 2) } else { $null }
    $rows.Add([pscustomobject]@{Label=$Label;ElapsedSeconds=[Math]::Round($now,2);ChromeProcesses=$count;CPUPercentMachine=$cpuPct;PrivateMiB=[Math]::Round($private/1MB,1);WorkingSetMiB=[Math]::Round($working/1MB,1)})
    if ($now -ge $Seconds) { break }
    $prior=$current; $last=$now
    Start-Sleep -Seconds $Interval
}
# CreateNew prevents overwrite even if another process created the path meanwhile.
$stream = [IO.File]::Open([IO.Path]::GetFullPath($Output), [IO.FileMode]::CreateNew)
try {
    $writer = [IO.StreamWriter]::new($stream, [Text.UTF8Encoding]::new($true))
    try { $rows | ConvertTo-Csv -NoTypeInformation | ForEach-Object { $writer.WriteLine($_) } }
    finally { $writer.Dispose() }
} finally { $stream.Dispose() }
Write-Host "CSV gravado: $Output"
