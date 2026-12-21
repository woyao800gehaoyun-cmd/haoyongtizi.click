---
title: Linux / Ubuntu 梯子客户端完整指南：sing-box、Mihomo 与 Clash Verge Rev
description: 面向 Ubuntu、Debian、Fedora、Arch 等桌面开发机与无头服务器环境的 Linux 代理客户端实战指南，详解 Clash Verge Rev 桌面端与 Mihomo、sing-box 的 systemd 守护部署、TUN 虚拟网卡、APT/Docker/终端代理配置及高频排错。
sectionCode: CL-05
category: 桌面端平台指南
updatedAt: '2026-12-21'
summary: Linux 桌面环境（Ubuntu / Debian / Fedora / Arch）推荐直接安装开源图形客户端 Clash Verge Rev；无图形界面的 SSH 服务器、CI 构建机或树莓派推荐使用 Mihomo 或 sing-box 配合 systemd 守护进程运行，兼顾低资源占用与自动化运维。
faq:
  - q: Linux 桌面版和无头服务器版应该分别选哪个客户端？
    a: 带 GNOME、KDE 或 XFCE 桌面环境的日常开发机首选 Clash Verge Rev（官方提供 .deb、.rpm 与 AppImage 包）；无图形界面的 SSH 服务器、Docker 宿主机或树莓派推荐直接部署 Mihomo 或 sing-box 的二进制命令行服务，通过 Web UI 或配置文件管理。
  - q: Linux 终端里设置了 http_proxy 后，为什么 sudo apt update 还是不走代理？
    a: 因为 sudo 默认开启了 env_reset 安全策略，执行时会清空当前用户的环境变量。需要为 apt 单独在 /etc/apt/apt.conf.d/99proxy 中写入 Acquire::http::Proxy，或者用 sudo -E 保留环境变量，也可以直接开启客户端的 TUN 模式从底层接管流量。
  - q: Linux 开启 TUN 模式需要哪些内核前提？
    a: 系统内核必须启用并加载 /dev/net/tun 设备模块，同时代理内核进程需要具备 CAP_NET_ADMIN 与 CAP_NET_BIND_SERVICE 能力（或通过 systemd 服务与 Clash Verge Rev 的服务模式获得授权），并确保与 systemd-resolved 和 Docker 网桥路由不冲突。
---

# Linux / Ubuntu 梯子客户端完整指南：sing-box、Mihomo 与 Clash Verge Rev

在 Windows 和 macOS 上配梯子，大部分时候点几下鼠标就能搞定；但一换到 Linux，情况就复杂多了。很多刚把主力开发机迁到 Ubuntu，或者在实验室、云服务器上跑 Debian 的朋友，经常会遇到一连串让人头大的怪事：浏览器明明能刷 YouTube 了，终端里敲个 `git clone` 却卡死在 0%；好不容易给 `bash` 配好了 `http_proxy`，敲一句 `sudo apt update` 又彻底不走代理；最折磨人的是 `docker pull`——宿主机明明翻过去了，Docker 拉个基础镜像依然疯狂超时；开了 TUN 虚拟网卡之后，宿主机能上网了，跑在里面的容器和本地内网 SSH 反倒全断了。

造成这些麻烦的根本原因，不是 Linux 难用，而是 **Linux 生态里不同层级的程序读取代理的方式完全不统一**，而且桌面环境和无头服务器（Headless Server）的运行逻辑截然不同。再加上**原版 Clash 内核（`Dreamacro/clash`）和 Clash for Windows 早已在 2023 年 11 月停更删库**，网上大量早年的 Linux 教程还在教你去下载早就失效甚至被投毒的旧二进制包，照着抄只会踩坑。

这篇指南就是为真实干活的 Linux 用户写的。不管你手里是装了 Ubuntu 24.04 / Fedora / Arch 的图形桌面工作站，还是只有黑框 SSH 的无头服务器、树莓派、CI 构建机，看完这篇都能把代理客户端、服务模式 TUN、终端/APT/Git/Docker 全链路代理和常见坑一次彻底理顺。

---

## 一、部署前的系统体检：5 条命令摸清你的 Linux 环境

在下载任何客户端之前，先在终端里花一分钟跑几条基础检查命令。很多“装完跑不起来”的报错，其实在部署前一眼就能看出来。

### 1. 确认 CPU 架构与发行版包格式
GitHub Releases 里的安装包通常同时提供 `amd64`（即 `x86_64`）和 `arm64`（即 `aarch64`），树莓派、苹果 M 芯片虚拟机和 ARM 服务器千万别下错架构：

