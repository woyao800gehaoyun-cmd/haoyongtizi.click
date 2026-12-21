---
title: Stash 苹果生态教程：iOS 与 macOS 规则同步、Clash YAML 原生兼容与覆写指南
description: 面向苹果全家桶用户的 Stash 实战指南，讲透海外区 App Store 买断制定位、iPhone/iPad/Mac/Apple TV 跨端 iCloud 同步、Clash 与 Mihomo YAML 原生兼容、覆写模块语法及常见排错。
sectionCode: CL-13
category: 主流客户端教程
updatedAt: '2026-12-21'
summary: Stash 是面向苹果生态（iOS / iPadOS / macOS / tvOS）的海外区 App Store 买断制商业代理客户端，核心优势是原生兼容 Clash/Mihomo 的 YAML 订阅与规则语法，并能通过 iCloud 在多台苹果设备间无缝同步配置与覆写规则。
faq:
  - q: Stash 和桌面端的 Clash Verge Rev 订阅完全通用吗？
    a: 高度通用。Stash 原生采用兼容 Clash/Mihomo 的 YAML 配置体系，服务商提供的标准 Clash 订阅链接可以直接导入 Stash 使用，几乎不需要任何格式转换。
  - q: Stash 是免费软件还是付费软件？需要在哪里下载？
    a: Stash 属于海外区 App Store 买断制商业软件（iOS 与 macOS 均持续维护更新），中国大陆区 App Store 无法搜索到，需使用独立海外区 Apple ID 购买下载。
  - q: iPhone 和 Mac 之间用 Stash 同步配置需要额外搭建服务器吗？
    a: 不需要。只要你的 iPhone、iPad 和 Mac 登录了同一个自己的苹果 iCloud 账号并在 Stash 内开启 iCloud 同步，配置文件、覆写模块与策略设置即可自动跨端同步。
---

# Stash 苹果生态教程：iOS 与 macOS 规则同步、Clash YAML 原生兼容与覆写指南

如果你平时桌面上摆着一台 MacBook，兜里揣着一部 iPhone，客厅或者书桌上可能还有 iPad 或 Apple TV，那你肯定体会过这种烦人的割裂感：在电脑上用惯了 [Clash Verge Rev](/clients/clash-verge-rev) 那套清爽的 YAML 规则和策略组，结果换到手机上，要么得重新找一份专属订阅，要么得把同一套自定义分流规则用另一套语法再敲一遍，改一次规则两头都要折腾。

**Stash** 就是专门冲着这个痛点来的。它是一款深耕苹果生态的**海外区 App Store 买断制商业代理客户端**，把 **Clash / Mihomo 的 YAML 语法兼容性**和 **Apple 原生 iCloud 跨端同步**拧在了一起。你在 Mac 上把订阅和覆写规则调顺了，拿起 iPhone 打开 Stash，所有改动自动就跟着落到位了。

这篇实战教程会从苹果全家桶用户的真实场景出发，把 Stash 的买断制获取、iOS 与 macOS 双端安装与权限配置、iCloud 跨端同步避坑、Clash YAML 兼容边界、覆写（`.stoverride`）模块写法，以及终端代理、同步冲突和断连排错全部讲透。

## 一、为什么苹果生态用户越来越偏爱 Stash？

### 1. 原生吃透 Clash / Mihomo 语法，告别“订阅转换折腾”

现在市面上绝大多数主流梯子服务商，后台默认给得最全、维护得最勤快的，就是 **Clash / Mihomo 的 YAML 订阅**。以前在苹果手机上，如果你想用这类订阅，经常得借助转换工具或者资源解析器转来转去，一不小心还会丢掉机场写好的策略组图标或分流细节。

Stash 直接在底层实现了对 Clash 与 Mihomo 配置规范的原生兼容。你从服务商后台复制一条标准 Clash 订阅链接丢进去，里面的节点、策略组、规则提供器（`rule-providers`）、DNS 配置几乎能原样跑起来。而且 Stash 紧跟 Mihomo 的现代协议更新节奏，**Shadowsocks、VMess、Trojan、VLESS（含 Reality）、Hysteria2、TUIC、WireGuard** 这些主流和新一代协议都有完整支持，不会出现“买了个新协议机场，结果手机端一半节点识别不出来”的尴尬。

### 2. 一套习惯打通 iOS、iPadOS、macOS 与 tvOS

