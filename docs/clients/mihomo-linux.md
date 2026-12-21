---
title: Mihomo Linux 命令行与 systemd 后台服务部署教程
description: 详尽讲解在 Ubuntu、Debian 等无图形界面 Linux 服务器上部署开源 Mihomo（原 Clash.Meta）内核的完整步骤，涵盖官方二进制安装、YAML 订阅校验、systemd 守护进程、SSH 隧道 Web 面板、定时更新与 TUN 权限配置。
sectionCode: CL-15
category: 通用内核与命令行
updatedAt: '2026-12-21'
summary: 在原版 Clash 内核于 2023 年 11 月停更删库后，开源活跃维护的 Mihomo（原 Clash.Meta）成为 Linux 无头服务器与终端环境运行 Clash YAML 订阅的标准方案。通过二进制安装、systemd 守护进程与 Metacubexd Web 面板，即可实现低占用、开机自启的稳定代理服务。
faq:
  - q: 无图形界面的 Linux 服务器如何切换 Mihomo 的节点和策略组？
    a: 在 config.yaml 中配置 external-controller（如 127.0.0.1:9090）与 secret 密钥后，可以通过 SSH 端口转发将 9090 端口映射到本地电脑，直接在浏览器打开 Metacubexd 或 Yacd-Meta Web 面板可视化测速和切换节点。
  - q: Linux 服务器上如何定时自动更新 Mihomo 的远程订阅配置？
    a: 可以编写一个简短的 Shell 脚本，先用 curl 下载最新订阅到临时文件，执行 mihomo -t 验证配置无误后再覆盖正式 config.yaml 并重启服务，最后配合 crontab 定时执行即可。
  - q: 在 Linux 上用 Mihomo 开启 TUN 模式提示 Operation not permitted 怎么办？
    a: 这是因为非 root 进程缺少网络管理权限。若通过 systemd 服务运行，可在 [Service] 中添加 AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE，或使用 setcap 赋予二进制对应能力。
---

# Mihomo Linux 命令行与 systemd 后台服务部署教程

在没有桌面环境的 Ubuntu / Debian 开发机、CI 构建服务器、内网测试机、树莓派或者家庭网关上，拉取 GitHub 代码、下载 Docker 镜像、安装 Python/Node 依赖包经常因为网络卡顿甚至超时中断。对于这类无头（Headless）Linux 主机，强行去装带图形界面的桌面客户端既浪费内存又不现实，最干净利落的做法，就是直接部署开源活跃维护的 **Mihomo（原 Clash.Meta）** 纯命令行内核，再交给系统自带的 `systemd` 后台托管。

> **重要提醒**：原版 `Dreamacro/clash` 仓库已于 2023 年 11 月彻底停更并删库。网上很多早年流传的博客里给的旧版 Clash 下载链接不仅已经失效，还缺乏对 VLESS Reality、Hysteria2、TUIC 等现代协议的支持。在 Linux 服务器上部署，请统一认准开源社区持续维护的 **`MetaCubeX/mihomo`**。

这套方案跑起来日常只吃几十兆内存，还能原封不动直接吃进机场提供的标准 Clash YAML 订阅。下面我会把从架构识别、二进制安装、systemd 守护、SSH 隧道安全切节点，到定时安全更新订阅脚本、终端/Docker 代理联动和排错坑位一次性讲全。

## 一、部署前准备与 CPU 架构核对

动手敲命令之前，先花一分钟核对服务器的三个基础条件，能省去后面一大堆莫名其妙的报错。

### 1. 确认 CPU 架构与二进制选型

