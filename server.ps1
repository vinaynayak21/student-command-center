param(
    [int]$Port = 3800
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DataDir = Join-Path $RootDir "data"
$StorePath = Join-Path $DataDir "store.json"
$EnvPath = Join-Path $RootDir ".env"

if (-not (Test-Path $DataDir)) {
    New-Item -ItemType Directory -Path $DataDir -Force | Out-Null
}

# Load .env if present
$EnvVars = @{}
if (Test-Path $EnvPath) {
    Get-Content $EnvPath -Encoding UTF8 | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $parts = $line.Split("=", 2)
            $EnvVars[$parts[0].Trim()] = $parts[1].Trim().Trim('"').Trim("'")
        }
    }
}

function Get-GeminiKey($Request) {
    $headerKey = $Request.Headers["X-Gemini-Key"]
    if (-not [string]::IsNullOrWhiteSpace($headerKey)) { return $headerKey.Trim() }
    if ($EnvVars.ContainsKey("GEMINI_API_KEY") -and -not [string]::IsNullOrWhiteSpace($EnvVars["GEMINI_API_KEY"])) {
        return $EnvVars["GEMINI_API_KEY"]
    }
    if (-not [string]::IsNullOrWhiteSpace($env:GEMINI_API_KEY)) {
        return $env:GEMINI_API_KEY
    }
    return $null
}

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".webp" = "image/webp"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
}

function Send-Json($Response, [int]$StatusCode, $Payload) {
    $json = if ($Payload -is [string]) { $Payload } else { $Payload | ConvertTo-Json -Depth 20 -Compress }
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $Response.StatusCode = $StatusCode
    $Response.ContentType = "application/json; charset=utf-8"
    $Response.Headers.Add("Access-Control-Allow-Origin", "*")
    $Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    $Response.Headers.Add("Access-Control-Allow-Headers", "Content-Type, X-Gemini-Key")
    $Response.ContentLength64 = $bytes.Length
    $Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $Response.OutputStream.Close()
}

function Read-Body($Request) {
    $reader = New-Object System.IO.StreamReader($Request.InputStream, [System.Text.Encoding]::UTF8)
    $body = $reader.ReadToEnd()
    $reader.Close()
    return $body
}