很多代理软件在手机和电脑上是完全不同的两套产品，界面逻辑和配置习惯各玩各的。Stash 把 iPhone、iPad、Mac 甚至 Apple TV（tvOS）的界面语言、菜单结构和配置文件标准统一起来了：

- 在 **iPhone / iPad** 上，它通过 iOS 的 Network Extension 稳定接管系统流量，支持桌面小组件快速看流量和切模式；
- 在 **macOS** 上，它提供原生 System Extension 系统扩展和顶部菜单栏控制，能一键切换“系统代理”和“增强模式（TUN 虚拟网卡接管）”，连终端命令行和不支持系统代理的桌面软件也能顺畅接管；
- 在 **Apple TV** 上，装好 tvOS 版 Stash 之后，客厅电视也能直接复用同一套订阅和流媒体分流规则，看 4K 剧不用再去折腾复杂的旁路由。

### 3. 买断制商业定位与配套服务商怎么选

Stash 属于**海外区 App Store 买断制商业软件**，没有按月收费的订阅陷阱，也没有广告。买之前要确认两点：一是中国大陆区 App Store 搜不到它，需要用独立海外区 Apple ID 购买下载；二是软件本身只提供代理客户端能力，**不自带任何节点**，你需要自己准备一条稳定的服务商订阅。

说到配套服务商，既然你都愿意花钱买 Stash 来追求“跨端省心”，那就别在节点质量上省那三五块钱去赌运气。结合好用梯子编辑部核验过的 6 家品牌档案，配合 Stash 最省心的选择非常清晰：

- **第一梯队主力（含 IEPL 专线）**：首选 **第 1 名 [光年梯](/brands/guangnianti)**（核验优惠码 `GNT80`）和 **第 2 名 [极连云](/brands/jilianyun)**（核验优惠码 `JLY888`）。这两家都是中转 + BGP + IEPL 专线三层架构，晚高峰连接稳、日常打开网页和跑 AI 对话响应利落，而且**客服工单处理速度在 6 家品牌里属于第一梯队**，遇到订阅格式微调或节点临时检修都能很快解决。它们的标准 Clash/Mihomo 订阅导入 Stash 基本一次通过：想轻度包年或留份永久防断联备用的，光年梯的 **89 元/年（每月 50G）**、**89 元 200G 不限时** 和 **18 元/120G 月付** 非常能打；如果平时多台苹果设备同时跑、需要更宽裕的流量池，极连云的 **96 元/年（每月 60G）** 以及 **60 元/500G、122 元/1T** 大流量档位性价比极高。
- **纯中转/BGP 性价比备选**：如果你只需要纯月付且想压低尝鲜门槛，按排名依次还有 **第 3 名 [快狸](/brands/kuaili)**（`kl888`，15 元/50G 起步、35 元/250G 灵狸档性价比突出）、**第 4 名 [速界](/brands/sujie)**（`sujie888`，15 元/50G 起步）、**第 5 名 [边缘节点](/brands/bianyuanjiedian)**（`xk808`，25 元/100G 单档月付）和 **第 6 名 [可信云](/brands/kexinyun)**（`kxy80`，15 元/60G 起步）。这四家都没有 IEPL 专线，也只有纯月付形态，适合预算敏感的轻度尝试，真要全天多端稳定干活还是建议优先看前两名。

## 二、安装前准备与账号安全铁律

动手安装前，把下面三件事先确认妥当，能避开 90% 的无谓折腾：

1. **正确使用海外区 Apple ID**：无论在 iPhone 还是 Mac 上，海外区 Apple ID **只登录 App Store**，千万不要在系统设置的顶部去登录别人的共享 iCloud 账号！App Store 里搜 `Stash`，认准正版开发者与图标完成买断下载。注意 iOS/iPadOS 与 macOS 版的商店上架方式和授权说明请以海外区 App Store 页面实时提示为准，别去第三方网站下盗版 `.dmg` 或所谓“免越狱共享签”。
2. **备好你的主 iCloud 账号**：如果你打算用 Stash 的跨端同步，确保你的 iPhone、iPad 和 Mac 在系统设置里登录的是**你自己的同一个苹果主 iCloud 账号**，并且在「iCloud → 使用 iCloud 的 App」里打开了 iCloud 云盘。哪怕你下载软件时用的是美区 App Store 账号，平时系统里登录国区自己的 iCloud 账号，也完全不影响 Stash 正常同步。
3. **复制标准 Clash / Mihomo 订阅链接**：登录服务商后台，直接点击复制 Clash 订阅链接（不需要手动转换成 Base64 或其他格式）。