```bash
uname -m
cat /etc/os-release | grep -E "^(NAME|VERSION_ID|ID)="
```

- 输出 `x86_64`：下载文件名里带 `amd64` 或 `x86_64` 的包。
- 输出 `aarch64`：下载文件名里带 `arm64` 或 `aarch64` 的包。
- Ubuntu / Debian / Mint / Pop!_OS 优先选 `.deb`；Fedora / RHEL / Rocky 选 `.rpm`；Arch / Manjaro 直接走 AUR；其他小众发行版可以用 `.AppImage` 或直接跑二进制内核。

### 2. 检查内核是否支持 TUN 虚拟网卡
如果你打算开启 TUN 模式（让终端、APT、Docker、Go、Python 不用挨个配环境变量就能全局走分流），系统里必须存在 `/dev/net/tun` 设备节点：

```bash
ls -l /dev/net/tun
# 正常输出类似：crw-rw-rw- 1 root root 10, 200 ... /dev/net/tun
```

如果提示 `No such file or directory`，常见于精简版容器环境（如部分 LXC / OpenVZ 虚拟机）或尚未加载模块。在实体机或 KVM 虚拟机上，可以手动加载一次内核模块验证：

```bash
sudo modprobe tun
lsmod | grep tun
```

### 3. 检查本地端口占用与防火墙策略
现代 Clash 系内核（Clash Verge Rev / Mihomo）默认混合端口多为 `7897` 或 `7890`，Web 外部控制接口常用 `9090` 或 `9097`。部署前先看一眼有没有被旧代理或其他本地服务占掉：

```bash
ss -tulpn | grep -E ":(7890|7897|9090|10808)\b"
```

如果命令没有任何输出，说明端口干干净净；如果看到了残留的旧进程（比如以前装过老版 clash 或 v2ray），先把旧服务 `systemctl disable --now` 彻底停掉再往下走。

---

## 二、Linux 主流客户端与内核横向对比：桌面端与服务器怎么选？

Linux 下不要盲目追求“一个软件打天下”。带显示器的日常办公开发机，和常年只用 SSH 连进去的服务器，最优解完全不同：

| 客户端 / 内核 | 运行形态 | 安装与包管理方式 | 核心优势 | 短板与注意点 | 推荐场景 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[Clash Verge Rev](/clients/clash-verge-rev)** | 桌面 GUI（Tauri + Mihomo） | `.deb` / `.rpm` / `AppImage` / AUR | 图形界面清爽、内置服务模式一键开 TUN、支持全局 YAML/JS 覆写、协议全覆盖 | 依赖桌面图形环境与 WebKitGTK；部分 Wayland 环境下需装托盘插件 | **Ubuntu / Fedora / Arch 桌面主力首选** |
| **[Mihomo](/clients/mihomo-linux)** | 纯 CLI 内核 + Web UI | 官方二进制 / `.deb` / `systemd` | 内存占用极低、原生直接吃机场 Clash YAML 订阅、配合 Metacubexd 浏览器切节点 | 无原生桌面窗口，首次写 `systemd` 服务需敲几条命令 | **无头服务器、开发机后台、树莓派、软路由** |
| **[sing-box](/clients/sing-box)** | 纯 CLI 内核 + 官方源 | 官方 APT / RPM / AUR 仓库 | 架构极简高效、支持官方包管理器自动更新、原生定义现代协议与 TUN | 配置为 JSON 格式，大部分机场默认只给 YAML，需转换或自维护 | **极客、自建节点、Docker 宿主机、进阶透明代理** |
| **[V2RayN](/clients/v2rayn)** | 跨平台桌面 GUI | Linux `.deb` / 压缩包 | 支持在 Xray-core、sing-box、Mihomo 间自由切内核、单节点管理顺手 | 界面偏传统表格风，策略组可视化不如 Clash Verge Rev | 习惯 Windows 版 V2RayN 的跨平台老用户 |

一句话拍板：
- **你是带图形界面的 Ubuntu / Fedora / Arch 桌面用户**：直接装 **Clash Verge Rev**，省心程度拉满。
- **你是纯命令行 SSH 服务器、WSL 后台、实验室 GPU 算力机或树莓派**：不要折腾图形界面，直接用 **Mihomo + systemd**（如果你买的是现成机场订阅）或 **sing-box + systemd**（如果你习惯 JSON 与官方 APT 源）。

---

## 三、桌面端保姆级部署：以 Clash Verge Rev 在 Ubuntu / Fedora / Arch 为例

