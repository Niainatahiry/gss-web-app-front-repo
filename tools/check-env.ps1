#requires -Version 5.1
<#
.SYNOPSIS
    Verifies that this PC can run the GSS frontend (React 19 + Vite 8).

.DESCRIPTION
    Read-only. Checks Node/npm, dependencies, the API the Vite dev server proxies
    to, the dev port and free disk space.

    Exit code: 0 = no blocking problem, 1 = at least one FAIL.

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\check-env.ps1
#>
[CmdletBinding()]
param()

$ErrorActionPreference = 'Continue'
$Root = (Resolve-Path (Split-Path -Parent $PSScriptRoot)).Path
$script:Ok = 0
$script:Warn = 0
$script:Fail = 0

function Line($state, $name, $detail) {
    $color = switch ($state) { 'PASS' { 'Green' } 'WARN' { 'Yellow' } 'FAIL' { 'Red' } default { 'Gray' } }
    Write-Host ("[{0}] {1,-20} {2}" -f $state, $name, $detail) -ForegroundColor $color
}
function Pass($n, $d) { $script:Ok++;   Line 'PASS' $n $d }
function Warn($n, $d) { $script:Warn++; Line 'WARN' $n $d }
function Fail($n, $d) { $script:Fail++; Line 'FAIL' $n $d }
function Info($n, $d) { Line 'INFO' $n $d }

function Native([scriptblock]$Block) {
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try { $out = & $Block 2>&1 | Out-String } finally { $ErrorActionPreference = $prev }
    return $out
}

function Test-Port([string]$TargetHost, [int]$Port) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $iar = $client.BeginConnect($TargetHost, $Port, $null, $null)
        if (-not $iar.AsyncWaitHandle.WaitOne(1500)) { return $false }
        $client.EndConnect($iar)
        return $true
    } catch { return $false } finally { $client.Close() }
}

Write-Host ""
Write-Host "GSS frontend environment check" -ForegroundColor Cyan
Write-Host ("host    : {0}" -f $env:COMPUTERNAME)
Write-Host ("project : {0}" -f $Root)
Write-Host ("date    : {0}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm'))
Write-Host ""

# ---------------------------------------------------------------- node
$nodeOut = Native { node -v }
if ($nodeOut -match 'v(\d+)\.(\d+)\.(\d+)') {
    $nodeMajor = [int]$Matches[1]
    if ($nodeMajor -ge 20) { Pass 'node' $nodeOut.Trim() }
    else { Fail 'node' "$($nodeOut.Trim()) is too old - Vite 8 needs Node 20.19+ (24 LTS recommended)" }
} else {
    Fail 'node' 'not found on PATH'
}

$npmOut = Native { npm -v }
if ($npmOut -match '(\d+\.\d+\.\d+)') { Pass 'npm' $Matches[1] } else { Fail 'npm' 'not found on PATH' }

# ---------------------------------------------------------------- deps
if (Test-Path (Join-Path $Root 'package-lock.json')) { Pass 'package-lock' 'present (use npm ci)' }
else { Warn 'package-lock' 'missing - npm install will resolve versions freely' }

$nodeModules = Join-Path $Root 'node_modules'
if (Test-Path (Join-Path $nodeModules 'vite')) { Pass 'node_modules' 'installed' }
else { Fail 'node_modules' 'missing - run: npm ci' }

$pkg = Join-Path $Root 'package.json'
if (Test-Path $pkg) {
    $json = Get-Content $pkg -Raw | ConvertFrom-Json
    $missing = @()
    foreach ($s in 'dev', 'build', 'lint') { if (-not $json.scripts.$s) { $missing += $s } }
    if ($missing.Count -eq 0) { Pass 'scripts' 'dev, build, lint' }
    else { Warn 'scripts' ('missing: ' + ($missing -join ', ')) }
} else { Fail 'package.json' 'missing' }

# ---------------------------------------------------------------- vite proxy target
$apiTarget = 'https://127.0.0.1:8000'
$vite = Join-Path $Root 'vite.config.js'
if (Test-Path $vite) {
    $text = Get-Content $vite -Raw
    if ($text -match "target:\s*'([^']+)'") { $apiTarget = $Matches[1] }
    Info 'vite proxy' $apiTarget
} else { Warn 'vite.config.js' 'missing' }

$apiHost = '127.0.0.1'
$apiPort = '8000'
$secure = $true
if ($apiTarget -match '^(https?)://([^:/]+):(\d+)') {
    $secure = $Matches[1] -eq 'https'
    $apiHost = $Matches[2]
    $apiPort = [int]$Matches[3]
}

# ---------------------------------------------------------------- backend reachable
if (Test-Port $apiHost $apiPort) {
    Pass 'api port' ("{0}:{1} open" -f $apiHost, $apiPort)
    $scheme = if ($secure) { 'https' } else { 'http' }
    # Probe /api (API Platform entrypoint) rather than /: the app has no route
    # for / and answers 404, and the first request after a start can be slow
    # while the prod cache warms up.
    $url = "{0}://{1}:{2}/api" -f $scheme, $apiHost, $apiPort
    $curl = (Get-Command curl.exe -ErrorAction SilentlyContinue).Source
    if ($curl) {
        # curl handles the self-signed certificate and HTTP/2 correctly, unlike
        # Invoke-WebRequest on Windows PowerShell 5.1.
        $code = (Native { & $curl -k -s -o NUL -w "%{http_code}" --max-time 20 $url }) -replace '\s', ''
        if ($code -match '^[1-5][0-9]{2}$') { Pass 'api http' ("{0} answered {1}" -f $url, $code) }
        else { Warn 'api http' ("{0} did not answer (curl code '{1}')" -f $url, $code) }
    } else {
        try {
            [System.Net.ServicePointManager]::ServerCertificateValidationCallback = { $true }
            [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12
            $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 20 -ErrorAction Stop
            Pass 'api http' ("{0} answered {1}" -f $url, $resp.StatusCode)
        } catch {
            Warn 'api http' ("{0}: {1}" -f $url, $_.Exception.Message)
        } finally {
            [System.Net.ServicePointManager]::ServerCertificateValidationCallback = $null
        }
    }
} else {
    Fail 'api port' ("nothing listening on {0}:{1} - start the backend first" -f $apiHost, $apiPort)
}

# ---------------------------------------------------------------- dev port
if (Test-Port '127.0.0.1' 5173) { Warn 'port 5173' 'already in use - Vite will pick 5174' }
else { Pass 'port 5173' 'free' }

# ---------------------------------------------------------------- disk
$drive = (Get-Item $Root).PSDrive
$freeGb = [math]::Round($drive.Free / 1GB, 1)
if ($freeGb -ge 2) { Pass 'disk' "$($drive.Name): $freeGb GB free" }
else { Warn 'disk' "$($drive.Name): only $freeGb GB free (reinstall node_modules needs ~200 MB)" }

Write-Host ""
if ($script:Fail -gt 0) {
    Write-Host ("RESULT: {0} failed, {1} warning(s). Fix the FAIL lines before starting." -f $script:Fail, $script:Warn) -ForegroundColor Red
    exit 1
}
Write-Host ("RESULT: OK - {0} checks passed, {1} warning(s)." -f $script:Ok, $script:Warn) -ForegroundColor Green
exit 0