## 三、从零上手：iOS 与 macOS 双端完整配置流程

Stash 在手机和电脑上的界面逻辑高度一致，学会一端另一端几乎无缝上手，但系统权限的授予步骤在 macOS 上稍微多两步，下面分开讲清楚。

### 1. iOS / iPadOS 端：三分钟完成导入与启动

1. **导入订阅**：打开 Stash，在首页顶部点击当前配置文件的名称（默认叫 `default` 或 `配置`），进入配置列表页，点击右上角 **`+`** 号（或「从 URL 下载」）。把服务商的 Clash 订阅链接粘进去，起个好记的名字（比如 `光年梯主力`），点「下载」。
2. **开启自动更新**：下载完成后，点击选中这份配置让它变成当前激活状态。顺手点一下该配置右侧的详情/设置图标，打开**「自动更新」**，更新间隔设成 `24 小时`（86400 秒）就行，这样机场增减节点时 Stash 会默默帮你刷新，不用隔三差五手动点更新。
3. **确认运行模式与策略组**：回到首页，在「出站模式」一栏确认选的是**「规则模式（Rule）」**——千万别长期开「全局模式（Global）」，否则国内网站全绕海外走，慢还费流量。接着点进「策略组」，展开你的主代理组，点一下右上角的闪电/测速图标，挑一个低延迟的香港、新加坡或日本节点。
4. **启动代理**：回到首页点「启动」，首次开启时 iOS 会弹出“Stash 想要添加 VPN 配置”，点「允许」并验证面容 ID 或密码，右上角出现 VPN 标志就大功告成了。

### 2. macOS 端：系统扩展授权与“系统代理 vs 增强模式”

在 Mac 上装好 Stash 后，导入订阅和选策略组的步骤和 iPhone 一模一样（甚至如果你在 iPhone 上已经开了 iCloud 同步，Mac 上打开同步开关，配置直接就拉下来了）。真正需要留意的是 macOS 的权限和接管模式：

1. **放行 Network Extension（系统扩展）**：首次在 Mac 版 Stash 里点启动时，macOS 会弹窗提示“系统扩展已被阻止”。这时候打开「系统设置 → 隐私与安全性」，往下滑找到允许 Stash 加载系统软件的按钮，输入开机密码或按 Touch ID 放行。
2. **区分“系统代理”和“增强模式（TUN）”**：这是 Mac 用户最容易搞混的两个开关。
   - **仅开系统代理**：Stash 会在 macOS 网络设置里自动填上本地 HTTP/SOCKS 代理端口。Chrome、Safari、Edge 等浏览器会自动走代理，内存和 CPU 开销最小。但缺点是**终端里的 `git`、`curl`、`brew`、`npm`、`docker` 以及部分桌面端 App（如某些邮件客户端、游戏、AI 桌面工具）根本不认系统代理**，你会发现浏览器能上 GitHub，终端里 `git clone` 却卡死不动。
   - **开启增强模式（TUN 虚拟网卡接管）**：Stash 会通过刚才授权的 System Extension 在系统底层拉起一块虚拟网卡，把整台 Mac 的所有网络包（包括终端命令行、UDP 流量和各种不听话的桌面 App）统一收进来按分流规则处理。如果你平时写代码、跑终端或者用各种海外桌面软件，**在 Mac 上强烈建议直接开启增强模式**，一步到位省掉到处配环境变量的麻烦（更多原理与细节可看[macOS 客户端指南](/clients/macos)和[分流规则与 TUN 模式配置](/guides/routing-and-tun)）。

## 四、Apple 生态杀手锏：iCloud 跨端同步实战与防冲突指南

如果说 Clash 兼容性是 Stash 的基本功，那 **iCloud 跨端同步**就是它把其他客户端拉开身位的杀手锏。不需要自己搭 WebDAV 服务器，不需要注册第三方网盘，也不需要每次改完配置用微信文件传输助手传来传去。

### 1. 怎么开启，它到底同步哪些内容？

在 iPhone、iPad 和 Mac 的 Stash 里，依次进入**「设置 → iCloud 同步」**，把开关打开。正常情况下，等待几十秒，你的多台设备就会自动把以下核心资产拉齐：

