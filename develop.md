# alpha-web 环境搭建文档

## 本地环境（Windows）

### 1. 安装 Node.js

1. 官网下载 LTS 长期支持版：[https://nodejs.org/zh-cn/download](https://nodejs.org/zh-cn/download)，选择 `Windows Installer (.msi, x64)`
2. 双击安装，全程默认下一步，**务必勾选 Add to PATH**

### 2. 校验版本

```
node -v
npm -v
```

### 3. 拉取源码

```
git clone git@github.com:losttemple68/alpha-web.git
cd alpha-web
```

### 4. 依赖 & 调试 & 构建

```
# 安装依赖
npm install

# 本地开发调试
npm run dev

# 生产打包构建（Next.js standalone）
npm run build
```

### 5. 本地环境变量配置

修改项目根目录 `.env` 文件：

```
NEXT_PUBLIC_BASE_URL=你的后端服务IP/域名
```

> 
> 连通性排查：确认后端服务正常、服务器防火墙放行对应端口。

---

## 服务器部署（Linux）

### 1. 安装 Node.js（使用 nvm）

```
# 安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc

# 安装并默认使用 Node 22
nvm install 22
nvm use 22
nvm alias default 22

# 全局安装 pm2
npm install -g pm2
```


## 一键部署流程（PowerShell）

前提：本机已配置 SSH 免密登录目标服务器  
免密登陆配置详见: https://github.com/losttemple68/alpha_chain_x/blob/main/develop.md

1. 修改 `deploy.ps1` 第 3 行 `sshHost`：
   - 取值：`~/.ssh/config` 里的主机别名，或者 `user@ip`
2. PowerShell 进入项目根目录，执行：

```
.\deploy.ps1
```

### 部署后查看运行日志

```
pm2 logs strategy-web
```

---

## 补充说明

- 打包产物为 Next.js standalone 模式，由 pm2 托管运行
- 部署脚本自动：构建 → scp 上传 → 远程创建目录 → pm2 启动 / 重启 `strategy-web`
- 访问地址：`http://服务器IP:3000`，如需域名访问可前置 Nginx 反向代理