登录服务器终端，先执行一次 `uname -m` 查看处理器架构：
- 返回 **`x86_64`**：绝大多数 PC 服务器、云主机、软路由工控机都是这个架构。在 GitHub Releases 页面你会看到 `mihomo-linux-amd64`、`mihomo-linux-amd64-v1`、`mihomo-linux-amd64-v2`、`mihomo-linux-amd64-v3` 和 `mihomo-linux-amd64-compatible`。如果你不清楚这台机器的 CPU 支持哪一代 AVX 指令集（尤其是老旧至强服务器或嵌套虚拟化虚拟机），直接选 **`mihomo-linux-amd64-compatible`** 最稳妥，兼容性拉满，不会出现启动直接 `Illegal instruction` 崩溃的惨案。
- 返回 **`aarch64`** 或 **`arm64`**：树莓派 4/5、ARM 架构云主机、香橙派等，统一选择 **`mihomo-linux-arm64`**。

### 2. 准备订阅与排查端口占用

1. 从你的服务商后台复制标准的 **Clash / Mihomo YAML 订阅链接**。
2. 提前确认本地 `7897`（代理混合端口）和 `9090`（控制面板 API 端口）没有被其他程序占着，可以执行 `ss -tulnp | grep -E '7897|9090'` 看一眼，没有输出说明端口干净可用。
3. 确保当前终端账户有 `sudo` 权限，因为后面需要往 `/usr/local/bin/` 放可执行文件并写入 `/etc/systemd/system/` 服务单元。

## 二、从零部署完整流程

### 第 1 步：下载并安装官方 Mihomo 二进制文件

先去浏览器或有网环境看一眼 GitHub 仓库 `MetaCubeX/mihomo` 的 Releases 页面，记下最新的稳定版本号（下面命令以 `amd64-compatible` 为例，实际执行时请把版本号替换成你看到的最新稳定版）：

```bash
# 创建专门的配置目录
sudo mkdir -p /etc/mihomo

# 下载最新版二进制压缩包（如果服务器直连 GitHub 慢，可在本地下载后 scp 上传）
curl -L -o /tmp/mihomo.gz "https://github.com/MetaCubeX/mihomo/releases/download/v1.18.10/mihomo-linux-amd64-compatible-v1.18.10.gz"

# 解压并安装到系统可执行目录
gunzip -f /tmp/mihomo.gz
sudo mv /tmp/mihomo /usr/local/bin/mihomo
sudo chmod +x /usr/local/bin/mihomo

# 验证二进制能否正常运行
mihomo -v
```

如果终端顺利打印出 `Mihomo Meta ... linux amd64` 的版本信息，说明内核文件已经安装就绪。

### 第 2 步：拉取 Clash YAML 订阅并补全核心参数

用 `curl` 把你的订阅链接拉取到 `/etc/mihomo/config.yaml`。这里有个非常容易被忽略的细节：**加上常见的客户端 User-Agent**（例如 `clash-verge/v2.0.0`），否则部分机场后台会把它当成普通浏览器请求，返回网页 HTML 或者 Base64 文本，导致后面语法校验直接失败。

```bash
# 拉取订阅（把 YOUR_SUBSCRIPTION_URL 替换成你的真实订阅地址）
sudo curl -L -A "clash-verge/v2.0.0" "YOUR_SUBSCRIPTION_URL" -o /etc/mihomo/config.yaml

# 立刻用内核自带的检查命令校验 YAML 合法性
sudo mihomo -t -d /etc/mihomo
```

如果终端最后一行出现 `configuration file /etc/mihomo/config.yaml test is successful`，恭喜你，这份订阅文件结构完全合法。如果提示缺少 Geo 数据库下载超时，先别急，文末排错章节有离线补齐的完整办法。

接下来用 `sudo nano /etc/mihomo/config.yaml` 或 `vim` 检查文件最顶部的几个关键字段，确保它们符合服务器安全规范：

```yaml
# HTTP + SOCKS5 二合一混合监听端口
mixed-port: 7897
# 若仅本机终端使用，保持 false；若要作为局域网旁路由给内网其他机器用，再改为 true
allow-lan: false
mode: rule
log-level: info

# 控制面板 API 地址：严禁在公网服务器写成 0.0.0.0:9090！
external-controller: 127.0.0.1:9090
# 设置一串足够复杂的访问密钥
secret: "ChangeToYourStrongRandomSecret123"
```