- **远程订阅配置与本地配置文件**（包括订阅 URL 和名称）；
- **覆写模块（`.stoverride`）**以及你勾选启用了哪些覆写；
- **自定义规则集、本地脚本与证书配置**。

最爽的工作流是这样的：**所有复杂的文本编辑、写覆写规则、整理多机场配置，全部放在屏幕大、有键盘的 Mac 上干**；改完保存后，iCloud 自动把改动推上云端，等你出门拿起 iPhone 打开 Stash，新的规则和覆写已经安静地躺在手机里了。

### 2. 多端同步最容易踩的四个坑，提前避开

第一，**别在两台设备上同时改同一个文件**。iCloud Drive 的同步机制不是实时协同文档，如果你这边 Mac 刚改完一个覆写文件还没上传完，那边 iPhone 也去编辑保存了同一个文件，就会产生版本冲突，导致某一方的修改被旧版本盖掉。养成“Mac 主编辑，iPhone 只消费”的习惯最稳妥。

第二，**同步延迟时怎么判断是不是卡住了？** 如果你在 Mac 上刚新增了配置，iPhone 上等了一分钟还没出现，先别急着重新导入。检查两台设备是否都连着正常网络、系统设置里的 iCloud 云盘是不是满空间了（免费 5GB 如果被照片塞满，iCloud Drive 会直接停摆），然后彻底划掉手机端 Stash 后台再重新打开，通常就能立刻触发拉取。

第三，**注意“节点选中状态”与网络环境的差异**。在家里连电信宽带时可能香港节点最顺，出门切手机移动 5G 时可能新加坡节点更稳。同步配置文件时，如果发现某台设备上的节点选法不太合当前宽带，直接在该设备的策略组里点选切换即可，不用动主配置结构。

第四，**客厅 Apple TV（tvOS）怎么无缝衔接？** 在 Apple TV 上安装 Stash 后，可以通过同局域网的 iPhone 扫码或同一 iCloud 同步把配置传过去。电视上只需要留一份精简的流媒体分流配置，平时开关就在 Apple TV 桌面点一下，看 Netflix、Disney+、YouTube 4K 非常省心。

## 五、Clash / Mihomo YAML 原生兼容深度解析

虽然 Stash 号称“Clash 订阅直接导入就能用”，但真想把它用明白，还是得懂一点点底层 YAML 的结构，这样哪天订阅报错或者某个网站分流不准，你一眼就能看出病根在哪。

### 1. Stash 支持的核心配置模块

一份标准的 Clash / Mihomo YAML 订阅导入 Stash 后，核心由五大块驱动：

- **`proxies`（代理节点列表）**：里面写着每条线路的协议类型（如 `ss`、`trojan`、`vless`、`hysteria2`）、服务器地址、端口、密码和传输层参数。
- **`proxy-groups`（策略组）**：Stash 原生支持 `select`（手动选择）、`url-test`（按延迟自动选最优）、`fallback`（故障转移）和 `load-balance`（负载均衡）。日常建议主力组用 `select`，地区自动组用 `url-test` 并设置合理容差，防断联用 `fallback`。
- **`rule-providers`（远程规则提供器）**：把大块的分流规则（如广告域名、流媒体域名、中国 IP 段）拆成独立的远程小文件按天自动更新，既干净又好维护。
- **`rules`（分流规则）**：支持 `DOMAIN`、`DOMAIN-SUFFIX`、`DOMAIN-KEYWORD`、`IP-CIDR`、`IP-CIDR6`、`GEOIP`、`RULE-SET` 和 `MATCH`（兜底规则）。匹配逻辑也是自上而下、命中即停。
- **`dns`（内置 DNS 引擎）**：Stash 默认推荐配合 `fake-ip` 模式工作。简单说，当你访问一个国外域名时，Stash 会先瞬间返回一个假的保留段 IP（如 `198.18.x.x`）给浏览器，让浏览器立刻建立连接，同时把真实域名原封不动带到远端代理节点去解析。这样做有两个巨大好处：一是响应快（省去本地先查一次 DNS 的时间），二是从根源上杜绝本地宽带 DNS 污染和泄漏。

### 2. 跨端兼容细节：哪些规则在 Mac 上管用、在 iPhone 上不管用？