下面按三大主流桌面发行版，把安装、Wayland 适配、系统代理和服务模式 TUN 的每一步讲清楚。

### 1. 各发行版规范安装命令

**Ubuntu / Debian 系（推荐 `.deb` 包）**：
前往 GitHub 官方仓库 `clash-verge-rev/clash-verge-rev` 的 Releases 页面，下载对应架构的 `.deb` 文件（例如 `Clash.Verge_x.x.x_amd64.deb`），在下载目录打开终端执行：

```bash
sudo apt update
sudo apt install -y ./Clash.Verge_*_amd64.deb
```

用 `sudo apt install ./xxx.deb` 而不是 `dpkg -i`，好处是 `apt` 会自动帮你补齐缺少的 `libwebkit2gtk`、`libayatana-appindicator3` 等图形和托盘依赖库，省得满屏报依赖缺失。

**Fedora / RHEL 系（推荐 `.rpm` 包）**：
下载 `.rpm` 安装包后执行：

```bash
sudo dnf install -y ./Clash.Verge-*.x86_64.rpm
```

**Arch Linux / Manjaro 系（AUR）**：
直接使用常用的 AUR 助手（如 `yay` 或 `paru`）安装预编译二进制包，避免本地从源码拉 Rust 编译半小时：

```bash
yay -S clash-verge-rev-bin
```

**通用 `.AppImage` 方式（不挑发行版）**：
如果用的是小众发行版，下载 `.AppImage` 文件后赋予可执行权限即可运行。注意 Ubuntu 22.04 及以上默认没装 `libfuse2`，直接双击会没反应，需先补装一次：

```bash
sudo apt install -y libfuse2t64   # Ubuntu 24.04；22.04 为 libfuse2
chmod +x Clash.Verge_*.AppImage
./Clash.Verge_*.AppImage
```

### 2. 解决 Ubuntu GNOME 托盘图标消失与 Wayland 渲染异常

装完打开软件后，Ubuntu 默认的 GNOME 桌面经常会碰到两个小毛病，提前处理掉就彻底舒坦了：
1. **顶部状态栏找不到 Clash Verge Rev 托盘图标**：GNOME 原生移除了传统系统托盘，安装官方扩展并启用即可：
   ```bash
   sudo apt install -y gnome-shell-extension-appindicator
   ```
   装完注销重新登录，或者在“扩展管理器”里把 `Ubuntu AppIndicators` 打开，右上角就能看到小图标，随时一键开关代理和切节点。
2. **Nvidia 独显 + Wayland 下窗口白屏、黑屏或闪烁**：这是 Linux 上 WebKitGTK 的 DMA-BUF 硬件渲染兼容性老毛病。临时验证可以在终端带环境变量启动：
   ```bash
   WEBKIT_DISABLE_DMABUF_RENDERER=1 clash-verge
   ```
   确认不闪烁后，可以复制 `/usr/share/applications/clash-verge.desktop` 到 `~/.local/share/applications/`，在 `Exec=` 开头加上 `env WEBKIT_DISABLE_DMABUF_RENDERER=1 `，以后从菜单点击启动就再也不会花屏。

### 3. 导入订阅、开启系统代理与服务模式 TUN

启动软件后，先在左侧 **Settings → Language** 切到中文，然后按顺序走完三步：
1. **导入订阅**：点击 **“订阅”**，粘贴服务商后台的 Clash 订阅链接点击 **“导入”**，选中配置卡片，并在编辑信息里把自动更新间隔设为 `1440`（每天自动同步最新节点）。
2. **选模式与节点**：进入 **“代理”**，顶部保持 **“规则（Rule）”** 模式，给主策略组做一次延迟测试，选中延迟低、稳定的地区节点。
3. **开启网络接管**：
   - **只让浏览器走代理**：在 **“设置”** 里打开 **“系统代理”**。GNOME 和 KDE 桌面会自动同步 HTTP/SOCKS5 代理地址（默认混合端口一般为 `7897`），Chrome / Firefox 打开即走分流。
   - **让终端、APT、Git、IDE、桌面 App 全部走代理**：在 **“设置”** 中点击 **“服务模式（Service Mode）”** 旁的盾牌图标，输入当前用户的 `sudo` 密码完成后台守护服务安装。待盾牌图标变成绿色后，打开 **“TUN 模式”** 开关，此时可以把“系统代理”关掉，避免浏览器流量被重复转发。关于全局覆写规则和 TUN 参数精调，可以进一步参考 [Clash Verge Rev 完整教程](/clients/clash-verge-rev)。