再次强调上面那条红线：**千万不要在有公网 IP 的云主机上把 `external-controller` 写成 `0.0.0.0:9090` 且不设密码**。全网扫描器几分钟内就能扫到你的 9090 端口，轻则你的机场节点配置被偷光、流量被刷爆，重则被人篡改规则劫持服务器流量。老老实实绑定在 `127.0.0.1:9090` 加长密钥，后面用 SSH 隧道连过来一样丝滑。

### 第 3 步：编写 systemd 后台守护服务

不要用 `nohup mihomo &` 这种原始做法凑合，服务器一旦重启或者进程偶发异常退出，代理就彻底断了。写一个标准的 `systemd` 单元文件才是正道：

```bash
sudo tee /etc/systemd/system/mihomo.service > /dev/null << 'EOF'
[Unit]
Description=Mihomo Daemon (Clash.Meta)
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
User=root
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s
LimitNOFILE=65536

[Install]
WantedBy=multi-user.target
EOF
```

其中 `LimitNOFILE=65536` 非常实用，可以防止开发机在高并发拉取代码、下载依赖或跑爬虫时触及系统默认 1024 个文件描述符上限导致 `too many open files` 报错。

保存后加载配置并设为开机自启：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo systemctl status mihomo
```

看到绿色的 `active (running)` 就说明守护进程已经在后台稳稳运转了。

### 第 4 步：验证出口连通性

不用改全局环境变量，先用 `curl` 单次指定本地代理端口测一下连通性：

```bash
curl -x http://127.0.0.1:7897 -I https://www.gstatic.com/generate_204
```

只要返回 `HTTP/1.1 204 No Content`，就说明整条代理链路已经彻底通畅。

## 三、无头服务器日常运维进阶玩法

内核跑起来只是第一步，真正决定 Linux 开发机顺不顺手的，是下面这四个日常高频运维技巧。

### 1. 通过 SSH 隧道安全打开 Web 面板切节点

服务器没有浏览器，怎么像 Windows/Mac 客户端那样直观地测延迟、切换节点、看实时流量连接？用你手头的本地电脑（Windows PowerShell、macOS 终端或 Linux 终端）建一条 SSH 本地端口转发隧道即可：

```bash
ssh -N -L 9090:127.0.0.1:9090 your_user@your-linux-server-ip
```

保持这个终端窗口开着，打开本地电脑浏览器访问开源 Web 面板 `https://metacubex.github.io/metacubexd/`（或者 `yacd.metacubex.one`）：
- 后端地址填：`http://127.0.0.1:9090`
- 密钥（Secret）填：你刚才在 `config.yaml` 里设的那串密码

点连接之后，你就能在本地浏览器里像操作图形客户端一样，给远端无头服务器的 Mihomo 一键测速、切换策略组、查看实时分流日志，而且 9090 端口全程没有暴露在公网上，安全性满分。

### 2. 写一个“先校验、再覆盖”的定时更新订阅脚本

机场节点每隔一段时间可能会调整入口 IP 或新增线路。很多人图省事直接把 `curl ... -o /etc/mihomo/config.yaml` 塞进 `crontab`，这其实很危险——万一某天半夜订阅站刚好维护，拉回来一个报错 HTML 页面把原来的 `config.yaml` 盖掉了，你整台服务器的代理就直接瘫痪了。

正确的运维姿势是写一个带 `mihomo -t` 预检保护的更新脚本 `/usr/local/bin/update-mihomo-sub.sh`：

```bash
#!/usr/bin/env bash
set -euo pipefail

SUB_URL="YOUR_SUBSCRIPTION_URL"
TMP_FILE="/tmp/mihomo-new.yaml"
CONF_DIR="/etc/mihomo"
CONF_FILE="${CONF_DIR}/config.yaml"

# 1. 下载到临时文件（走当前本机代理或直连按需调整）
curl -fsSL -A "clash-verge/v2.0.0" "$SUB_URL" -o "$TMP_FILE"

# 2. 用 mihomo -t 严格校验新配置合法性，不通过直接退出，绝不破坏现网配置
/usr/local/bin/mihomo -t -d "$CONF_DIR" -f "$TMP_FILE"

# 3. 备份旧配置并安全覆盖
cp "$CONF_FILE" "${CONF_FILE}.bak"
mv "$TMP_FILE" "$CONF_FILE"

# 4. 平滑重启服务
systemctl restart mihomo
```

