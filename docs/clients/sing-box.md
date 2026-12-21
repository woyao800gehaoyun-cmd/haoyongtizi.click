---
title: sing-box 通用代理内核与多平台配置指南（Windows/macOS/Android/iOS/Linux）
description: 全面解析开源新一代通用代理平台 sing-box 的架构优势、全平台官方客户端获取方式、现代 JSON 与二进制规则集（.srs）配置详解、TUN 虚拟网卡设置以及升级迁移排错，适合进阶用户与开发者。
sectionCode: CL-14
category: 通用内核与命令行
updatedAt: '2026-12-21'
summary: sing-box 是开源活跃维护的新一代全平台通用代理内核，原生覆盖 Windows、macOS、Linux、Android 与 iOS，以极低内存占用、统一的 JSON 配置体系、原生支持 Hysteria2/TUIC/VLESS Reality 以及高效二进制规则集（.srs）著称。
faq:
  - q: sing-box 和 Mihomo（Clash 系）最大的区别是什么？
    a: Mihomo 延续了 Clash 的 YAML 配置与策略组生态，机场原生订阅支持最广、新手开箱即用；sing-box 采用全新设计的 JSON 架构和二进制规则集（.srs），内存占用更低、跨平台统一性更强，但对服务商提供 sing-box 专用订阅或用户自行编写配置的要求更高。
  - q: iOS 端可以直接免费安装官方 sing-box 客户端吗？
    a: 可以。sing-box 官方在海外区 App Store 提供了免费开源的 Apple 客户端（需海外区 Apple ID 下载），但导入配置时需要标准 sing-box JSON 订阅链接，而非普通 Base64 链接。
  - q: sing-box 升级大版本后旧配置文件报错怎么办？
    a: sing-box 迭代速度较快，部分旧版字段（如早期 geoip/geosite 路径配置）已逐步由远程 rule_set（.srs）替代。升级后可通过 sing-box check -c config.json 命令快速定位废弃字段并按官方文档修正。
---

# sing-box 通用代理内核与多平台配置指南（Windows/macOS/Android/iOS/Linux）

在代理工具发展的头十年里，不同协议往往对应着不同的内核：想用 VLESS Reality 要配 Xray-core，想尝鲜 Hysteria2 或 TUIC 又得额外拉一个独立核心，桌面端、手机端和软路由之间还各玩各的配置格式。**sing-box**（官方网站 `sing-box.sagernet.org`，开源仓库 `SagerNet/sing-box`）的出现彻底打破了这种割裂局面。

它从底层重新设计了入站、出站、路由分流与 DNS 解析引擎，用一套高度一致的 **JSON 配置体系** 和轻量级 **二进制规则集（`.srs`）**，原生把 **VLESS Reality、VMess、Trojan、Shadowsocks 2022、Hysteria2、TUIC、WireGuard** 等几乎全部现代协议收拢进同一个二进制核心里，而且官方同步维护了覆盖 Windows、macOS、Linux、Android、iOS 五大平台的客户端。对于看重低内存占用、跨设备架构统一，或者正在折腾 Linux 开发机与软路由的进阶用户来说，sing-box 几乎是目前绕不开的新一代标杆。

## 一、上手前准备：先看清订阅格式与平台获取渠道

很多人第一次装上 sing-box 容易卡在第一步，根本原因在于直接把普通的 Base64 订阅链接或 Clash YAML 链接往里塞，结果客户端直接提示解析失败。动手之前，先理清两件事。

### 1. 确认你手头的订阅格式

sing-box 要求严格合法的 **JSON 配置文件**。在你准备导入之前，先去机场服务商后台看一眼有没有专门标注 **“sing-box 订阅”** 的链接：
- **有原生 sing-box 订阅**：直接复制链接，无论是手机端官方 App 还是 Linux 命令行，都能一步到位导入。
- **只有 Clash YAML 或通用订阅**：如果你不想自己手写转换模板，在 Windows / macOS / Linux 桌面端完全可以通过 [V2RayN](/clients/v2rayn) 这类支持多内核切换的图形客户端来调用 sing-box 内核——图形前端会自动帮你把节点翻译成 sing-box 认识的 JSON；如果你偏向移动端开箱即用，则可以直接改用兼容 Clash 生态的 [FlClash](/clients/flclash) 或 iOS 端的 [Shadowrocket](/clients/shadowrocket)。