如果你以前是 Windows 或 macOS 的 Clash 重度用户，把桌面端手写的规则原封不动搬进 Stash，要留意一个细节：**进程名规则（`PROCESS-NAME`）**。

在 macOS 上，Stash 可以识别某个请求是 `curl`、`git` 还是 `WeChat` 发出来的，所以 `PROCESS-NAME,WeChat,DIRECT` 这类规则在 Mac 上完全有效。但在 **iOS / iPadOS 上，由于苹果沙盒机制的严格限制，Network Extension 拿不到其他 App 的进程名**，所以 `PROCESS-NAME` 规则在 iPhone 上会被直接跳过。

因此，写双端通用的自定义规则时，**尽量用 `DOMAIN-SUFFIX`（域名后缀）和 `IP-CIDR`（网段）**，把 `PROCESS-NAME` 只留给 macOS 专属场景，这样同一份覆写同步到 iPhone 和 Mac 上都能稳稳生效。

## 六、覆写（Override / `.stoverride`）完全指南：订阅更新也不丢自定义

这是把 Stash 用出“高级感”的核心技能，也是 80% 的用户没发挥出来的宝藏功能。

### 1. 为什么千万别直接去改机场的原始配置？

很多新手拿到机场的 Clash 订阅后，想给公司的内网域名加一条直连，或者想把 OpenAI 的域名单独指向新加坡节点，于是直接点开主配置文件的 YAML 源码去改。结果到了第二天，Stash 自动更新了一遍订阅，远程拉回来的新文件瞬间把你昨天辛辛苦苦加的十几行规则全冲没了。

**覆写（Override）就是为了彻底解决这个问题而生的。** 它的逻辑特别像拍照时的“滤镜”：机场的远程配置是底片，你写的 `.stoverride` 文件是滤镜。不管底片每天怎么自动更新，只要滤镜开着，Stash 就会在内存中自动把你的自定义规则、DNS 设置或者新增策略组叠加到底片之上，永远不会被覆盖掉。

### 2. 实战覆写模板 1：办公内网直连 + AI 定向分流 + 防污染 DNS

在 Stash 的「覆写」页面点击右上角新建，或者在 Mac 上新建一个后缀为 `.stoverride` 的文本文件，把下面这段配置粘进去（注意把 `AI专用` 或 `PROXY` 改成你主配置里实际存在的策略组名称）：

```yaml
name: 日常办公与AI定向分流
desc: 保证公司内网与家庭局域网直连，将常用AI与开发服务导向指定代理组，并优化防污染DNS

# 自定义分流规则（Stash 会自动将其前置，优先级高于订阅里的默认 rules）
rules:
  # 1. 局域网与公司内网强制直连，no-resolve 防止触发多余 DNS 查询
  - DOMAIN-SUFFIX,company.local,DIRECT
  - DOMAIN-SUFFIX,lan,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve

  # 2. AI 工具域名定向走指定代理组（建议指向不含香港的节点组）
  - DOMAIN-SUFFIX,openai.com,PROXY
  - DOMAIN-SUFFIX,chatgpt.com,PROXY
  - DOMAIN-SUFFIX,oaistatic.com,PROXY
  - DOMAIN-SUFFIX,oaiusercontent.com,PROXY
  - DOMAIN-SUFFIX,anthropic.com,PROXY
  - DOMAIN-SUFFIX,claude.ai,PROXY
  - DOMAIN-SUFFIX,gemini.google.com,PROXY

  # 3. 常用代码托管与技术文档稳定走代理
  - DOMAIN-SUFFIX,github.com,PROXY
  - DOMAIN-SUFFIX,githubusercontent.com,PROXY

# 优化 DNS 上游，兼顾国内解析速度与防污染
dns:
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
    - "time.*.com"
    - "ntp.*.com"
```

保存后在「覆写」列表里把它的开关拨成开启状态，你会发现：哪怕你的机场订阅每天凌晨自动刷新，你写的内网直连和 AI 分流照样纹丝不动。其中 `fake-ip-filter` 那几行特别实用，它能防止时间同步（NTP）、局域网发现服务和部分国内软件的本地检测因为拿到假 IP 而抽风。

### 3. 实战覆写模板 2：给不同业务开小灶（自定义策略组叠加）

如果你主订阅里的策略组太粗糙，想单独拉出一个只包含新加坡和日本节点的 `AI专线` 策略组，也可以在覆写里用 `proxy-groups` 搭配正则筛选来动态生成（注意不同机场节点命名略有区别，按自己订阅里的关键词微调）：

