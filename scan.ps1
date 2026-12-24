param([switch]$Undo, [switch]$Watch)
$r = $PSScriptRoot; if (-not $r) { $r = $PWD.Path }
if ((Split-Path $r -Leaf) -ne "eve-frontier-move-contracts") { Write-Error "LOCKED"; exit 1 }
$bak = Join-Path $r ".safe_backup"
if ($Undo) { if (Test-Path $bak) { Copy-Item "$bak\*" $r -Recurse -Force; Write-Output "UNDO_OK" }; exit 0 }

function Run-Scan {
  $nl = [Environment]::NewLine
  $errs = @()
  Get-ChildItem (Join-Path $r "web") -Recurse -Filter "*.js" | ForEach-Object {
    $t = Get-Content $_.FullName -Raw
    if (($t.Split('{')).Count -ne ($t.Split('}')).Count) { $errs += ($_.Name + ":brace") }
  }
  if ($errs.Count -eq 0) { New-Item -ItemType Directory $bak -Force | Out-Null; Copy-Item (Join-Path $r "sources"), (Join-Path $r "web") $bak -Recurse -Force }

  $mMap = (Get-ChildItem (Join-Path $r "sources") -Recurse -Filter "*.move" | ForEach-Object {
    $c = Get-Content $_.FullName -Raw
    $st = ([regex]::Matches($c, 'struct\s+(\w+)') | ForEach-Object { $_.Groups[1].Value }) -join ","
    $fn = ([regex]::Matches($c, 'public\s+(?:entry\s+)?fun\s+(\w+)') | ForEach-Object { $_.Groups[1].Value }) -join ","
    $_.BaseName + "{S:[" + $st + "]|F:[" + $fn + "]}"
  }) -join ";"

  $wMap = (Get-ChildItem (Join-Path $r "web") -Directory -Recurse | ForEach-Object {
    $d = $_.Name; $fs = (Get-ChildItem $_.FullName -File | ForEach-Object { $_.BaseName }) -join ","
    if ($fs) { $d + "[" + $fs + "]" }
  }) -join ";"

  $sui = Get-Content (Join-Path $r "web\blockchain\sui.js") -Raw -ErrorAction SilentlyContinue
  $pkg = if ($sui -match '(0x[a-fA-F0-9]{64})') { $matches[1].Substring(0,10) } else { "NONE" }
  $stStr = if ($errs.Count -eq 0) { "OK" } else { $errs -join "," }

  $out = "P:" + $pkg + "|H:" + $stStr + $nl + "M:" + $mMap + $nl + "W:" + $wMap
  [System.IO.File]::WriteAllText((Join-Path $r "PROJECT_MAP.txt"), $out, (New-Object System.Text.UTF8Encoding $false))
  Write-Output $out
}
Run-Scan
if ($Watch) { while ($true) { Start-Sleep 2; Run-Scan } }