### 2. 五大平台官方正规安装渠道

sing-box 完全开源免费，请务必从官方仓库或正规商店获取，避开来路不明的第三方打包版本：

- **Linux（Debian / Ubuntu / Fedora / Arch / 软路由）**：优先通过官方文档提供的 APT / RPM 仓库或系统包管理器（如 Arch 的 `pacman`）安装，好处是会自动注册好 `sing-box.service` 的 systemd 服务单元，后续升级内核只需要一条包管理更新命令，非常干净。
- **iOS / macOS / tvOS**：需要海外区 Apple ID，在 App Store 搜索官方出品的免费开源客户端 **`sing-box VT`**（注意：千万不要把陌生海外账号登录到系统“设置 → iCloud”，只允许在 App Store 内切换登录以防锁机）。macOS 命令行玩家也可以直接通过 Homebrew 执行 `brew install sing-box` 安装纯内核。
- **Android 安卓**：前往 GitHub Releases（`SagerNet/sing-box`）下载官方的 **`SFA`（sing-box for Android）** 安装包（主流 64 位机型选 `arm64-v8a`），或直接在 Google Play 商店安装。
- **Windows**：官方 Releases 提供纯命令行二进制文件 `sing-box-x.x.x-windows-amd64.zip`。如果习惯图形界面，推荐直接安装桌面客户端 V2RayN 并在核心设置里指定 sing-box。

## 二、全平台分步部署实战

根据你手头的设备类型，下面分别拆解移动端图形客户端和 Linux 服务器命令行的落地步骤。

### 场景 A：Android（SFA）与 iOS 官方客户端快速配置

官方移动端客户端的布局高度一致，哪怕你在安卓和苹果之间来回切换，基本不用重新适应：

1. 安装好官方客户端（Android 为 SFA，iOS 为海外区 App Store 的 sing-box VT）并打开。
2. 切换到 **“Profiles（配置）”** 页面，点击 **“New Profile（新建配置）”**。
3. 在配置类型中选择 **“Remote（远程）”**，名称随便填个好认的备注，在 URL 栏粘贴服务商提供的 sing-box JSON 订阅链接。
4. 打开 **“Auto Update（自动更新）”** 开关，更新间隔设成 `1440` 分钟（每天同步一次）即可，点击右上角保存创建。
5. 切回 **“Dashboard（仪表盘）”**，确认当前选中的是刚刚导入的配置卡片，点击顶部的启动开关，按系统提示同意添加 VPN 配置权限。
6. 启动成功后，在 **“Groups（分组）”** 标签页里就能看到节点策略组，点击测速并挑选延迟低、响应稳的节点即可正常上网。

### 场景 B：Linux / Ubuntu 服务器命令行与 systemd 后台部署

对于无图形界面的 Ubuntu、Debian 开发机、构建服务器或树莓派，用官方源装好 sing-box 后，核心日常操作其实就是校验配置和托管守护进程：

```bash
# 1. 查看当前内核版本号与编译特性，确认包含 with_gvisor / with_utls 等常见标签
sing-box version

# 2. 把准备好的 JSON 配置文件放到 /etc/sing-box/config.json 后，务必先做语法预检
sudo sing-box check -c /etc/sing-box/config.json

# 3. 格式化检查（可选，让手写的 JSON 缩进更工整）
sudo sing-box format -c /etc/sing-box/config.json -w

# 4. 设为开机自启并立刻启动后台服务
sudo systemctl enable --now sing-box

# 5. 查看服务运行状态与最近日志
sudo systemctl status sing-box
sudo journalctl -u sing-box -n 30 --no-pager
```

只要 `sing-box check` 没有任何报错输出、且 `systemctl status` 显示 `active (running)`，内核就已经在后台稳稳跑起来了。如果需要给当前终端临时走代理，只要导出混合端口环境变量（例如 `export all_proxy=http://127.0.0.1:7897`）再用 `curl -I https://www.gstatic.com/generate_204` 测一下，返回 `204` 就说明链路彻底打通。

## 三、现代 sing-box JSON 配置核心骨架详解