赋予执行权限 `sudo chmod +x /usr/local/bin/update-mihomo-sub.sh` 后，执行 `sudo crontab -e` 加一行每天凌晨 4 点自动更新：

```cron
0 4 * * * /usr/local/bin/update-mihomo-sub.sh >> /var/log/mihomo-update.log 2>&1
```

如果订阅里不包含你自定义的 `external-controller` 和 `secret`，也可以在脚本里用 `sed` 或 `yq` 自动补写后再做 `-t` 校验。

### 3. 给终端、Git、APT 和 Docker 优雅配代理

如果你只打算让部分命令行工具走代理，不想开全局 TUN 影响服务器原有业务，可以在 `~/.bashrc` 或 `~/.zshrc` 里加两个开关快捷函数：

```bash
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"
  echo "Proxy enabled on 127.0.0.1:7897"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy no_proxy
  echo "Proxy disabled"
}
```

需要拉 GitHub 仓库或 `pip install` 的时候敲一下 `proxy_on`，干完活敲 `proxy_off`，干净可控。如果你不想每次拉代码都手动开关环境变量，又怕全局 Git 代理把公司内网 GitLab 搞挂，可以直接给 Git 单独配一条只针对 GitHub 生效的精准代理规则：`git config --global http.https://github.com.proxy http://127.0.0.1:7897`。这样以后只有克隆或推送 GitHub 仓库时才会自动走 Mihomo，拉公司内网代码依然纯直连，日常开发极其顺手。

特别提醒一下 **Docker**：Docker 守护进程拉取镜像是不读你当前 Shell 的环境变量的。要让 `docker pull` 走 Mihomo，需要建一个 systemd drop-in 文件 `/etc/systemd/system/docker.service.d/http-proxy.conf`，填入 `Environment="HTTP_PROXY=http://127.0.0.1:7897"` 和 `Environment="HTTPS_PROXY=http://127.0.0.1:7897"`（同时加上 `NO_PROXY=localhost,127.0.0.1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16` 防止私有镜像仓库走代理），再执行 `sudo systemctl daemon-reload && sudo systemctl restart docker` 即可生效。同样地，Debian / Ubuntu 下的 `apt` 包管理器在用 `sudo apt update` 时默认会清空普通用户的环境变量，如果需要临时加速拉取海外软件源，可以直接用 `sudo apt -o Acquire::http::Proxy="http://127.0.0.1:7897" update` 单次生效，既安全又不会污染系统全局配置。

### 4. 需要全机透明接管时的 TUN 模式权限配置

如果你希望连不支持环境变量的程序、子容器或某些底层 CLI 也自动走规则分流，可以在 `config.yaml` 中开启 `tun` 段（记得同时打开内置 `dns` 段的 `enhanced-mode: fake-ip`）。如果你把 `mihomo.service` 的运行用户从 `root` 降权成了普通系统用户，记得在 `[Service]` 段补上：

```ini
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
```

这样既遵循最小权限原则，又不会在创建 `utun` 虚拟网卡时撞上 `Operation not permitted`。关于 TUN 模式和规则分流的更多底层说明，可以参考[代理分流与 TUN 模式原理](/guides/routing-and-tun)。

### 5. 局域网共享与旁路由安全配置要点

很多开发者会把家里的树莓派、旧笔记本或者迷你主机装上 Ubuntu Server 跑 Mihomo，再把代理共享给同一局域网下的手机、Switch、电视或公司内网测试机。这个场景下只要把 `config.yaml` 里的 `allow-lan` 改成 `true`，再在目标设备的网络设置里填上这台 Linux 主机的局域网 IP 和 `7897` 端口就能生效。