---

## 四、无头服务器与后台常驻部署：Mihomo + systemd 实战

如果你面对的是一台没有图形界面的 Ubuntu Server / Debian Server、实验室算力机、或者树莓派，装桌面软件既浪费内存又不好自动化维护。最干净、最符合 Linux 运维习惯的做法，是直接把 **Mihomo 内核**部署成标准 `systemd` 服务，再按需通过 SSH 隧道在自己电脑浏览器里打开 Web 面板切节点。

### 1. 下载内核并规范目录结构
前往 `MetaCubeX/mihomo` 的 GitHub Releases 下载对应架构的二进制包（例如 `mihomo-linux-amd64-compatible-v1.x.x.gz`，老 CPU 或虚拟机选带 `compatible` 的版本最稳，避免缺指令集报 `Illegal instruction`）：

```bash
# 解压并安装到系统路径
gunzip mihomo-linux-amd64-compatible-*.gz
sudo mv mihomo-linux-amd64-compatible-* /usr/local/bin/mihomo
sudo chmod +x /usr/local/bin/mihomo
mihomo -v   # 验证版本输出正常

# 创建专用配置目录
sudo mkdir -p /etc/mihomo
```

### 2. 拉取订阅配置并检查关键字段
把服务商的 Clash 订阅链接下载为 `/etc/mihomo/config.yaml`（注意加上合适的 User-Agent，避免部分服务商返回 Base64 而非 YAML）：

```bash
sudo curl -L -A "clash-verge/v2.0" "你的Clash订阅链接" -o /etc/mihomo/config.yaml
```

打开 `/etc/mihomo/config.yaml` 检查顶部几项关键安全与监听参数（非常重要，尤其是公网服务器）：

```yaml
mixed-port: 7897
allow-lan: false                 # 服务器切记保持 false，绝不把无密码代理暴露到公网！
mode: rule
log-level: warning
# 仅监听回环地址，防止控制面板被公网扫描接管
external-controller: 127.0.0.1:9090
secret: "请改成一串强随机密码"
```

> **安全提醒**：公网云服务器上千万不要随手把 `allow-lan: true` 且 `external-controller: 0.0.0.0:9090` 还不设 `secret`！全网扫描机器人几分钟内就能扫到你的开放代理，轻则流量被白嫖刷爆，重则被用来发垃圾流量导致服务器被封。

### 3. 编写 systemd 服务（最小权限原则支持 TUN）
相比粗暴地全权限裸跑，更推荐用 `systemd` 显式声明重启策略与网络能力。创建 `/etc/systemd/system/mihomo.service`：

```ini
[Unit]
Description=Mihomo Proxy Daemon
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
Restart=on-failure
RestartSec=5s
LimitNOFILE=1048576
# 赋予 TUN 与绑定特权端口所需的精确能力
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW

[Install]
WantedBy=multi-user.target
```

重载配置并设为开机自启：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo systemctl status mihomo
```

查看实时日志确认没有配置报错：

```bash
journalctl -u mihomo -f -n 50
```

### 4. 安全管理节点：用 SSH 本地端口转发打开 Web UI
因为上面把 `external-controller` 锁死在了 `127.0.0.1:9090`，外网谁也碰不到它。你想切换服务器上的节点时，在自己本地电脑终端里敲一条 SSH 隧道命令：

```bash
ssh -N -L 9090:127.0.0.1:9090 你的用户名@服务器IP
```

保持这个终端别关，在自己本地电脑的浏览器打开 Metacubexd 或 Yacd 面板，后端地址填 `http://127.0.0.1:9090`，填入你在 `config.yaml` 里设的 `secret`，就能像操作本地软件一样可视化测速、切节点、看实时流量连接，既方便又绝对安全。更详细的定时更新脚本与多配置管理，见 [Mihomo Linux 命令行与 systemd 部署教程](/clients/mihomo-linux)。

至于偏好原生 JSON 配置和包管理器自动升级的进阶用户，也可以直接添加 **sing-box 官方 APT/RPM 仓库**安装 `sing-box` 并启用自带的 `sing-box.service`，具体模板详见 [sing-box 通用配置教程](/clients/sing-box)。

---

## 五、Linux 开发者全链路代理实战：Shell、APT、Git 与 Docker 一次搞定

如果你没有开 TUN 模式（比如在某些不允许动底层路由表的生产服务器或容器宿主机上），只靠本地监听的混合代理端口（下面统一以 `127.0.0.1:7897` 为例，实际请换成你自己的端口），必须摸清 Linux 各个开发工具怎么吃代理。

