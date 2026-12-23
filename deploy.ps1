$ErrorActionPreference = "Stop"

$sshHost = "test"
$remoteWebRoot = "/home/lstpl/workspace/2.opt/web"

Write-Host "==== Step1: npm run build ====" -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0)
{
    Write-Host "npm build 失败！" -ForegroundColor Red
    Read-Host "按回车退出"
    exit 1
}

$root = $PSScriptRoot
$nextDot = Join-Path $root ".next"
$standalone = Join-Path $nextDot "standalone"
$staticSrc = Join-Path $nextDot "static"
$publicSrc = Join-Path $root "public"
$envProdSource = Join-Path $root ".env.prod"
$envTarget = Join-Path $standalone ".env"
$targetStatic = Join-Path $standalone ".next\static"
$targetPublic = Join-Path $standalone "public"

Write-Host "`n==== Step2: 生成本地tar压缩包 ====" -ForegroundColor Cyan
Write-Host "Project root:" $root

if (-not (Test-Path $standalone)){
    Write-Host "ERROR: run npm run build first"
    Read-Host "按回车退出"
    exit 1
}

if(Test-Path $targetStatic){ Remove-Item $targetStatic -Recurse -Force }
if(Test-Path $targetPublic){ Remove-Item $targetPublic -Recurse -Force }

New-Item -Path (Join-Path $standalone ".next") -ItemType Directory -Force | Out-Null
Copy-Item -Path $staticSrc -Destination $targetStatic -Recurse -Force

if(Test-Path $publicSrc){
    Copy-Item -Path $publicSrc -Destination $targetPublic -Recurse -Force
}

if(Test-Path $envProdSource){
    Copy-Item -Path $envProdSource -Destination $envTarget -Force
}

$tarFile = Join-Path $root "standalone_deploy.tar.gz"
if(Test-Path $tarFile){ Remove-Item $tarFile -Force }

Push-Location $standalone
tar -czf $tarFile *
Pop-Location

if (-not (Test-Path $tarFile)){
    throw "tar create fail"
}
Write-Host "Done tar file:" $tarFile

Write-Host "`n==== Step3: 远程先确保目录存在，再 scp 上传tar包 ====" -ForegroundColor Cyan
ssh $sshHost "mkdir -p $remoteWebRoot"
if ($LASTEXITCODE -ne 0)
{
    Write-Host "创建远程目录失败！" -ForegroundColor Red
    Read-Host "按回车退出"
    exit 1
}

scp $tarFile "${sshHost}:${remoteWebRoot}/"
if ($LASTEXITCODE -ne 0)
{
    Write-Host "上传tar包失败！" -ForegroundColor Red
    Read-Host "按回车退出"
    exit 1
}

Write-Host "`n==== Step4: 远程服务器执行部署 ====" -ForegroundColor Cyan
$remoteCmd = 'export NVM_DIR="$HOME/.nvm"; [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"; cd ' + $remoteWebRoot + '; if ! command -v pm2 &> /dev/null; then npm install -g pm2; fi; pm2 stop strategy-web || true; rm -rf standalone; mkdir -p standalone; tar -xzf standalone_deploy.tar.gz -C standalone; rm -f standalone_deploy.tar.gz; pm2 start standalone/server.js --name strategy-web; pm2 status strategy-web'
ssh $sshHost $remoteCmd
if ($LASTEXITCODE -ne 0)
{
    Write-Host "远程部署命令执行异常" -ForegroundColor Yellow
}

Write-Host "`n==== Step5: 删除本地临时tar包 ====" -ForegroundColor Cyan
if(Test-Path $tarFile)
{
    Remove-Item $tarFile -Force
    Write-Host "已清理本地临时文件"
}

Write-Host "`n==== 全部流程执行完毕 ====" -ForegroundColor Green
Read-Host "按回车键关闭窗口"
