param(
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root

try {
  if (-not $SkipBuild) {
    if (Test-Path "out") { Remove-Item -Recurse -Force "out" }
    $env:STATIC_EXPORT = "1"
    $env:NEXT_PUBLIC_BASE_PATH = "/site-brief-builder_v2"
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "Static export build failed with exit code $LASTEXITCODE" }
  }

  $outDir = Join-Path $root "out"
  if (-not (Test-Path $outDir)) { throw "Missing out/ directory. Run without -SkipBuild first." }

  $leaks = Get-ChildItem -Path $outDir -Recurse -File | Where-Object { $_.Extension -in ".map", ".ts", ".tsx" }
  if ($leaks.Count -gt 0) {
    throw "Refusing to publish: found $($leaks.Count) source/map file(s) in out/."
  }

  $tmp = Join-Path $env:TEMP ("sbb-v2-deploy-" + [guid]::NewGuid().ToString("N"))
  New-Item -ItemType Directory -Path $tmp | Out-Null

  try {
    Copy-Item -Path (Join-Path $outDir "*") -Destination $tmp -Recurse -Force
    [System.IO.File]::WriteAllText((Join-Path $tmp ".nojekyll"), "")

    Push-Location $tmp
    try {
      git init -b main | Out-Null
      if (-not (git config user.name)) { git config user.name "Sheep212121" }
      if (-not (git config user.email)) { git config user.email "Sheep212121@users.noreply.github.com" }
      git add -A
      git commit -m "Publish compiled build" | Out-Null
      git push --force https://github.com/Sheep212121/site-brief-builder_v2.git main
      if ($LASTEXITCODE -ne 0) { throw "git push failed with exit code $LASTEXITCODE" }
    }
    finally {
      Pop-Location
    }
  }
  finally {
    if (Test-Path $tmp) { Remove-Item -Recurse -Force $tmp }
  }

  Write-Output "Published compiled build to https://github.com/Sheep212121/site-brief-builder_v2"
}
finally {
  Pop-Location
}