相比早期依赖动辄几十兆 `geoip.dat` 和 `geosite.dat` 的旧做法，现代 sing-box 已经全面转向按需加载的 **二进制规则集（`.srs`）** 与显式路由动作（如 `hijack-dns`）。这让它在 iOS 这种只有 50MB 内存上限的苛刻环境里依然游刃有余。

下面是一份结构清晰、去掉了废弃旧字段的现代客户端参考骨架（包含防污染分流 DNS、本地混合代理端口、全局接管 TUN 虚拟网卡、Hysteria2 出站示例及 `.srs` 国内直连分流）：

```json
{
  "log": {
    "level": "info",
    "timestamp": true
  },
  "dns": {
    "servers": [
      {
        "tag": "dns-remote",
        "address": "https://1.1.1.1/dns-query",
        "detour": "proxy"
      },
      {
        "tag": "dns-direct",
        "address": "https://223.5.5.5/dns-query",
        "detour": "direct"
      }
    ],
    "rules": [
      {
        "outbound": "any",
        "server": "dns-direct"
      },
      {
        "rule_set": "geosite-cn",
        "server": "dns-direct"
      }
    ],
    "final": "dns-remote",
    "strategy": "prefer_ipv4"
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7897
    },
    {
      "type": "tun",
      "tag": "tun-in",
      "interface_name": "tun0",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "system"
    }
  ],
  "outbounds": [
    {
      "type": "direct",
      "tag": "direct"
    },
    {
      "type": "hysteria2",
      "tag": "proxy",
      "server": "example.com",
      "server_port": 443,
      "password": "YOUR_PASSWORD",
      "tls": {
        "enabled": true,
        "server_name": "example.com"
      }
    }
  ],
  "route": {
    "auto_detect_interface": true,
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "proxy"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "proxy"
      }
    ],
    "rules": [
      {
        "action": "sniff"
      },
      {
        "protocol": "dns",
        "action": "hijack-dns"
      },
      {
        "ip_is_private": true,
        "outbound": "direct"
      },
      {
        "rule_set": ["geosite-cn", "geoip-cn"],
        "outbound": "direct"
      }
    ],
    "final": "proxy"
  }
}
```

### 拆解这份配置里最关键的四个设计点

1. **为什么 `dns.rules` 里要加 `"outbound": "any"` 走直连 DNS？**
   节点配置里的 `server` 往往填的是域名（比如 `example.com`），内核在连接代理服务器之前，必须先解析节点自己的域名。如果这个域名也傻傻地发给需要走 `proxy` 的远端 DNS 去查，就会陷入“先有鸡还是先有蛋”的死循环。加上这一条规则，内核解析自身出站节点域名时一律走本地直连 DNS，彻底避免启动死锁。
2. **为什么推荐用 `.srs` 二进制规则集替代老的 `.db` 文件？**
   传统全量地理库动辄包含全球几十万条域名和网段，启动时全加载进内存非常吃资源。`.srs` 可以按需只拉取 `geosite-cn` 和 `geoip-cn` 这两个你真正用得上的切片，而且采用二进制预编译结构，查询快、内存极省。
3. **`sniff` 与 `hijack-dns` 路由动作的作用**
   在新版 sing-box 中，协议嗅探（`sniff`）和 DNS 劫持（`hijack-dns`）已经从旧版的入站字段迁移成了独立的路由动作。开启嗅探后，即使客户端程序直接通过 IP 发起连接，内核也能从 TLS SNI 或 HTTP Host 里还原出真实域名，避免因为本地 DNS 缓存或污染导致分流失灵；`hijack-dns` 则会把 TUN 虚拟网卡抓到的所有 53 端口 DNS 请求统统截留交给内置 DNS 模块处理，有效防止 DNS 泄漏。想深入了解原理可阅读[DNS 泄漏与防污染原理](/knowledge/dns-leak)。
4. **TUN 模式的 `stack` 怎么选？**
   桌面端 Linux / Windows / macOS 一般用 `system` 性能开销最低、吞吐最稳；如果在某些特殊网络或容器宿主机环境下遇到 `system` 转发异常，可以切到 `gvisor` 或 `mixed` 栈来提高兼容性。关于代理分流与 TUN 机制的细节，也可以对照[代理分流与 TUN 模式原理](/guides/routing-and-tun)。

### 进阶实战：多节点策略组与 Clash API 可视化面板

