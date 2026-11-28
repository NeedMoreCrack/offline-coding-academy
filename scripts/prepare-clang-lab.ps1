# Explicit developer-only download. Review upstream and license before running its code.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$lab = Join-Path $root '.clang-lab'
$vendor = Join-Path $lab 'upstream'
New-Item -ItemType Directory -Force $lab | Out-Null
if (!(Test-Path $vendor)) {
    git clone --depth 1 --branch v0.1.0 https://github.com/cppstudio-io/wasm-clang-runtime.git $vendor
    if ($LASTEXITCODE -ne 0) { throw 'git clone failed' }
}
$tag = git -C $vendor describe --tags --exact-match HEAD
if ($LASTEXITCODE -ne 0 -or $tag -ne 'v0.1.0') { throw 'Unexpected upstream revision' }
$site = Join-Path $lab 'site'
New-Item -ItemType Directory -Force $site | Out-Null
Copy-Item (Join-Path $root 'tools/clang-lab/*') $site -Force
New-Item -ItemType Directory -Force (Join-Path $site 'engine') | Out-Null
Copy-Item (Join-Path $vendor 'src/*') (Join-Path $site 'engine') -Recurse -Force
Copy-Item (Join-Path $vendor 'src/shared.js') $site -Force
foreach ($name in @('LICENSE','LICENSE.llvm','NOTICE')) { Copy-Item (Join-Path $vendor $name) $site -Force }
$release = Invoke-RestMethod 'https://api.github.com/repos/cppstudio-io/wasm-clang-runtime/releases/tags/v0.1.0'
foreach ($name in @('clang22','clang22-noeh','lld22','lld22-noeh','sysroot22.tar')) {
    $asset = $release.assets | Where-Object { $_.name -eq $name } | Select-Object -First 1
    if (!$asset) { throw "Missing release asset $name; inspect upstream release" }
    $dest = Join-Path $site $name
    if (!(Test-Path $dest) -or (Get-Item $dest).Length -ne $asset.size) {
        Invoke-WebRequest $asset.browser_download_url -OutFile "$dest.part"
        if ((Get-Item "$dest.part").Length -ne $asset.size) { throw "Size mismatch: $name" }
        Move-Item "$dest.part" $dest -Force
    }
    if ($asset.digest -and $asset.digest.StartsWith('sha256:')) {
        if ((Get-FileHash $dest -Algorithm SHA256).Hash.ToLower() -ne $asset.digest.Substring(7)) { throw "SHA256 mismatch: $name" }
    } else { Write-Warning "No publisher SHA256 for $name; verify provenance manually" }
}
Write-Host 'Local lab ready. Review upstream source and notices before starting.'
