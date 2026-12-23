param([Parameter(Mandatory=$true)][string]$Stage,[Parameter(Mandatory=$true)][string]$RendererSource,[Parameter(Mandatory=$true)][string]$InnoCompiler,[string]$Python="python")
$ErrorActionPreference="Stop"
$root=(Resolve-Path $PSScriptRoot).Path
$exp=Split-Path $root -Parent
$studio=Join-Path $exp 'render-studio-r1'
$mini=Join-Path $exp 'render-mini-r1'
if(Test-Path -LiteralPath $Stage){throw "Use a new staging directory, not an existing installation"}
New-Item -ItemType Directory -Path $Stage | Out-Null
$Stage=(Resolve-Path $Stage).Path
foreach($n in @('work','dist','spec','temp','pyinstaller-cache','installers','native')){New-Item -ItemType Directory -Path (Join-Path $Stage $n)|Out-Null}
$native=Join-Path $Stage 'native\render_r13.py'
$hash=(Get-FileHash -LiteralPath $RendererSource -Algorithm SHA256).Hash.ToLower()
if($hash -ne '3a2d9700c487961a1ab49600f973441b152c672d5e7b89e6d70fc73a8ea6ae1f'){throw 'Renderer version not the tested PLAYER source'}
Copy-Item -LiteralPath $RendererSource -Destination $native
$env:TEMP=Join-Path $Stage 'temp';$env:TMP=$env:TEMP;$env:PYINSTALLER_CONFIG_DIR=Join-Path $Stage 'pyinstaller-cache';$env:PYTHONDONTWRITEBYTECODE='1'
& $Python -B (Join-Path $root 'icons.py') $exp
if($LASTEXITCODE -ne 0){throw 'icons build failed'}
$spec=Join-Path $Stage 'spec\RenderKitDual.spec'
& $Python -B (Join-Path $root 'make_dual_spec.py') --core $root --studio $studio --mini $mini --native $native --out $spec
if($LASTEXITCODE -ne 0){throw 'spec failed'}
& $Python -B -m PyInstaller --noconfirm --workpath (Join-Path $Stage 'work') --distpath (Join-Path $Stage 'dist') $spec *> (Join-Path $Stage 'build.log')
if($LASTEXITCODE -ne 0){throw 'PyInstaller failed'}
$dist=Join-Path $Stage 'dist\RenderKit'
foreach($app in @(@{Name='RenderStudio';Exe='RenderStudio.exe';Icon=(Join-Path $studio 'studio.ico')},@{Name='MiniRender';Exe='MiniRender.exe';Icon=(Join-Path $mini 'mini.ico')})){
  & $InnoCompiler "/DAppName=$($app.Name)" "/DAppId=Douglas.$($app.Name).R1" "/DAppExe=$($app.Exe)" "/DOutputBase=$($app.Name)-R1-Setup" "/DIcon=$($app.Icon)" "/DDist=$dist" "/DOutputDir=$(Join-Path $Stage 'installers')" (Join-Path $root 'installer.iss') *> (Join-Path $Stage ($app.Name+'-inno.log'))
  if($LASTEXITCODE -ne 0){throw "Inno failed for $($app.Name)"}
}
Get-ChildItem -LiteralPath (Join-Path $Stage 'installers') -Filter *.exe | Get-FileHash -Algorithm SHA256
