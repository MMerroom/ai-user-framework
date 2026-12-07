param(
  [int]$Port = 8000,
  [string]$Root = (Join-Path $PSScriptRoot "..\site"),
  [string]$SubpathPrefix = "/ai-user-framework"
)

$ErrorActionPreference = "Stop"
$resolvedRoot = (Resolve-Path $Root).Path

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".ico"  = "image/x-icon"
  ".txt"  = "text/plain; charset=utf-8"
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()

Write-Host "Serving $resolvedRoot"
Write-Host "  Root preview:    http://127.0.0.1:$Port/"
Write-Host "  Subpath preview: http://127.0.0.1:$Port$SubpathPrefix/"
Write-Host "Press Ctrl+C to stop."

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $req = $context.Request
    $res = $context.Response

    $rawPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)

    # Support GitHub Pages subpath simulation (e.g. /ai-user-framework/...)
    if ($rawPath -eq $SubpathPrefix) {
      $res.StatusCode = 302
      $res.RedirectLocation = "$SubpathPrefix/"
      $res.OutputStream.Close()
      continue
    }
    if ($rawPath.StartsWith("$SubpathPrefix/")) {
      $rawPath = $rawPath.Substring($SubpathPrefix.Length)
    }

    if ($rawPath -eq "/" -or $rawPath -eq "") {
      $relPath = "index.html"
    } else {
      $relPath = $rawPath.TrimStart("/")
    }

    $candidate = [System.IO.Path]::GetFullPath((Join-Path $resolvedRoot $relPath))
    if (-not $candidate.StartsWith($resolvedRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
      $res.StatusCode = 403
      $bytes = [System.Text.Encoding]::UTF8.GetBytes("Forbidden")
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      $res.OutputStream.Close()
      continue
    }

    if (Test-Path $candidate -PathType Container) {
      $candidate = Join-Path $candidate "index.html"
    }

    if (Test-Path $candidate -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
      $res.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      $res.Headers.Add("Cache-Control", "no-store")
      $bytes = [System.IO.File]::ReadAllBytes($candidate)
      $res.ContentLength64 = $bytes.Length
      $res.StatusCode = 200
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
      $res.ContentType = "text/plain; charset=utf-8"
      $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $rawPath")
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    $res.OutputStream.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