### 1. Bash / Zsh 一键开关函数与精准 `no_proxy` 清单
别每次都手动敲三行 `export`，直接把下面这两个实用函数塞进你的 `~/.bashrc` 或 `~/.zshrc` 里：

```bash
# 一键开启当前终端代理
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5h://127.0.0.1:7897"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,.local,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"
  export NO_PROXY="$no_proxy"
  echo "终端代理已开启 -> 127.0.0.1:7897"
}

# 一键关闭当前终端代理
proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "终端代理已关闭"
}
```

这里有两个老手才注意到的细节：
- **大小写环境变量都写全**：Linux 下有的工具认小写 `http_proxy`（如 `curl`），有的工具偏偏只认大写 `HTTP_PROXY`（部分 Go / Python / Node 库），全写上省得莫名其妙失效。
- **`socks5h://` 里的字母 `h` 很关键**：`socks5h` 表示让代理服务端解析域名，避免本地 DNS 被污染；同时把私有内网网段写进 `no_proxy`，防止你 `curl` 本地微服务、K8s API 或公司内网 GitLab 时被错送进代理。

执行 `source ~/.bashrc` 生效后，随时敲 `proxy_on` 开启，用 `curl -I https://www.google.com` 秒测通不通，用完敲 `proxy_off` 恢复干净环境。

### 2. 解决 `sudo apt update` 不走代理的顽疾
终端里开了 `proxy_on`，`curl` 飞快，结果一敲 `sudo apt update` 还是直连超时。这是因为 `sudo` 出于安全考虑默认开启了 `env_reset`，执行提权命令时会把你当前终端里的 `http_proxy` 全清零。

有两种解决姿势：
- **临时用一次**：加 `-E` 参数保留环境变量：
  ```bash
  sudo -E apt update
  ```
- **持久化给 APT 配专属代理（推荐）**：新建 `/etc/apt/apt.conf.d/99proxy`：
  ```bash
  sudo tee /etc/apt/apt.conf.d/99proxy <<'EOF'
  Acquire::http::Proxy "http://127.0.0.1:7897/";
  Acquire::https::Proxy "http://127.0.0.1:7897/";
  EOF
  ```
  > 注意：如果以后你停掉了本地代理服务，记得把 `/etc/apt/apt.conf.d/99proxy` 注释掉或移走，否则 `apt` 会因为连不上 `7897` 端口报错。Fedora 的 `dnf` 则在 `/etc/dnf/dnf.conf` 里加一行 `proxy=http://127.0.0.1:7897` 即可。

### 3. Git（区分 HTTPS 与 SSH）、Python、Node、Go、Rust 代理配置

很多开发工具只认自己的配置文件，或者 SSH 协议压根不吃 `http_proxy`：

**Git HTTPS 协议（拉取 `https://github.com/...`）**：
```bash
# 仅针对 github.com 走代理，不影响公司内网 GitLab 或国内 Gitee（强烈推荐这种精准写法！）
git config --global http.https://github.com.proxy http://127.0.0.1:7897
```

**Git SSH 协议（拉取 `git@github.com:...`）**：
SSH 走的是 22 端口，完全不看 `http_proxy`。需要在 `~/.ssh/config` 里借助 `nc`（`netcat-openbsd`）或 `connect-proxy` 把 GitHub 的 SSH 流量送进本地 SOCKS5 端口：
```sshconfig
Host github.com
  HostName github.com
  User git
  ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
```
如果某些公司网络封了 22 端口，顺手把 `HostName` 改成 `ssh.github.com`、加一行 `Port 443`，配合本地代理基本百发百中。

**其他常用包管理器**：
- **Python (`pip` / `uv`)**：默认直接尊重终端的 `HTTP_PROXY` / `HTTPS_PROXY`，敲完 `proxy_on` 就能用。
- **Node (`npm` / `pnpm`)**：`npm config set proxy http://127.0.0.1:7897` 与 `npm config set https-proxy http://127.0.0.1:7897`（不用时 `delete` 掉即可）。
- **Go (`go get` / `go mod`)**：除遵循环境变量外，国内开发也可直接配 `GOPROXY`，需要直拉海外私有源时走 `proxy_on` 即可。

### 4. Docker 三层代理完整配置（最容易搞混的重灾区）

很多 Linux 开发者配 Docker 代理配到怀疑人生，根源在于没分清 **Docker 有三个完全不同的网络层级**：