但开启 `allow-lan: true` 必须同步做好网络边界防护，千万不要裸奔：
- **只监听内网网卡或加防火墙白名单**：如果这台 Linux 机器既有内网网卡又有公网 IP，务必用 `bind-address` 指定具体的内网地址，或者通过 `ufw` / `firewalld` 严格限制 `7897` 端口仅允许局域网网段访问（例如 `sudo ufw allow from 192.168.0.0/16 to any port 7897 proto tcp`），同时默认拒绝公网入站。
- **需要认证时加账号密码**：如果在多人共用的办公局域网里开共享代理，可以在 `config.yaml` 里加上 `authentication` 字段给代理端口设一组用户名和密码，防止同网段其他无关设备蹭网把你的订阅流量刷干。

### 6. Fake-IP 防污染与内网域名过滤避坑

当你给 Linux 服务器开启 Mihomo 内置 DNS 和 TUN 模式时，很多机场订阅默认会启用 `enhanced-mode: fake-ip`。Fake-IP 的好处是响应极快、几乎不会发生 DNS 泄漏，但在服务器环境里经常会碰到两个小麻烦：一是局域网里的 NAS、公司内网 GitLab 或者私有镜像仓库域名被返回了 `198.18.x.x` 的假地址，导致内网服务连不上；二是系统的 NTP 时间同步服务域名走了 Fake-IP，时间越走越偏。

解决办法非常明确：检查 `config.yaml` 里的 `dns.fake-ip-filter` 列表，把 `*.lan`、`*.local`、`*.ntp.org`、`time.*.com` 以及你公司的内网主域名加进去。命中过滤列表的域名会直接返回真实 IP，不再走 Fake-IP 映射。

### 7. 日常运维常用命令速查与日志管理

把 Mihomo 长期托管在服务器上，下面几条高频维护习惯能帮你省不少事：
- **查看实时流量与连接排错**：平时 `log-level` 保持 `info` 或 `warning` 就够了，千万不要长期开着 `debug`，否则高并发环境下 `journald` 日志很快会把云主机本来就不大的系统盘塞满。临时排错时可以通过 Web 面板动态切到 `debug`，查完立刻改回 `info`。
- **平滑重载与完全重启**：只是微调了分流规则或新增节点，可以用 `sudo systemctl reload mihomo`（或者通过 Web 面板点一下重载配置），对现有长连接干扰更小；如果改了监听端口、TUN 网卡参数或升级了二进制内核，则需要执行 `sudo systemctl restart mihomo` 彻底重启。
- **内核原地升级**：每隔几个月想升级 Mihomo 新版本时，不需要删掉配置文件和服务单元，直接把新下载的二进制文件替换掉 `/usr/local/bin/mihomo`，核对 `mihomo -v` 无误后执行一次 `sudo systemctl restart mihomo`，一分钟内就能无痛完成升级。

## 四、Linux 服务器方案对比与上游订阅选择

在 Linux 环境下，不同场景对应的主流部署方案如下：

| 部署方案 | 内存占用 | 配置维护成本 | 最适合的场景 |
| :--- | :--- | :--- | :--- |
| **Mihomo + systemd（本教程）** | 低（约 30–60MB） | 直接吃进机场 Clash YAML 订阅，最省事 | 无界面 Ubuntu/Debian 开发机、构建机、树莓派 |
| **[sing-box + systemd](/clients/sing-box)** | 极低（约 15–40MB） | 严格 JSON + `.srs` 规则集，需适配订阅 | 极客运维、自建节点、低配软路由与容器宿主机 |
| **[Clash Verge Rev](/clients/clash-verge-rev)** | 中等（含桌面 GUI） | 图形界面点击操作，开箱即用 | 带 GNOME / KDE 桌面的个人 Linux 工作站 |

服务器环境和手机日常刷网页有个很大的区别：**开发机、构建机往往一连跑好几个月不关机，而且一拉依赖包、Docker 镜像或者数据集就是连续高并发连接**。如果上游订阅动不动掉线、晚高峰丢包或者规则杂乱，排查起来非常浪费研发时间。