$Listener = New-Object System.Net.HttpListener
$Prefix = "http://localhost:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "Student Command Center AI server running at $Prefix" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor DarkGray

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response
        $Method = $Request.HttpMethod.ToUpperInvariant()
        $Path = $Request.Url.AbsolutePath

        try {
            if ($Method -eq "OPTIONS") {
                Send-Json $Response 200 @{ ok = $true }
                continue
            }

            if ($Path -eq "/api/health" -and $Method -eq "GET") {
                $hasKey = -not [string]::IsNullOrWhiteSpace((Get-GeminiKey $Request))
                Send-Json $Response 200 @{
                    ok           = $true
                    service      = "student-command-center-ai"
                    aiConfigured = $hasKey
                    provider     = if ($hasKey) { "gemini" } else { "local-heuristic" }
                    timestamp    = (Get-Date).ToString("o")
                }
                continue
            }

            if ($Path -eq "/api/state" -and $Method -eq "GET") {
                if (Test-Path $StorePath) {
                    $raw = Get-Content $StorePath -Raw -Encoding UTF8
                    Send-Json $Response 200 $raw
                } else {
                    Send-Json $Response 200 @{ exists = $false }
                }
                continue
            }

            if ($Path -eq "/api/state" -and $Method -eq "PUT") {
                $body = Read-Body $Request
                if ([string]::IsNullOrWhiteSpace($body)) {
                    Send-Json $Response 400 @{ error = "Empty request body" }
                    continue
                }
                # Validate JSON before saving
                $null = $body | ConvertFrom-Json
                [System.IO.File]::WriteAllText($StorePath, $body, [System.Text.UTF8Encoding]::new($false))
                Send-Json $Response 200 @{ ok = $true; savedAt = (Get-Date).ToString("o") }
                continue
            }

            if ($Path -eq "/api/reset" -and $Method -eq "POST") {
                if (Test-Path $StorePath) {
                    Remove-Item $StorePath -Force
                }
                Send-Json $Response 200 @{ ok = $true; reset = $true }
                continue
            }

            if ($Path -eq "/api/config/ai" -and $Method -eq "POST") {
                $body = Read-Body $Request | ConvertFrom-Json
                $newKey = [string]$body.apiKey
                if ([string]::IsNullOrWhiteSpace($newKey)) {
                    $EnvVars.Remove("GEMINI_API_KEY") | Out-Null
                    $env:GEMINI_API_KEY = ""
                    if (Test-Path $EnvPath) {
                        $lines = Get-Content $EnvPath -Encoding UTF8 | Where-Object { -not $_.Trim().StartsWith("GEMINI_API_KEY=") }
                        [System.IO.File]::WriteAllLines($EnvPath, $lines, [System.Text.UTF8Encoding]::new($false))
                    }
                    Send-Json $Response 200 @{ ok = $true; aiConfigured = $false }
                    continue
                }
                $trimmed = $newKey.Trim()
                $EnvVars["GEMINI_API_KEY"] = $trimmed
                $existingLines = if (Test-Path $EnvPath) {
                    Get-Content $EnvPath -Encoding UTF8 | Where-Object { -not $_.Trim().StartsWith("GEMINI_API_KEY=") }
                } else { @() }
                $updatedLines = @($existingLines) + @("GEMINI_API_KEY=$trimmed")
                [System.IO.File]::WriteAllLines($EnvPath, $updatedLines, [System.Text.UTF8Encoding]::new($false))
                Send-Json $Response 200 @{ ok = $true; aiConfigured = $true }
                continue
            }

            if ($Path -eq "/api/ai/generate" -and $Method -eq "POST") {
                $apiKey = Get-GeminiKey $Request
                if ([string]::IsNullOrWhiteSpace($apiKey)) {
                    Send-Json $Response 501 @{
                        configured = $false
                        error      = "Live AI is not configured. Add GEMINI_API_KEY in Settings or .env to enable Gemini."
                    }
                    continue
                }

                $body = Read-Body $Request | ConvertFrom-Json
                $contents = @()

                if ($body.messages -and $body.messages.Count -gt 0) {
                    foreach ($m in $body.messages) {
                        $parts = @()
                        if (-not [string]::IsNullOrWhiteSpace($m.text)) {
                            $parts += @{ text = [string]$m.text }
                        }
                        if (-not [string]::IsNullOrWhiteSpace($m.imageBase64)) {
                            $mime = if ($m.imageMime) { [string]$m.imageMime } else { "image/png" }
                            $parts += @{
                                inline_data = @{
                                    mime_type = $mime
                                    data      = [string]$m.imageBase64
                                }
                            }
                        }
                        $roleName = if ($m.role -eq "model" -or $m.role -eq "assistant") { "model" } else { "user" }
                        if ($parts.Count -gt 0) {
                            $contents += @{ role = $roleName; parts = $parts }
                        }
                    }
                } elseif (-not [string]::IsNullOrWhiteSpace($body.prompt)) {
                    $contents += @{ role = "user"; parts = @(@{ text = [string]$body.prompt }) }
                } else {
                    Send-Json $Response 400 @{ error = "Missing prompt or messages" }
                    continue
                }

                $payloadObj = @{
                    contents = $contents
                    generationConfig = @{
                        temperature     = 0.7
                        maxOutputTokens = if ($body.maxTokens) { [int]$body.maxTokens } else { 1500 }
                    }
                }
                if (-not [string]::IsNullOrWhiteSpace($body.systemInstruction)) {
                    $payloadObj.system_instruction = @{ parts = @(@{ text = [string]$body.systemInstruction }) }
                }

                $payload = $payloadObj | ConvertTo-Json -Depth 12
                $models = @("gemini-2.0-flash", "gemini-1.5-flash")
                $aiResp = $null
                $usedModel = $models[0]
                $lastErr = $null

                foreach ($mdl in $models) {
                    try {
                        $geminiUrl = "https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=$apiKey"
                        $aiResp = Invoke-RestMethod -Uri $geminiUrl -Method Post -ContentType "application/json" -Body $payload -TimeoutSec 35
                        $usedModel = $mdl
                        break
                    } catch {
                        $lastErr = $_
                    }
                }

                if (-not $aiResp) {
                    $errMsg = if ($lastErr) { $lastErr.Exception.Message } else { "Gemini API request failed" }
                    Send-Json $Response 502 @{
                        configured = $true
                        error      = "Gemini API error: $errMsg"
                    }
                    continue
                }

                $text = $aiResp.candidates[0].content.parts[0].text
                Send-Json $Response 200 @{
                    configured = $true
                    provider   = $usedModel
                    text       = $text
                }
                continue
            }

            if ($Path -eq "/api/code/run" -and $Method -eq "POST") {
                $body = Read-Body $Request | ConvertFrom-Json
                $lang = ([string]$body.language).ToLowerInvariant()
                $code = [string]$body.code
                if ([string]::IsNullOrWhiteSpace($lang) -or [string]::IsNullOrWhiteSpace($code)) {
                    Send-Json $Response 400 @{ error = "Language and code are required." }
                    continue
                }

                $runnerUrl = if ($EnvVars.ContainsKey("CODE_RUNNER_URL") -and -not [string]::IsNullOrWhiteSpace($EnvVars["CODE_RUNNER_URL"])) {
                    $EnvVars["CODE_RUNNER_URL"]
                } else {
                    "https://wandbox.org/api/compile.json"
                }

                $compilerMap = @{
                    "python" = "cpython-3.15.2"
                    "c"      = "gcc-13.2.0-c"
                    "cpp"    = "gcc-13.2.0"
                    "java"   = "openjdk-jdk-21+35"
                }
                if (-not $compilerMap.ContainsKey($lang)) {
                    Send-Json $Response 400 @{ error = "Unsupported language: $lang" }
                    continue
                }

                $preparedCode = $code
                if ($lang -eq "java") {
                    # Wandbox compiles as prog.java; replace public class Main with class Main so standard Main classes run cleanly
                    $preparedCode = [regex]::Replace($preparedCode, "\bpublic\s+class\s+", "class ")
                }

                $wandboxPayload = @{
                    compiler = $compilerMap[$lang]
                    code     = $preparedCode
                    stdin    = if ($body.stdin) { [string]$body.stdin } else { "" }
                } | ConvertTo-Json -Depth 5

                try {
                    $execResp = Invoke-RestMethod -Uri $runnerUrl -Method Post -ContentType "application/json" -Body $wandboxPayload -TimeoutSec 20
                    $exitCode = if ($null -ne $execResp.status) { [int]$execResp.status } else { 0 }
                    $compErr = [string]($execResp.compiler_error)
                    if ([string]::IsNullOrWhiteSpace($compErr) -and -not [string]::IsNullOrWhiteSpace($execResp.compiler_message) -and $exitCode -ne 0) {
                        $compErr = [string]$execResp.compiler_message
                    }
                    Send-Json $Response 200 @{
                        ok      = $true
                        sandbox = $runnerUrl
                        compile = @{
                            code   = if ([string]::IsNullOrWhiteSpace($compErr)) { 0 } else { 1 }
                            stderr = $compErr
                        }
                        run     = @{
                            code   = $exitCode
                            stdout = [string]$execResp.program_output
                            stderr = [string]$execResp.program_error
                        }
                    }
                } catch {
                    Send-Json $Response 503 @{
                        ok    = $false
                        error = "External code execution sandbox is unreachable ($($_.Exception.Message)). Ensure internet access or configure CODE_RUNNER_URL in .env."
                    }
                }
                continue
            }

            # Static file serving
            $relPath = if ($Path -eq "/") { "index.html" } else { $Path.TrimStart("/") }
            if ($relPath.Contains("..")) {
                $Response.StatusCode = 403
                $Response.Close()
                continue
            }

            $filePath = Join-Path $RootDir ($relPath -replace "/", "\")
            if (-not (Test-Path $filePath -PathType Leaf)) {
                # SPA fallback
                $filePath = Join-Path $RootDir "index.html"
            }

            $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
            $contentType = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
            $fileBytes = [System.IO.File]::ReadAllBytes($filePath)
            $Response.StatusCode = 200
            $Response.ContentType = $contentType
            $Response.Headers.Add("Cache-Control", "no-cache")
            $Response.ContentLength64 = $fileBytes.Length
            $Response.OutputStream.Write($fileBytes, 0, $fileBytes.Length)
            $Response.OutputStream.Close()
        }
        catch {
            try {
                Send-Json $Response 500 @{ error = $_.Exception.Message }
            } catch {}
        }
    }
}
finally {
    $Listener.Stop()
    $Listener.Close()
}