1. **第一层：Docker Daemon 拉取镜像（`docker pull`）**
   `docker pull` 是由后台的 `dockerd` 守护进程执行的，它**完全不看**你终端里的 `export http_proxy`！必须给 `systemd` 托管的 `docker.service` 加 drop-in 配置：
   ```bash
   sudo mkdir -p /etc/systemd/system/docker.service.d
   sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf <<'EOF'
   [Service]
   Environment="HTTP_PROXY=http://127.0.0.1:7897"
   Environment="HTTPS_PROXY=http://127.0.0.1:7897"
   Environment="NO_PROXY=localhost,127.0.0.1,docker-registry.internal"
   EOF

   sudo systemctl daemon-reload
   sudo systemctl restart docker
   # 验证环境变量已加载进守护进程
   sudo systemctl show --property=Environment docker
   ```
2. **第二层：容器内部运行与 `docker build` 构建阶段**
   `dockerd` 拉完镜像后，容器里面跑 `apt` 或 `pip` 同样默认没代理，而且容器里的 `127.0.0.1` 指的是**容器自己**，不是宿主机！
   - 如果你在宿主机跑代理，可以让代理客户端开启 `allow-lan: true`（或仅监听 `docker0` 网桥 IP 如 `172.17.0.1`），然后在 `~/.docker/config.json` 中配置容器默认代理，或者在构建时传入 `--network=host --build-arg http_proxy=http://127.0.0.1:7897`。
3. **第三层：宿主机开启 TUN 模式时与 Docker 网桥的冲突隔离**
   详见下一节的排错指南，这是 Linux 开 TUN 后最常把容器搞断网的坑。

### 5. WSL2（Windows 里的 Linux 子系统）怎么最省心地共享代理？
如果你是在 Windows 11 里用 WSL2 跑 Ubuntu，千万别再抄那些几年前写脚本查 `/etc/resolv.conf` 宿主机 IP、改 Windows 防火墙的古老教程了。Windows 11 22H2 及以上版本早已原生支持**镜像网络模式**：
在 Windows 用户目录（`C:\Users\你的用户名\.wslconfig`）写入：
```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
```
保存后在 PowerShell 执行 `wsl --shutdown` 重启 WSL2。从此 WSL2 和 Windows 共享 `127.0.0.1` 回环地址，还能自动继承 Windows 桌面端 [Clash Verge Rev](/clients/clash-verge-rev) 的系统代理或 TUN 虚拟网卡，零配置丝滑打通。

---

## 六、Linux TUN 模式深度排错：解决 DNS 环路、Docker 断网与内网失效

Linux 开启 TUN 虚拟网卡确实爽，不用配任何环境变量就能全局透明分流；但 Linux 网络栈极其灵活，一开 TUN 经常会跟系统自带的 `systemd-resolved`、Docker 网桥和局域网路由打架。下面把最常见的 4 个硬核故障和根治方案一次讲透。

### 1. 开启 TUN 后域名解析极慢或彻底超时（`systemd-resolved` DNS 环路）
现代 Ubuntu、Debian 和 Fedora 默认都启用了 `systemd-resolved`，在本地监听 `127.0.0.53:53` 处理 DNS 请求。当 Mihomo 或 sing-box 开启 TUN 且设置 `dns-hijack: [any:53]` 时，如果 Mihomo 自己的上游 `default-nameserver` 又指回了系统默认 DNS（`127.0.0.53`），就会形成**死循环环路**，所有域名卡死。

**根治办法**：在 Mihomo 的 `config.yaml` 或 Clash Verge Rev 的全局覆写（Merge）中，显式指定纯 IP 的基础解析器与国内 DoH，绝不回指 `127.0.0.53`：

```yaml
dns:
  enable: true
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.ntp.org"
    - "time.*.com"
```

### 2. 开启 TUN 后，Docker 容器里面突然连不上外网或互相不通
这是 Linux 开发者踩得最多的坑！原因在于 Mihomo 的 `auto-route: true` 会接管宿主机默认路由表，而 Docker 容器的流量通过 `docker0`（默认 `172.17.0.0/16`）和自定义 bridge 网桥（通常在 `172.18.0.0/16`—`172.31.0.0/16`）转发，一旦 TUN 的策略路由把容器网桥包吸进去，或者 `strict-route` 过于激进，就会直接阻断容器 NAT 转发。

**根治办法**：在 `tun` 配置段里，把 Docker 网桥网段与容器网卡加入排除列表，并按需关闭过于激进的 `strict-route`：