上面的最小骨架只放了一个出站节点，真正拿来主力使用时，你手头往往有十几条甚至几十条不同地区的节点，还需要按业务把流量拆开——比如日常查资料走自动选最快延迟的亚太节点，访问 ChatGPT 和 Claude 固定走美国或日本节点，遇到单条线路维护还能一键手动切备用。

在 sing-box 里实现这套逻辑非常干净，只需要在 `outbounds` 中引入 **`selector`（手动选择组）** 和 **`urltest`（自动测速组）**：
- 把所有节点标签填进一个 `urltest` 分组，设置 `url` 为 `https://www.gstatic.com/generate_204`，`interval` 设为 `5m`，`tolerance`（切换容差）设为 `50`。这样只要当前节点没有比其他节点慢出 50 毫秒以上，内核就不会频繁乱切线路导致网页掉登录或视频缓冲。
- 再建一个主 `selector` 分组，把刚才的自动测速组和各个地区的单个节点都放进去作为候选项，平时挂在自动测速上，遇到特定网站需要指定地区 IP 时再手动点选。
- 在 `route.rules` 中增加一条指向 `ai-group` 的域名规则集，把 OpenAI、Anthropic 等 AI 服务单独分流出去，和日常浏览彻底解耦。

如果你在 Linux 无头服务器或者软路由上跑 sing-box，想和 Mihomo 一样通过浏览器可视化切节点、看实时连接和排查分流命中情况，只需在配置根节点加上 `experimental.clash_api` 模块，设置 `external_controller` 为 `127.0.0.1:9090` 并配上强 `secret` 密钥。然后用本地电脑做一次 SSH 端口转发，就能直接在浏览器打开 Metacubexd 或 Yacd 面板管理 sing-box 内核，既享受了 sing-box 的极低内存，又保留了熟悉的可视化操作体验。

### 多平台使用细节差异提醒

虽然底层内核是同一套，但不同操作系统上的落地习惯还是有几处容易踩坑的细节：
- **Windows 桌面端**：普通用户没必要死磕黑框命令行，直接安装 [V2RayN](/clients/v2rayn) 并在核心设置里把路由和协议内核指定为 `sing-box` 即可。日常刷网页开系统代理就行，需要接管命令行或游戏再勾选 TUN 模式（记得以管理员身份运行）。
- **macOS 桌面端**：在海外区 App Store 装的 `sing-box VT` 运行在苹果沙盒里，接管全机流量用的是系统级网络扩展，非常干净省电；如果你平时重度用终端开发，也可以在 `inbounds` 里顺手保留一个本地 `mixed` 端口（如 `7897`），方便给 `git`、`curl` 或脚本显式指定代理环境变量。
- **OpenWrt 软路由**：很多低配家用软路由只有 128MB 或 256MB 内存，跑传统全量地理库很容易触发内存溢出重启。换成 sing-box 配合按需加载的 `.srs` 二进制规则集后，内存压力会大幅下降。配置时记得把 `experimental.cache_file` 的路径放到重启不丢失且空间充足的目录，并把规则集更新周期设为一天以上，避免频繁擦写路由器闪存。

## 四、sing-box 与 Mihomo、Xray-core 深度选型对比

很多进阶用户在搭建个人或团队环境时，常会纠结到底选 sing-box、Mihomo 还是 Xray-core。它们之间没有绝对的谁淘汰谁，核心差异在于生态侧重和你的使用习惯：

| 对比项 | sing-box | Mihomo（Clash 系） | Xray-core |
| :--- | :--- | :--- | :--- |
| **配置格式** | 严格 JSON + 二进制 `.srs` 规则集 | YAML + Rule Providers | JSON + `.dat` 路由库 |
| **内存与轻量表现** | 极低内存占用，非常适合 iOS 与低配软路由 | 中低占用，策略组与面板生态极丰富 | 轻量化，底层非常稳定 |
| **新协议支持** | Hysteria2 / TUIC / Reality / SS2022 全系原生一等支持 | 全面支持主流现代协议 | VLESS XTLS-Reality 标杆，Hysteria2 需靠前端切核 |
| **机场开箱兼容** | 需服务商提供 sing-box 订阅或自行转换 | 机场原生覆盖率最高，拿来就能用 | 配合 v2rayN / v2rayNG 兼容极广 |
| **版本升级策略** | 迭代激进，大版本会果断废弃旧字段 | 非常注重向后兼容 Clash 历史配置 | 迭代稳健，配置格式变化较小 |