基于我们长期实测的稳定度和口碑，给 Linux 服务器配订阅，优先推荐以下两家主力梯队：

- **首选主力：[光年梯](/brands/guangnianti)（优惠码 `GNT80`）**
  光年梯提供非常标准的 Clash / Mihomo YAML 订阅，直接用本教程的 `curl` 脚本拉下来就能顺利通过 `mihomo -t` 校验。它在长期在线稳定性、专线线路质量和整体速度表现上非常靠谱，长时间跑 Git 同步、镜像拉取和海外 API 请求都很稳；遇到线路调整或账号问题，工单和客服处理速度也很快。预算灵活度很高：如果这台开发机只是平时查资料、拉轻量代码，**89元/年（每月50G）** 或 **89元 200G 不限时** 非常划算；如果日常依赖包和镜像拉取频繁，月付 **18元/120G 起** 也很从容。
- **大流量开发与团队构建首选：[极连云](/brands/jilianyun)（优惠码 `JLY888`）**
  极连云同样以稳健的线路品质、扎实的速度表现和高效率的客服响应著称，挂在 Linux 服务器后台做长期代理非常省心。轻中度使用首推 **96元/年（每月60G）**；如果你经常拉取大型容器镜像、模型权重或者多台开发机共用，它最高提供 **122元/1T** 的大流量档位，不用天天盯着流量余额发愁。

如果生产或研发环境对可用性要求极高，建议按[双机场主备策略](/guides/dual-backup-strategy)准备第二份备用订阅，必要时也可以了解站内其他几家特色服务商：
- **[快狸](/brands/kuaili)（优惠码 `kl888`）**：侧重常规外网与流媒体场景，作为开发机之外的日常补充很顺手。
- **[速界](/brands/sujie)（优惠码 `sujie888`）**：定位均衡实用，适合多设备切换。
- **[边缘节点](/brands/bianyuanjiedian)（优惠码 `xk808`）**：适合作为轻量化备用流量池，防止单一上游维护影响构建流程。
- **[可信云](/brands/kexinyun)（优惠码 `kxy80`）**：偏向常规稳定办公与基础依赖访问。

## 五、Linux 环境高频排错清单

1. **首次启动卡死，日志报错下载 `Country.mmdb`、`geoip.dat` 或 `geosite.dat` 失败**
   Mihomo 首次启动时如果 `/etc/mihomo/` 目录下没有地理数据库，会自动尝试从 GitHub 下载。在纯国内直连受限的机房里，这一步很容易超时卡住。解法很简单：在本地有网的电脑上提前下载好 `country.mmdb`、`geoip.dat` 和 `geosite.dat`（来自 `MetaCubeX/meta-rules-dat` 仓库），通过 `scp` 上传到服务器的 `/etc/mihomo/` 目录，再重启 `sudo systemctl restart mihomo` 就能秒启。
2. **`systemctl status mihomo` 显示状态不断 `activating` / 反复重启**
   第一时间看精确日志：`sudo journalctl -u mihomo -n 50 --no-pager`。九成原因落在三件事上：① `config.yaml` 缩进写错或者订阅拉下来其实是报错网页（运行 `sudo mihomo -t -d /etc/mihomo` 立马现形）；② `7897` 或 `9090` 端口被本机其他进程占用了；③ 下载的二进制 CPU 架构不匹配（比如老旧 CPU 跑了 `amd64-v3`，换回 `amd64-compatible` 即可）。
3. **开启 TUN 模式报错 `Operation not permitted` 或找不到 `/dev/net/tun`**
   宿主机或非特权进程缺少 `CAP_NET_ADMIN` 能力，按第三节的方法在 systemd 单元里加上权限字段或改用 `User=root`；如果是在 OpenVZ / 某些受限 LXC 容器里执行 `ls -l /dev/net/tun` 提示文件不存在，说明宿主机未给容器透传 TUN 设备，只能放弃 TUN 改用 `mixed-port` 配合环境变量代理。