```yaml
tun:
  enable: true
  stack: system          # Linux 内核环境下 system 栈吞吐最高、CPU 占用低
  auto-route: true
  auto-detect-interface: true
  strict-route: false    # 跑 Docker / 虚拟机宿主机时建议设为 false
  route-exclude-address:
    - 172.16.0.0/12
    - 192.168.0.0/16
    - 10.0.0.0/8
  dns-hijack:
    - any:53
```

同时确保系统开启了内核转发（`sysctl net.ipv4.ip_forward` 应为 `1`），如果是 Docker 宿主机，一般 Docker 启动时会自动设为 `1`。

### 3. 开启 Fake-IP 后，SSH 内网主机名或局域网 NAS 连不上
当你使用 `fake-ip` 模式时，本地发出的 DNS 查询会被内核瞬间返回一个 `198.18.x.x` 的假 IP，等流量进到代理内核再反查真实域名。但对于你公司内网的 `git.company.internal` 或家里 NAS 的 `nas.home`，海外代理节点根本不认识这些内网域名，或者某些不支持域名反查的直连工具（如部分数据库客户端、内网 VPN）拿到 `198.18.x.x` 就直接报错。

**解决办法**：把公司内网域名后缀（比如 `*.company.internal`、`*.corp`）写进上面提到的 `fake-ip-filter` 列表中，同时在分流规则顶部加上 `DOMAIN-SUFFIX,company.internal,DIRECT`，让它始终返回真实内网 IP 并彻底直连。

### 4. `curl` 报 `Connection refused` 或 `Operation timed out`，但服务显示 `active (running)`
按这三步快速定位：
1. 查监听地址：`ss -tulpn | grep mihomo`，确认端口号是不是你 `export` 的那个（比如配置里是 `7890` 你终端写了 `7897`）。
2. 查防火墙：`sudo ufw status` 或 `sudo firewall-cmd --list-all`，确认本地回环 `lo` 或局域网转发端口没被拦。
3. 查系统时间：`timedatectl status`，确保 `System clock synchronized: yes`。很多虚拟机或树莓派断电重启后时间漂移，导致 TLS/VLESS/VMess 握手全红，详见[系统时间同步说明](/faq/system-time-sync)。

---

## 七、Linux 开发者怎么挑梯子订阅？别让慢线路拖垮你的编译与 AI 工作流

Linux 用户的上网场景跟纯刷娱乐视频不太一样：你每天高频干的事是 `git push/pull`、拉 Docker 镜像、装 Python/Node/Rust 依赖、用 Cursor / Claude Code / Codex 这类 AI 编程工具、或者挂着终端查海外技术文档。这种高频小包交互加间歇性大体积拉取，对线路有三个硬指标：**不能动不动断流重连、晚高峰首包响应要干脆、订阅原生兼容 Mihomo/Clash 格式且售后工单响应快**。

基于好用梯子实测核验的 6 家品牌档案，下面是面向 Linux 桌面开发机与服务器用户的真实选型参考（均为官网原价，下单时填对应核验优惠码即可享折扣）：

| 综合排名 | 品牌名称 | 线路架构 | Linux 开发场景核心优势与原价套餐参考 | 核验优惠码 | 适合哪类 Linux 用户 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **第 1 名** | **[光年梯](/brands/guangnianti)** | 中转 / BGP / **IEPL 专线** | 晚高峰连接连续性稳、AI CLI 与代码仓库响应利落、工单处理高效；18元/120G起步；**89元/年（月50G）**；**89元 200G 不限时** | `GNT80` | 绝大多数 Linux 开发者主力；日常查文档跑 AI 选年付，服务器/构建机应急备一个 200G 不限时包 |
| **第 2 名** | **[极连云](/brands/jilianyun)** | 中转 / BGP / **IEPL 专线** | 同样具备 IEPL 专线与及时工单支持；18元/100G起步；**96元/年（月60G）**；**60元/500G**、**122元/1T** 大流量单价极具优势 | `JLY888` | 经常 `docker pull`、同步大型数据集、多台开发机共用大流量的重度工程师 |
| **第 3 名** | **[快狸](/brands/kuaili)** | 中转 / BGP | 15元/50G 低门槛起步；**35元/250G（灵狸）**中档纯月付性价比很高 | `kl888` | 习惯按月付费、每月拉包消耗 150G—250G 的个人开发者 |
| **第 4 名** | **[速界](/brands/sujie)** | 中转 / BGP | 15元/50G 起步，25元/130G、50元/260G 常规梯度清晰 | `sujie888` | 预算 25—50 元/月、以常规终端拉包和文档查阅为主的用户 |
| **第 5 名** | **[边缘节点](/brands/bianyuanjiedian)** | 中转 / BGP | 25元/100G 单档极简月付，省去挑套餐的麻烦 | `xk808` | 每月固定百 G 以内流量、只想要单一简单月付方案的轻量用户 |
| **第 6 名** | **[可信云](/brands/kexinyun)** | 中转 / BGP | 15元/60G、25元/150G、50元/300G，起步单价亲民 | `kxy80` | 预算极度敏感、非实时核心工作流的轻度 Linux 环境 |