```yaml
name: 独立AI节点策略组
desc: 自动从当前订阅里筛选新加坡与日本节点组成独立静态组，方便AI业务固定出口

proxy-groups:
  - name: AI专线
    type: select
    include-all: true
    filter: "(新加坡|日本|SG|JP|Singapore|Japan)"

rules:
  - DOMAIN-SUFFIX,openai.com,AI专线
  - DOMAIN-SUFFIX,chatgpt.com,AI专线
  - DOMAIN-SUFFIX,anthropic.com,AI专线
  - DOMAIN-SUFFIX,claude.ai,AI专线
```

### 4. 关于 Tile 磁贴、抓包与脚本的克制提醒

Stash 也自带了 HTTP 抓包、轻量重写、Tile 首页信息磁贴和脚本运行能力。在 macOS 上由于内存充裕，你怎么玩都无所谓；但在 **iPhone / iPad 上，请始终记住 iOS 对 Network Extension 的 50MB 内存硬上限**。

别在覆写里一口气挂五六个十几万行的去广告规则集，也别动不动开全域名 HTTPS 解密。保持覆写精简、只解决刚需分流和 DNS 优化，你的 iPhone 版 Stash 就能像系统自带功能一样在后台稳稳待着，既不杀后台也不掉电。

## 七、横向对比：Stash vs Shadowrocket vs Quantumult X vs Clash Verge Rev

选客户端最怕听别人一顿夸就盲目掏钱，下面把苹果用户最常拿来对比的四款工具摊开看：

| 对比维度 | Stash | [Shadowrocket](/clients/shadowrocket) | [Quantumult X](/clients/quantumult-x) | [Clash Verge Rev](/clients/clash-verge-rev) |
| :--- | :--- | :--- | :--- | :--- |
| **支持平台** | iOS / iPadOS / macOS / tvOS | iOS / iPadOS | iOS / iPadOS | Windows / macOS / Linux |
| **收费模式** | 海外区 App Store 买断制 | 海外区 App Store 买断制 | 海外区 App Store 买断制 | 开源免费 |
| **订阅体系** | 原生兼容 Clash / Mihomo YAML | Base64 / 单节点 / 自有规则 | 专用语法 + JS 资源解析器 | 原生 Mihomo YAML |
| **现代协议支持** | 完整（含 Hysteria2 / TUIC / Reality） | 极全（跟进最快） | 偏重传统主流协议 | 完整（Mihomo 内核） |
| **跨端同步** | 原生 iCloud 无缝同步 | 手动扫码或导入链接 | iCloud 配置文件同步（仅移动端为主） | 支持 WebDAV 手动备份 |
| **最适合谁** | 同时用 iPhone + Mac，看重统一 Clash 规则与跨端同步的用户 | 只有 iPhone、追求高性价比和极简上手的用户 | 偏爱高度自定义策略、SSID 切换与 HTTP 调试的玩家 | 电脑端跨 Windows/Mac/Linux 的免费主力 |

**一句话决策建议**：
- 只有一台 iPhone，电脑是 Windows？电脑装免费的 [Clash Verge Rev](/clients/clash-verge-rev)，手机装高性价比的 [Shadowrocket](/clients/shadowrocket) 或 Stash（想统一用同一条 Clash 订阅和覆写逻辑的话选 Stash 依然很香）。
- 手机是 iPhone、电脑是 Mac，手里还有 iPad？直接上 **Stash**，开启 iCloud 同步，两台设备的体验衔接度目前在苹果生态里数一数二。

## 八、常见故障与排错指南

### 1. 导入 Clash 订阅时报错 `YAML Parse Error` 或无法解析

- **先核对链接类型**：确认复制的是服务商后台的 Clash / Mihomo 订阅链接，别把 V2RayN 的 Base64 链接直接粘进来了。
- **排查语法兼容**：极少数老旧机场下发的 YAML 里可能夹带了非标准缩进或早已废弃的旧字段。可以尝试在服务商后台切换成“Mihomo / Clash Meta 专用订阅”，如果依然报错，直接提工单联系客服核实（这也是前面强调选光年梯、极连云这类工单处理快的服务商很省心的原因），也可以对照[订阅失效排查指南](/faq/subscription-failed)逐项核验。