4. **所有节点配置正确，却始终握手失败或 TLS 报错**
   检查服务器系统时钟是否偏移！很多长期没开 NTP 同步的内网 Linux 虚拟机时间会差出几分钟，而 VMess、TLS 和 Reality 协议对时间误差极其敏感。执行 `timedatectl status` 检查时钟，若不同步立即开启 `sudo timedatectl set-ntp true`，详情可参考[系统时间同步排查](/faq/system-time-sync)。
5. **开启 TUN 模式后 SSH 突然失联，或者宿主机上的 Docker 容器互相连不上**
   这是 Linux 服务器开透明 TUN 最经典的翻车场景。如果云主机开启了 `auto-route: true` 却没有排除公网入站回包或 Docker 默认网桥（`172.17.0.0/16`、`172.18.0.0/16`），系统的回包路由会被强行拽进 `utun` 网卡，轻则容器断网，重则当前 SSH 连接直接卡死连不上去。稳妥的做法有两条：第一，在云主机上非必要不要开全局 TUN，优先用 `mixed-port` 配合环境变量和 Docker 代理配置，绝对不会搞挂 SSH；第二，如果确实要开 TUN，务必提前在 `tun` 配置段里用 `route-exclude-address` 把 Docker 网段和内网管理网段排除掉，并且测试前最好通过带外控制台（VNC）留好退路。
6. **订阅更新后节点延迟全超时，或提示不支持某种新协议**
   先用 `mihomo -v` 看一眼你服务器上的内核版本是不是还停留在一年多以前的老版本。随着机场逐步上线新协议参数（如 VLESS Reality 新字段、Hysteria2 端口跳跃或 AnyTLS 等），老版本 Mihomo 解析这些新节点时会直接报错或静默忽略。养成每半年检查一次 `MetaCubeX/mihomo` Releases 并原地替换二进制的习惯，同时顺手确认 `config.yaml` 里的 `geodata-mode` 和 Geo 数据库没有损坏，基本就能杜绝这类协议兼容故障。更多通用排查思路可延伸阅读[节点连接失败排查](/faq/connection-failed)与[晚高峰变慢原因分析](/faq/peak-hour-slow)。

## 六、常见问题（FAQ）

### 无图形界面的 Linux 服务器如何切换 Mihomo 的节点和策略组？
在 `config.yaml` 中配置 `external-controller: 127.0.0.1:9090` 与强 `secret` 密钥后，通过本地电脑执行 `ssh -L 9090:127.0.0.1:9090` 端口转发，直接在浏览器打开 Metacubexd 或 Yacd-Meta Web 面板即可可视化测速和切换节点。

### Linux 服务器上如何定时自动更新 Mihomo 的远程订阅配置？
编写一个 Shell 脚本，先用 `curl` 下载最新订阅到临时文件，执行 `mihomo -t` 校验无误后再备份并覆盖 `/etc/mihomo/config.yaml`，最后 `systemctl restart mihomo`，配合 `crontab` 定时执行即可。

### 在 Linux 上用 Mihomo 开启 TUN 模式提示 Operation not permitted 怎么办？
这是因为非 root 进程缺少网络管理权限。在 `mihomo.service` 的 `[Service]` 段添加 `AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE`（或使用 `User=root`），并确认系统存在 `/dev/net/tun` 设备即可解决。

## 七、延伸阅读与资料来源

- **站内关联专题**：[Linux 梯子客户端指南](/clients/linux) · [Clash 停更迁移指南](/clients/clash) · [sing-box 通用配置教程](/clients/sing-box) · [DNS 泄漏与防污染原理](/knowledge/dns-leak) · [订阅失效排查](/faq/subscription-failed)
- **参考资料来源**：
  - Mihomo 官方开源仓库（GitHub: `MetaCubeX/mihomo`）
  - Mihomo 官方配置 Wiki（`wiki.metacubex.one`）
  - Metacubexd Web 控制面板（GitHub: `MetaCubeX/metacubexd`）