给 Linux 工程师提两条实打实的经验：
- **主力开发机优先选第 1 光年梯或第 2 极连云**：晚上九十点正是下班回家写开源项目、跑模型或者加班赶上线的时候，普通公网中转一旦丢包，你的 SSH 会话、AI 对话流和 `git clone` 动不动就会 `Connection reset by peer`。光年梯和极连云因为有中转 + BGP + IEPL 专线三层兜底，链路稳得多，而且真遇到订阅适配问题提工单能很快解决，不耽误干活。
- **服务器灾备强烈推荐“不限时包”**：很多人的实验室机器或内网构建机，一个月可能就更新几次系统、拉几个镜像，用不掉几 G 流量，买月付纯属浪费。把**光年梯 89 元 200G 不限时套餐**配进服务器的 Mihomo 里，不用不扣时间，放一两年随用随连，堪称 Linux 运维神招。如果你平时把大体积镜像拉取和高频 AI 编程拆开，记得看清节点后面的[节点倍率](/knowledge/node-multiplier)，拉几个 G 的 Docker 镜像时切到常规倍率节点，既省流量又不心疼。

---

## 八、常见问题（FAQ）

### Linux 桌面版和无头服务器版应该分别选哪个客户端？
带 GNOME、KDE 等桌面环境的日常开发机，直接选开源活跃维护的 [Clash Verge Rev](/clients/clash-verge-rev)（提供 `.deb`、`.rpm`、`AppImage` 和 AUR），导入订阅和开服务模式 TUN 最省事；无图形界面的 SSH 服务器、Docker 宿主机和树莓派，优先用 [Mihomo](/clients/mihomo-linux) 或 [sing-box](/clients/sing-box) 配合 `systemd` 后台常驻运行，并通过 SSH 端口转发安全访问本地 Web 控制面板。

### Linux 终端里设置了 `http_proxy` 后，为什么 `sudo apt update` 还是不走代理？
因为 `sudo` 默认会清空普通用户的环境变量（`env_reset`）。临时解决可以敲 `sudo -E apt update`；长期使用建议把代理写入 `/etc/apt/apt.conf.d/99proxy`，或者干脆在客户端里开启 TUN 虚拟网卡，从系统网络层统一接管。

### Linux 开启 TUN 模式需要哪些内核前提？
需要系统内核存在并加载 `/dev/net/tun` 设备，同时给代理内核进程授予 `CAP_NET_ADMIN` 和 `CAP_NET_BIND_SERVICE` 权限（在 Clash Verge Rev 里安装服务模式，或在 `systemd` 单元里配置 `AmbientCapabilities`）。如果机器上同时跑着 Docker 和 `systemd-resolved`，记得在 `tun` 配置里排除 `172.16.0.0/12` 网段并显式指定上游 DNS，避免解析环路和容器断网。

---

## 九、延伸阅读与资料来源

- **站内客户端专题**：[Clash Verge Rev 完整教程](/clients/clash-verge-rev) · [Mihomo Linux 命令行与 systemd 部署教程](/clients/mihomo-linux) · [sing-box 通用配置教程](/clients/sing-box) · [Clash 停更迁移指南](/clients/clash)
- **站内排错与进阶**：[分流规则与 TUN 模式配置](/guides/routing-and-tun) · [DNS 泄漏与防污染原理](/knowledge/dns-leak) · [节点连接失败排查](/faq/connection-failed) · [系统时间同步说明](/faq/system-time-sync)
- **品牌与选型参考**：[全部梯子品牌资料档案总览](/brands/) · [主副双保险策略](/guides/dual-backup-strategy)
- **公开参考资料**：
  - Mihomo 官方文档（GitHub: `MetaCubeX/mihomo`，`wiki.metacubex.one`）
  - Clash Verge Rev 官方仓库（GitHub: `clash-verge-rev/clash-verge-rev`）
  - sing-box Linux 包安装与 TUN 文档（`sing-box.sagernet.org`）
  - Docker 官方 Daemon HTTP/HTTPS Proxy 配置文档
