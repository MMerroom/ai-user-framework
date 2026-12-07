param(
  [Parameter(Mandatory = $true)]
  [string]$ProposalPath
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $ProposalPath -PathType Leaf)) {
  Write-Error "File not found: $ProposalPath"
  exit 1
}

$raw = Get-Content -Path $ProposalPath -Raw -Encoding UTF8
try {
  $doc = $raw | ConvertFrom-Json
} catch {
  Write-Host "FAIL: Invalid JSON syntax - $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

$errors = New-Object System.Collections.Generic.List[string]

function Has-Prop($obj, [string]$name) {
  return ($null -ne $obj) -and ($obj.PSObject.Properties.Name -contains $name)
}

function Is-ValidDate([string]$val) {
  if ($val -notmatch '^\d{4}-\d{2}-\d{2}$') { return $false }
  $dt = [datetime]::MinValue
  return [datetime]::TryParseExact($val, 'yyyy-MM-dd', [System.Globalization.CultureInfo]::InvariantCulture, [System.Globalization.DateTimeStyles]::None, [ref]$dt)
}

function Is-ValidUri([string]$val) {
  $uri = $null
  return [System.Uri]::TryCreate($val, [System.UriKind]::Absolute, [ref]$uri) -and ($uri.Scheme -eq 'http' -or $uri.Scheme -eq 'https')
}

# Root required fields: base_version, checked_date, updates
foreach ($req in @("base_version", "checked_date", "updates")) {
  if (-not (Has-Prop $doc $req)) {
    $errors.Add("Missing root required property: '$req'")
  }
}

if (Has-Prop $doc "base_version") {
  if ($null -ne $doc.base_version -and -not ($doc.base_version -is [string])) {
    $errors.Add("base_version must be string or null")
  }
}

if (Has-Prop $doc "checked_date") {
  if (-not ($doc.checked_date -is [string]) -or -not (Is-ValidDate $doc.checked_date)) {
    $errors.Add("checked_date must be a valid YYYY-MM-DD date string (got: '$($doc.checked_date)')")
  }
}

$validCategories = @("tools", "creation", "workflow", "deployment", "agent", "tutorial", "safety", "cases")
$validActions = @("add", "revise", "retire")
$validStatuses = @("verified", "needs_review")

if (Has-Prop $doc "updates") {
  if ($null -eq $doc.updates -or ($doc.updates -isnot [System.Array] -and -not ($doc.updates -is [System.Collections.IList]))) {
    $errors.Add("updates must be an array")
  } else {
    $idx = 0
    foreach ($item in $doc.updates) {
      $prefix = "updates[$idx]"
      foreach ($req in @("id", "category", "action", "title", "previous", "proposed", "reason", "sources", "limitations", "status")) {
        if (-not (Has-Prop $item $req)) {
          $errors.Add("${prefix}: missing required property '$req'")
        }
      }

      if ((Has-Prop $item "id") -and (-not ($item.id -is [string]) -or [string]::IsNullOrWhiteSpace($item.id))) {
        $errors.Add("${prefix}.id must be a non-empty string")
      }
      if ((Has-Prop $item "category") -and ($validCategories -notcontains $item.category)) {
        $errors.Add("${prefix}.category '$($item.category)' not in allowed enum: $($validCategories -join ', ')")
      }
      if ((Has-Prop $item "action") -and ($validActions -notcontains $item.action)) {
        $errors.Add("${prefix}.action '$($item.action)' not in allowed enum: $($validActions -join ', ')")
      }
      if ((Has-Prop $item "status") -and ($validStatuses -notcontains $item.status)) {
        $errors.Add("${prefix}.status '$($item.status)' not in allowed enum: $($validStatuses -join ', ')")
      }
      if ((Has-Prop $item "previous") -and ($null -ne $item.previous) -and (-not ($item.previous -is [string]))) {
        $errors.Add("${prefix}.previous must be string or null")
      }
      foreach ($strField in @("title", "proposed", "reason", "limitations")) {
        if ((Has-Prop $item $strField) -and (-not ($item.$strField -is [string]) -or [string]::IsNullOrWhiteSpace($item.$strField))) {
          $errors.Add("${prefix}.${strField} must be a non-empty string")
        }
      }

      if (Has-Prop $item "sources") {
        $sources = @($item.sources)
        if ($sources.Count -lt 1) {
          $errors.Add("${prefix}.sources must have at least 1 item (minItems: 1)")
        } else {
          $sIdx = 0
          foreach ($src in $sources) {
            $sPrefix = "${prefix}.sources[$sIdx]"
            foreach ($sReq in @("title", "url", "published_date")) {
              if (-not (Has-Prop $src $sReq)) {
                $errors.Add("${sPrefix}: missing required property '$sReq'")
              }
            }
            if ((Has-Prop $src "title") -and (-not ($src.title -is [string]) -or [string]::IsNullOrWhiteSpace($src.title))) {
              $errors.Add("${sPrefix}.title must be a non-empty string")
            }
            if ((Has-Prop $src "url") -and (-not ($src.url -is [string]) -or -not (Is-ValidUri $src.url))) {
              $errors.Add("${sPrefix}.url '$($src.url)' is not a valid http/https URI")
            }
            if ((Has-Prop $src "published_date") -and ($null -ne $src.published_date)) {
              if (-not ($src.published_date -is [string]) -or -not (Is-ValidDate $src.published_date)) {
                $errors.Add("${sPrefix}.published_date must be null or valid YYYY-MM-DD (got: '$($src.published_date)')")
              }
            }
            $sIdx++
          }
        }
      }
      $idx++
    }
  }
}

if ($errors.Count -gt 0) {
  Write-Host "FAIL: Schema validation failed for $ProposalPath ($($errors.Count) error(s)):" -ForegroundColor Red
  foreach ($e in $errors) {
    Write-Host "  - $e" -ForegroundColor Red
  }
  exit 1
}

Write-Host "PASS: $ProposalPath conforms to 08_UPDATE_SCHEMA.json ($($doc.updates.Count) update item(s))." -ForegroundColor Green
exit 0