### 2. macOS 开启 Stash 后，浏览器正常但终端（Terminal / git / brew）不走代理

- 这是最典型的“只开了系统代理、没开增强模式”症状。
- **最省心的解法**：直接在 macOS 版 Stash 顶部菜单栏或主界面，开启**「增强模式（TUN 接管）」**，随后在终端里执行 `curl -I https://www.google.com` 验证，正常返回响应头就通了。
- **如果不想开 TUN 只想临时让终端走代理**：在终端里手动导出 Stash 的混合代理端口（默认通常为 `7890`，具体以 Stash 设置页显示的端口为准）：

```bash
export http_proxy=http://127.0.0.1:7890
export https_proxy=http://127.0.0.1:7890
export all_proxy=socks5://127.0.0.1:7890
```

### 3. iCloud 同步没反应，iPhone 看不到 Mac 新建的覆写

- 确认两台设备的系统「设置 → Apple ID → iCloud」登录的是**同一个主账号**（别把 App Store 账号和系统 iCloud 账号搞混）。
- 检查 iCloud 存储空间是不是满了，空间爆红时苹果会暂停所有 App 的云盘同步。
- 在两台设备的 Stash 里先关闭再重新打开「iCloud 同步」，等半分钟刷新列表即可。

### 4. iOS 端偶发后台断连，或者从 Wi-Fi 切到 5G 时网页卡顿好几秒

- **先排查内存占用**：如果你在「覆写」里挂载了好几个动辄几万行的远程广告拦截列表，立刻精简掉，把后台扩展内存压在 50MB 红线以下。
- **网络切换瞬断**：从家里 Wi-Fi 走出门切到 5G 时，底层 TCP 连接会重建，偶尔卡顿一两秒属于正常现象；如果切完 5G 后一直转圈不恢复，点开 Stash 看一下当前节点是否对手机运营商（比如移动/联通/电信）不友好，换一条 BGP 入口或 IEPL 专线节点通常能明显改善。

### 5. 开启 Stash 后，家里 AirDrop 传图变慢、连不上打印机或 NAS

- 检查你的主配置或覆写里，是否把 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12` 以及 `*.local`、`*.lan` 加入了 `DIRECT` 规则和 `dns.fake-ip-filter`。加上前面第六节里的那段局域网直连覆写，这类局域网设备失灵的问题基本都能一次根治。

## 九、常见问题（FAQ）

### Stash 和桌面端的 Clash Verge Rev 订阅完全通用吗？

高度通用。Stash 原生采用兼容 Clash/Mihomo 的 YAML 配置体系，服务商提供的标准 Clash 订阅链接可以直接导入 Stash 使用，几乎不需要任何格式转换；只需注意桌面端专属的 `PROCESS-NAME` 进程规则在 iOS 上不会生效，通用规则建议以域名和 IP 网段为主。

### Stash 是免费软件还是付费软件？需要在哪里下载？

Stash 属于海外区 App Store 买断制商业软件（iOS 与 macOS 均持续维护更新），中国大陆区 App Store 无法搜索到，需使用独立海外区 Apple ID 购买下载。切勿在系统 iCloud 登录共享账号，也不要安装来路不明的第三方安装包。

### iPhone 和 Mac 之间用 Stash 同步配置需要额外搭建服务器吗？

不需要。只要你的 iPhone、iPad 和 Mac 登录了同一个自己的苹果主 iCloud 账号并开启了 iCloud 云盘，在 Stash 内打开 iCloud 同步开关，配置文件、覆写模块与策略设置即可自动跨端同步。

## 十、延伸阅读与资料来源

- **站内关联专题**：[iOS 苹果客户端指南](/clients/ios) · [macOS 梯子指南](/clients/macos) · [Clash Verge Rev 完整教程](/clients/clash-verge-rev) · [Shadowrocket 小火箭教程](/clients/shadowrocket) · [分流规则与 TUN 模式配置](/guides/routing-and-tun) · [订阅导入完整教程](/guides/subscription-import)
- **站内品牌参考**：[全部梯子品牌资料档案总览](/brands/) · [光年梯档案（TA-01）](/brands/guangnianti) · [极连云档案（TA-02）](/brands/jilianyun)
- **参考资料来源**：
  - Stash 官方技术文档（`stash.wiki`）
  - Apple App Store 海外区 Stash 应用页面