**一句大白话选型建议**：如果你不想研究 JSON 语法和版本迁移日志，只想拿到订阅链接五分钟用上全平台，选基于 Mihomo 的 [Clash Verge Rev](/clients/clash-verge-rev) 或 [FlClash](/clients/flclash) 更省心；如果你追求极致的低内存占用、想在 iOS 上用免费开源官方客户端，或者正在部署高并发 Linux 网关、软路由和自建 Hysteria2/TUIC 节点，sing-box 就是目前最值得投入时间学习的内核。

## 五、上游订阅怎么搭，才能发挥 sing-box 的真正实力？

sing-box 底层对现代协议和多路复用优化得非常到位，但再先进的内核也救不了晚高峰疯狂丢包的劣质线路。如果你平时用 sing-box（不管是直接导入 JSON 订阅，还是在 V2RayN 里调用 sing-box 内核跑机场节点）来处理日常开发、查资料、刷流媒体和 AI 工具，挑一家线路底子硬、长期稳定的服务商能省掉 80% 的折腾时间。

结合我们长期跟踪实测的表现，优先推荐以下两家主力梯队：

- **第一主力：[光年梯](/brands/guangnianti)（优惠码 `GNT80`）**
  光年梯在长期稳定性、专线线路质量和整体速度表现上一直非常靠前，晚高峰表现依然稳健，不会出现明明配置没错却频繁断流抽风的尴尬。对于喜欢折腾客户端的用户来说，它的客服工单响应和处理速度很快，碰到订阅链接调整或节点协议适配问题能及时拿到准确回复。套餐设计覆盖面很广：轻度日常主推 **89元/年（每月50G）**，还有非常适合做备用或低频设备的 **89元 200G 不限时** 流量包；日常高频使用直接选月付 **18元/120G 起**，性价比和省心程度都很高。
- **第二主力：[极连云](/brands/jilianyun)（优惠码 `JLY888`）**
  极连云同样以稳健的优质线路、流畅的速度和在线的客服处理效率赢得了不少老用户口碑。配合 sing-box 或 V2RayN 长时间挂在工作机上拉依赖、同步代码、看 4K 视频都非常省心。年付首推 **96元/年（每月60G）**，日常主力成本极低；如果你在服务器上跑容器镜像拉取、数据集下载，或者多台设备重度使用，它最高提供 **122元/1T** 的大流量套餐，完全不用束手束脚。

如果你的网络环境需要多线互补（参考[双机场主备策略](/guides/dual-backup-strategy)），或者想按不同预算配一条辅助订阅，站内这几家也各有侧重：
- **[快狸](/brands/kuaili)（优惠码 `kl888`）**：侧重日常流媒体与常规浏览体验，作为补充订阅很好用。
- **[速界](/brands/sujie)（优惠码 `sujie888`）**：线路均衡实用，适合多设备日常切换。
- **[边缘节点](/brands/bianyuanjiedian)（优惠码 `xk808`）**：适合作为轻量化备用流量池，防止单一上游维护时影响工作流。
- **[可信云](/brands/kexinyun)（优惠码 `kxy80`）**：偏向常规稳定办公与基础资料访问。

## 六、版本升级与高频故障排错

sing-box 是开源社区更新最勤快的内核之一，踩过的坑大多集中在以下四类，对照排查很快就能解决：

1. **升级大版本后无法启动，日志报 `unknown field` 或 `deprecated`**
   这是 sing-box 最常见的情况。它对 JSON schema 校验非常严格，每逢大版本（比如 1.11、1.12 系列）都会清理早期废弃字段（例如老版本的 `geoip`/`geosite` 内置路径、`inbound` 里的 `sniff` 字段等）。不要盲猜，直接在终端运行 `sing-box check -c config.json`，报错信息会精确告诉你哪一行、哪个键名已废弃，对照官方文档的 Migration 迁移说明替换成新语法即可。如果是 Linux 生产环境，建议在包管理器里先锁定稳定版本，确认配置文件已同步更新后再升级。
