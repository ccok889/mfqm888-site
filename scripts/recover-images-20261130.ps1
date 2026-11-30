param([Parameter(Mandatory)][string[]]$TaskId)
$ErrorActionPreference = 'Stop'
$key = $env:APINEBULA_IMAGE_API_KEY
if (!$key) { $key = (Get-Content "$env:USERPROFILE/.codex/apinebula-image-key" -Raw).Trim() }
$folder = Join-Path (Split-Path $PSScriptRoot -Parent) '../news-originals-20261130'
New-Item -ItemType Directory -Path $folder -Force | Out-Null
foreach ($id in $TaskId) {
    try {
        $result = Invoke-RestMethod "https://apinebula.ai/v1/image-tasks/${id}?detail=true" -Headers @{ Authorization = "Bearer $key" } -MaximumRetryCount 3 -RetryIntervalSec 2 -TimeoutSec 15
        $items = $result.detail.data ?? $result.data
        $url = $items[0].download_url ?? $items[0].url
        if ($url) {
            Invoke-WebRequest $url -OutFile (Join-Path $folder "$id.png") -MaximumRetryCount 3 -RetryIntervalSec 2 -TimeoutSec 30
        }
        $details = $result | ConvertTo-Json -Depth 20 -Compress
        $matches = @(Get-Content (Join-Path $PSScriptRoot 'news-20261130.json') -Raw | ConvertFrom-Json | Where-Object { $details.Contains($_.scene) })
        [pscustomobject]@{ id = $id; status = $result.status; downloaded = [bool]$url; slug = $matches.slug }
    } catch {
        Write-Warning "$id could not be retrieved ($($_.Exception.GetType().Name))"
    }
}