2. **首次启动一直卡住，日志提示下载 `.srs` 远程规则集超时**
   默认规则集托管在 GitHub 上，如果你的本地宽带直连 GitHub 不通，而配置里又把 `download_detour` 写成了 `direct`（或者没写），就会死等下载超时。解决办法是把 `download_detour` 明确指向可用的代理出站 `proxy`；如果是在完全离线的内网机器上，可以先在有网电脑把 `.srs` 文件下好，放到本地目录，再把 `rule_set` 的 `type` 从 `remote` 改成 `local` 并填上本地 `path`。
3. **开启 TUN 后局域网设备连不上，或者国内网站也走了代理**
   第一，检查 `route.rules` 里有没有 `"ip_is_private": true` 指向 `direct`，并且它必须排在兜底规则前面；第二，检查 `dns.rules` 里是否正确配置了 `geosite-cn` 走国内直连 DNS；第三，确认 `"protocol": "dns"` 配合 `"action": "hijack-dns"` 已经生效，否则系统 DNS 流量绕过内置模块会直接引发解析污染。
4. **使用 Hysteria2 或 TUIC 节点在晚高峰速度波动大**
   Hysteria2 和 TUIC 底层基于 QUIC（UDP 协议），部分地区的运营商宽带在晚高峰会对持续大流量的 UDP 连接进行 QoS 限速或丢包干扰。遇到这种情况并不是 sing-box 内核坏了，只要在策略组里临时切回基于 TCP 的 Trojan 或 VLESS Reality 节点对比测试即可，关于两种传输层差异详见[TCP 与 QUIC 协议对比](/protocols/tcp-vs-quic)。
5. **开启 `strict_route` 后部分国内应用或公司内网异常**
   TUN 入站里的 `strict_route: true` 会通过更严格的路由策略接管几乎全部系统流量，防泄漏效果极好，但在某些装了公司内网 VPN、虚拟机网桥或者多网卡并行的电脑上，可能会把原本走内网网卡的流量一并劫走。碰到这种情况，可以先在 `tun` 配置里加上 `route_exclude_address` 明确排除公司内网网段或虚拟网卡网段，实在冲突严重时再把 `strict_route` 临时改为 `false` 观察。
6. **移动端挂后台耗电偏高或切网后恢复慢**
   检查配置里是不是挂载了十几个甚至几十个远程 `.srs` 规则集并且把 `update_interval` 设得很短（比如每小时更新一次），频繁唤醒网络拉取规则会明显增加手机电量消耗。日常使用保留 `geosite-cn`、`geoip-cn` 和一两个你真正用得上的业务规则集（如 AI 或流媒体）就足够了，更新周期设成 `1d`（每天一次）或 `3d` 最省电。同时注意，如果手机里同时开着其他 VPN 或系统的私有 DNS，也要先关闭避免底层路由互相抢占。

## 七、常见问题（FAQ）

### sing-box 和 Mihomo（Clash 系）最大的区别是什么？
Mihomo 延续了 Clash 的 YAML 配置与策略组生态，机场原生订阅支持最广、新手开箱即用；sing-box 采用全新设计的 JSON 架构和二进制规则集（`.srs`），内存占用更低、跨平台统一性更强，但对服务商提供 sing-box 专用订阅或用户自行编写配置的要求更高。

### iOS 端可以直接免费安装官方 sing-box 客户端吗？
可以。sing-box 官方在海外区 App Store 提供了免费开源的 Apple 客户端（需海外区 Apple ID 下载），但导入配置时需要标准 sing-box JSON 订阅链接，而非普通 Base64 链接。

### sing-box 升级大版本后旧配置文件报错怎么办？
sing-box 迭代速度较快，部分旧版字段已逐步由远程 `rule_set`（`.srs`）和路由动作替代。升级后可通过 `sing-box check -c config.json` 命令快速定位废弃字段并按官方文档修正。

## 八、延伸阅读与资料来源

- **站内关联专题**：[Linux 客户端指南](/clients/linux) · [Mihomo Linux 命令行教程](/clients/mihomo-linux) · [Hysteria2 协议介绍](/protocols/hysteria2) · [TUIC 协议介绍](/protocols/tuic) · [VLESS Reality 协议详解](/protocols/reality) · [主流协议兼容性矩阵](/protocols/compatibility-matrix)
- **参考资料来源**：
  - sing-box 官方文档与版本迁移指南（`sing-box.sagernet.org`）
  - sing-box 官方开源仓库（GitHub: `SagerNet/sing-box`）
