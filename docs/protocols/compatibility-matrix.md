---
title: 主流代理协议与客户端内核兼容性矩阵（2026—2027）
description: 全面整理 Mihomo、sing-box、Xray-core 及 Clash Verge Rev、FlClash、V2RayN、Shadowrocket、Stash、Quantumult X 对主流代理协议的完整兼容矩阵与排坑指南。
sectionCode: PROTO-10
category: 代理协议图鉴
updatedAt: '2026-12-21'
summary: 决定你能不能用上新协议的关键不是软件图标和界面，而是底层代理内核；目前 Mihomo（Clash.Meta）、sing-box 与 iOS 端 Shadowrocket 的现代协议覆盖率最全，而早已停更的原版 Clash 内核不支持 SS 2022、VLESS、Reality、Hysteria2 与 TUIC，继续硬扛只会反复遭遇导入报错和节点缺失。
faq:
  - q: 为什么同一个订阅链接在手机小火箭里能看到几十个 Hysteria2 和 VLESS 节点，导入电脑旧版 Clash 却报错或节点全消失？
    a: 因为原版 Clash（含 Clash for Windows、旧版 ClashX）早在 2023 年底就已经删库停更，它的内核压根不认识 Shadowsocks 2022、VLESS、Reality、Hysteria2 和 TUIC 这些新协议字段，导入时会直接报语法错误或者静默过滤掉。把电脑客户端换成基于 Mihomo 内核的 Clash Verge Rev 或 FlClash 就能彻底解决。
  - q: 苹果手机上的 Quantumult X 为什么不支持 Hysteria2 和部分新协议？
    a: Quantumult X 走的是闭源商业自研路线，核心强项是 HTTP 重写、去广告脚本和经典 TCP 协议的精细分流，对新兴 QUIC 协议和 XTLS-Reality 全套特性的跟进速度明显慢于开源的 Mihomo、sing-box 以及同平台的 Shadowrocket。想在 iOS 上实现全协议通吃，优先选 Shadowrocket 或 Stash。
  - q: 底层内核在 Mihomo、sing-box 和 Xray-core 之间到底该怎么选？
    a: 绝大多数买商业梯子订阅的普通用户优先选 Mihomo 内核（代表客户端 Clash Verge Rev、FlClash），对市面上绝大多数 Clash 格式订阅开箱即用且协议齐全；喜欢全平台统一配置、玩软路由或 Apple TV 的进阶用户可选 sing-box；专注自建 VLESS-Reality 与 Xray 首发特性的用户推荐 Xray-core（如 V2RayN、v2rayNG）。
---

# 主流代理协议与客户端内核兼容性矩阵（2026—2027）

在帮普通读者排查「订阅导入报错」「节点列表少了一大半」「明明买了新套餐却死活连不上」这些故障时，我们发现一个特别有意思的现象：**超过一半的问题，根本不是梯子服务商跑路了，也不是宽带把线路封了，而是你电脑或手机上装的客户端底层内核太老，压根读不懂服务商下发的新协议。**

最典型的画面每天都在上演：你在苹果手机的 Shadowrocket（小火箭）里导入订阅，刷新出来四十个节点，香港、日本、新加坡跑得飞起；转头把一模一样的订阅链接复制到 Windows 电脑那套用了三年的旧版 Clash for Windows 里，屏幕啪地弹出一行红字 `unsupported proxy type: hysteria2`，或者干脆导入成功了却只剩下孤零零两个老节点。你要是不懂背后的门道，很容易冲去客服工单里大骂「你们家电脑端订阅坏了」。

为了帮你彻底告别在不同设备之间反复试错的折腾，这篇指南把 2026—2027 年所有主流的**底层代理内核**、**全平台图形客户端**、**订阅格式与 UA 识别潜规则**以及**高频报错排错清单**全部摊开讲透。看懂这一篇，以后换任何新手机、新电脑或者新梯子，五分钟就能配出零踩坑的客户端组合。

## 一、先破除一个最大误区：决定兼容性的不是「软件外壳」，而是「底层内核」

新手挑代理软件，习惯只看软件名字和界面好不好看。其实在桌面端和安卓端，绝大多数开源代理软件都是典型的**「图形外壳（GUI）+ 代理内核（Core）」分离架构**。

打个接地气的比方：图形外壳就像汽车的方向盘、仪表盘和座椅，负责让你舒舒服服地点开关、看流量曲线、选节点地区；而底层代理内核才是引擎盖下面真正烧油发力的发动机。**你的客户端能不能识别 VLESS-Reality、能不能跑通 Hysteria2 端口跳跃、支不支持 Shadowsocks 2022 加密，100% 取决于引擎盖下面装的是哪颗内核，跟外壳长什么样几乎没关系。**

拿最常见的几款软件举个例子，你一下就明白了：
- **[Clash Verge Rev](/clients/clash-verge-rev)** 和 **[FlClash](/clients/flclash)** 虽然界面风格完全不同，但它们引擎盖下面装的都是同一颗 **Mihomo（原 Clash.Meta）** 内核，所以它们对协议的兼容能力几乎一模一样；
- **[V2RayN](/clients/v2rayn)** 则更像一台支持换发动机的改装车，它自己本身不干加密转发的活，而是在后台同时集成了 **Xray-core** 和 **sing-box** 两套内核，遇到 VLESS-Reality 自动调 Xray 跑，遇到 Hysteria2 或 TUIC 自动切 sing-box 跑；
- **原版 Clash for Windows / 旧版 ClashX / 旧版 Clash for Android** 之所以现在频频报错，是因为它们绑定的是 2023 年底就彻底删库停更的**原版 Clash 内核**，时间永远停在了老版本，后面的新协议一个都不认识；
- 至于苹果 iOS 生态里的 **Shadowrocket（小火箭）**、**Stash** 和 **Quantumult X（圈 X）**，因为苹果 App Store 对内存和进程管理有严格限制，它们都是把界面和自研/深度定制内核打包成一个独立商业 App，所以协议支持进度完全看各自开发团队的更新节奏。

记住这个底层逻辑，你就再也不会被市面上五花八门的新客户端名字绕晕了——以后遇到任何没听过的新软件，先看一眼它的介绍页写着「基于哪个内核」，它的协议上限你就瞬间心里有底了。

## 二、四大底层代理内核协议支持全景矩阵

目前整个开源代理生态，已经高度收敛为三大现役现代内核（**Mihomo**、**sing-box**、**Xray-core**）以及一个应当彻底送进博物馆的淘汰内核（**原版 Clash**）。先把硬核支持情况拉成一张总表：

| 代理协议 / 核心特性 | Mihomo (原 Clash.Meta) | sing-box | Xray-core | 原版 Clash（已停更） |
| --- | --- | --- | --- | --- |
| **Shadowsocks (经典 AEAD)** | 完整支持 | 完整支持 | 完整支持 | 支持 |
| **Shadowsocks 2022 (SIP022)** | 完整支持 | 完整支持 | 完整支持 | **不支持** |
| **SSR (ShadowsocksR)** | 兼容保留（不推荐） | 已彻底移除 | 不支持 | 支持（已过时） |
| **Trojan (TCP / WS / gRPC)** | 完整支持 | 完整支持 | 完整支持 | 支持 |
| **VMess (TCP / WS / gRPC)** | 完整支持 | 完整支持 | 完整支持 | 支持 |
| **VLESS (TLS / WS / gRPC)** | 完整支持 | 完整支持 | **原生主力支持** | **不支持** |
| **XTLS-Vision + Reality** | 完整支持 | 完整支持 | **原生首发支持** | **不支持** |
| **Hysteria2 (含端口跳跃)** | 完整支持 | 完整支持 | 新版已支持 | **不支持** |
| **TUIC v5 (0-RTT / Datagram)** | 完整支持 | 完整支持 | 有限/依赖社区更新 | **不支持** |
| **WireGuard 代理出站** | 完整支持 | 完整支持 | 支持 | 仅极有限支持 |
| **链式代理 (Relay / Dialer-Proxy)** | 完整支持（配置直观） | 完整支持（Detour 字段） | 支持（Sockopt/ProxySettings） | 仅支持简单 Relay |
| **uTLS 浏览器指纹模拟** | 完整支持 | 完整支持 | 完整支持 | **不支持** |
| **主流配置文件格式** | Clash YAML 生态霸主 | 现代统一 JSON + SRS 规则集 | V2Ray/Xray JSON | 旧版 Clash YAML |

光看表里的「完整支持」还不够，每一颗内核在真实日常使用里都有自己的脾气和主战场，下面逐个扒清楚：

### 1. Mihomo（原 Clash.Meta）：普通订阅用户的绝对主力
如果你平时买的是商业梯子，直接复制官网给的 Clash 订阅链接导入客户端，那 **Mihomo 就是当前最省心、容错率最高的内核，没有之一。**

它在原版 Clash 停更后完美接管了整个 Clash YAML 规则生态，不仅把 Shadowsocks 2022、VLESS、XTLS-Reality、Hysteria2、TUIC v5、WireGuard 这些现代协议全塞了进去，还保留了大家最习惯的「代理组（Proxy Groups）」「延迟测速」「规则分流（Rule Providers）」以及非常方便的「链式代理（`dialer-proxy`）」功能——比如你想用商业专线中转去套一个自己买的海外独享住宅 IP，在 Mihomo 的配置文件里加一行 `dialer-proxy` 就能直接串起来（详见 [原生 IP 与家宽 IP 区别详解](/knowledge/ip-types)）。

它的唯一小缺点，是 YAML 配置和完整规则集在低配路由器上吃内存稍微多一点点，但对于现代手机和电脑来说完全可以忽略不计。

### 2. sing-box：野心最大的全平台统一现代内核
sing-box 是这几年发展最猛的「大一统」新一代代理内核。它的设计目标非常纯粹：把历史上 V2Ray、Clash、Hysteria、TUIC、WireGuard 各自为政的混乱代码全部推倒重来，用一套高度规范、精简、高性能的 Go 代码统一实现。

它在两个地方特别讨进阶玩家喜欢：
- **极致的跨平台与低内存表现**：不但官方亲自维护 Windows、macOS、Linux、Android、iOS 甚至 Apple TV（tvOS）全套客户端，还推出了二进制编译格式的规则集（`.srs`），相比动辄加载几万行文本规则的传统方式，在内存只有 15MB—50MB 限制的 iOS 网络扩展进程和低配 OpenWrt 软路由上，稳定性和防闪退能力非常出色。
- **对新兴协议反应极快**：Hysteria2 刚发布没多久，sing-box 就第一时间跟进完整支持；TUIC v5、ShadowTLS、ECH（加密客户端问候）等前沿特性也基本都是第一批落地。

但对纯新手来说，sing-box 也有一道现实门槛：**目前市面上直接原生提供「sing-box 格式 JSON 订阅」的商业梯子仍然远不如 Clash 订阅普及**，而且 sing-box 在大版本更新时偶尔会果断废弃旧配置字段（破坏性更新），导致你从网上抄来的旧模板突然报错。如果你不想折腾写 JSON，还是先用 Mihomo 生态的客户端更省事。

### 3. Xray-core：VLESS 与 Reality 的发源地
Xray-core 是整个 [VLESS](/protocols/vless-vs-vmess)、`xtls-rprx-vision` 和 [XTLS-Reality](/protocols/reality) 技术的亲生父亲。

凡是 Project X 团队推出什么新的抗审查黑科技（比如 Reality 升级特性、XHTTP 新传输层等），**永远是 Xray-core 自己首发支持**，其他内核（Mihomo、sing-box）通常要等方案稳定后再跟进移植。

如果你是喜欢自己买海外 VPS 搭单节点、追新特性的技术玩家，或者安卓手机上就想要一个占用极低、不搞花哨规则的轻快软件（[v2rayNG](/clients/v2rayng)），Xray-core 依然稳如磐石。不过在多节点复杂分流、策略组切换和 QUIC 协议大杂烩场景下，单独用 Xray-core 的配置体验不如 Mihomo 和 sing-box 顺手，这也是为什么桌面端的 [V2RayN](/clients/v2rayn) 直接把 Xray-core 和 sing-box 两个内核都打包进去了。

### 4. 原版 Clash 内核：别再留恋，请立刻卸载迁移
2023 年 11 月原版 Clash 删库停更至今已经过去多年，网上各种残存的「Clash for Windows 汉化破解版」不仅完全不支持近几年的所有新协议，还混杂着大量第三方打包的恶意加料安装包。无论你以前用得有多顺手，**请立刻参照 [原版 Clash 停更迁移指南](/clients/clash) 迁移到 Clash Verge Rev 或 FlClash**，既安全又能一劳永逸解决订阅导入报错。

## 三、全平台主流图形客户端兼容性总表（2026—2027 实测核验）

看完底层内核，再落到大家每天真正在电脑和手机上点开的图形软件。结合 [全平台客户端总览](/clients/)，下表按操作系统和底层引擎整理了最常用 10 款客户端的真实协议支持情况：

| 客户端名称 | 运行平台 | 底层内核 | SS 2022 | Trojan | VLESS + Reality | Hysteria2 | TUIC v5 | 核心特点与上手教程 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Clash Verge Rev** | Win / macOS / Linux | Mihomo | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 桌面端综合首选，界面清爽 · [教程](/clients/clash-verge-rev) |
| **FlClash** | Win / macOS / Android / Linux | Mihomo | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 跨平台统一 UI，颜值与易用兼得 · [教程](/clients/flclash) |
| **V2RayN** | Win / macOS / Linux | Xray + sing-box 双核 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 支持（切 sing-box） | 单节点与多订阅通吃，极客最爱 · [教程](/clients/v2rayn) |
| **v2rayNG** | Android | Xray-core（新版含扩展） | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 部分/视版本 | 安卓老牌轻量，省电少折腾 · [教程](/clients/v2rayng) |
| **Shadowrocket（小火箭）** | iOS / iPadOS / macOS(M芯片) | 自研全协议引擎 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 苹果端协议覆盖最全、价格亲民 · [教程](/clients/shadowrocket) |
| **Stash** | iOS / iPadOS / macOS / tvOS | 兼容 Mihomo 生态 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 苹果生态无缝同步 Clash YAML · [教程](/clients/stash) |
| **Quantumult X（圈 X）** | iOS / iPadOS | 自研闭源规则引擎 | 有限/视版本 | 完整支持 | 有限（对完整 Vision/Reality 跟进较慢） | **不支持** | **不支持** | 专攻重写去广告脚本与经典协议 · [教程](/clients/quantumult-x) |
| **sing-box 官方客户端** | 全平台（含 Apple TV） | sing-box | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 官方原汁原味，适合 JSON 进阶玩家 · [教程](/clients/sing-box) |
| **Mihomo Linux / 软路由** | Linux / OpenWrt | Mihomo | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 旁路由/透明网关主力 · [教程](/clients/mihomo-linux) |
| **Clash for Windows (原版)** | 已停更 | 原版 Clash | **不支持** | 支持 | **不支持** | **不支持** | **不支持** | 已淘汰，切勿继续使用 · [迁移](/clients/clash) |

> **核验说明**：客户端协议能力会随正式版更新持续演进，上表基于 2026 年末各项目公开稳定版功能核实；遇到导入异常时，请先确认你的软件版本和内核版本不是一年前的老库存。

### 深度拆解几个最容易让新手踩坑的客户端细节

1. **iOS 端三巨头：小火箭、Stash 和 Quantumult X 怎么才不买错？**
   苹果手机在美区 App Store 买代理软件都是要花真金白银的（美金付费），买之前一定要想清楚自己的用途：
   - **绝大多数普通人无脑买 [Shadowrocket（小火箭）](/clients/shadowrocket)**：几美元买断，对新协议的跟进速度堪称苹果端「卷王」，无论是 SS 2022、Trojan、VLESS-Reality 还是 Hysteria2、TUIC v5 全部通吃，直接扫二维码或贴通用/Clash 订阅就能用，几乎不会出现「服务商上了新协议我连不上」的尴尬。
   - **如果你电脑用 Clash Verge Rev、希望手机和电脑共用同一套精细分流规则**：选 **[Stash](/clients/stash)**。它是专门按 Mihomo/Clash 生态打造的苹果客户端，Clash 订阅原样导入、策略组和规则体验跟电脑端完全一致，对现代协议的支持也非常齐全。
   - **慎选 [Quantumult X](/clients/quantumult-x) 作为唯一代理软件**：圈 X 的强项在于极度强大的 HTTP 复写（Rewrite）、MitM 解密和去广告脚本，很多折腾自动化规则的老玩家爱不释手。但它**明确不支持 Hysteria2 和 TUIC**，对部分新兴协议的跟进也偏保守。如果你的主力梯子或者自建小鸡依赖 QUIC 协议或 VLESS-Reality 完整特性，单买圈 X 会很憋屈。

2. **V2RayN 的「多内核路由」为什么有时会让新手犯迷糊？**
   新版 [V2RayN](/clients/v2rayn) 非常强大，允许你在设置里指定不同协议默认调用哪颗内核（比如 VLESS 走 Xray，Hysteria2 和 TUIC 走 sing-box）。但新手经常会遇到一种怪事：明明自己把 V2RayN 主程序升级到了最新版，导入新节点还是报错。点开目录一看，主程序更新了，里面存放的 `xray.exe` 或 `sing-box.exe` 内核文件还是半年前的老版本！记得在 V2RayN 菜单栏里手动点一次「检查更新 -> 更新 Xray / sing-box 内核」，把外壳和引擎同步升上去才算真升级。

3. **Clash Verge Rev 与 FlClash 怎么二选一？**
   两者内核都是 Mihomo，核心能力平分秋色。区别在定位：[Clash Verge Rev](/clients/clash-verge-rev) 在 Windows 和 macOS 桌面端沉淀更久，脚本覆写、TUN 虚拟网卡、系统服务模式（免每次弹管理员授权）非常成熟稳定；[FlClash](/clients/flclash) 用 Flutter 写了全平台统一界面，最大的亮点是**安卓手机和电脑长得几乎一模一样**，如果你讨厌在电脑用一套软件、在安卓手机上又要重新学另一套完全不同的界面，FlClash 会让你极其顺手。

## 四、协议细分版本的「隐藏暗坑」：为什么写着支持，真连起来还是报错？

很多进阶用户和自建玩家遇到过更离谱的事：明明查了兼容性表，自己用的客户端白纸黑字写着支持 Shadowsocks、VLESS、Hysteria 和 TUIC，结果导入节点之后照样红字报错、握手失败。

这通常是因为**同一套协议家族下面，存在互不兼容的「新旧代差」或者「小众传输层扩展」**。下面这五个暗坑，踩中任何一个都能折腾掉你半个晚上：

### 1. Hysteria v1 与 Hysteria2 彻底不兼容
虽然名字里都有 Hysteria，但 Hysteria2 是开发团队把初代 Hysteria 推倒重写后的全新协议，握手格式、认证字段和拥塞控制机制完全变了样。如果你在老教程里看到 `obfs` 参数和老版配置，那是早已淘汰的 v1；如今所有商业服务商和现代一键脚本下发的都是 **Hysteria2**。千万别把 v1 的配置强行塞进 v2 的客户端里，也不要把 v2 节点导入只支持 v1 的古董版软件。

### 2. TUIC v4 与 TUIC v5 的认证字段断层
[TUIC 协议](/protocols/tuic) 同样经历过一次不向下兼容的大换代。早期 v4 版本只需要一个 `token` 字段，而目前全网通行的 **TUIC v5** 改成了 `uuid` 加 `password` 双字段认证。如果你在老旧的订阅转换模板里导出 TUIC 节点，转换工具可能会错误地按 v4 格式吐出字段，导致新版 Mihomo、sing-box 或小火箭直接报错拒连。核对节点时，看到 `uuid` 和 `password` 并存才是正经的 v5 格式。

### 3. Shadowsocks 2022 的加密套件与多用户标识（EIH）
普通用户容易把老版 Shadowsocks（如 `aes-256-gcm`、`chacha20-ietf-poly1305`）和 [Shadowsocks 2022](/protocols/shadowsocks-2022)（如 `2022-blake3-aes-128-gcm`、`2022-blake3-aes-256-gcm`）混为一谈。不仅老内核完全不认识 `2022-blake3` 开头的加密方式，就连部分早期的第三方客户端在遇到商业多用户服务端开启 **EIH（多用户密钥分段，密码字段中间带冒号 `:`）** 时，也会因为解析不了冒号分隔的双段 Base64 密钥而连接失败。遇到这类情况，把客户端内核升级到近一年的正式版即可化解。

### 4. VLESS 传输层大分化：别盲目追逐「内核独享」的新传输层
在 Xray-core 生态里，[VLESS](/protocols/vless-vs-vmess) 就像一节万能车厢，下面可以挂各种不同的轮子（传输层）：最经典通用的是 `TCP + Vision + Reality`，其次是 `WebSocket (WS)`、`gRPC` 和 `HTTPUpgrade`，最近 Xray 又推出了极客向的 `XHTTP (SplitHTTP)`。

这里有个现实的兼容性规律：**凡是 Xray 团队刚推出不久的新传输层，往往只有最新版的 Xray-core（如电脑端 V2RayN、安卓端新版 v2rayNG）支持得最好，而 Mihomo、sing-box 以及 iOS 端的 Stash、Quantumult X 可能会滞后几个月甚至暂不跟进。** 如果你手里同时有 Windows 电脑、iPhone 和软路由，自建或挑节点时老老实实用最稳妥的 `VLESS + TCP + Vision + Reality` 或标准 `Trojan`，千万别为了尝鲜去开冷门实验性传输层，否则就会落入「电脑能连、手机全挂」的尴尬境地。

### 5. Trojan 标准版与 Trojan-Go 扩展的兼容差异
原版标准 [Trojan](/protocols/trojan)（纯 TCP + TLS）是全地球客户端兼容性最好的协议之一，连十年前的老设备都能跑。但早年社区衍生出过一个带 WebSocket 和 Mux 多路复用扩展的 **Trojan-Go**。部分精简内核在遇到非标 Trojan-Go 扩展参数时会出现兼容性抽风。如今无论是商业专线还是自建，标准 Trojan 已经完全够用，没必要再去碰早年那些五花八门的魔改分支。

## 五、软路由、智能电视与游戏主机（Switch / PS5）的内核兼容真相

电脑和手机的硬件性能都很过剩，装 Mihomo 还是 sing-box 顶多差个几十兆内存，普通人根本感觉不出来。但只要你开始折腾**家庭软路由、旁路由、Apple TV 或者给 Switch / PS5 加速**，内核兼容性和硬件资源占用立刻就成了生死线。

### 1. 低配路由器刷 OpenWrt：内存不够直接 OOM 崩溃重启
很多人图便宜花一百来块钱买一台只有 128MB 甚至 64MB 内存的硬路由刷 OpenWrt，兴冲冲装上 Mihomo 插件，又订阅了一份包含几万条域名和 IP 规则的完整 Clash 分流配置。结果一启动，路由器瞬间卡死断网、每隔十分钟自动重启一次。

原因很简单：Mihomo 加载庞大的文本规则集和 `GeoIP.dat` / `GeoSite.dat` 数据库时，常驻内存很容易吃掉 80MB—150MB，直接把小内存路由器撑爆（OOM 强杀进程）。
- **稳妥解法**：如果你的路由器内存小于 256MB，要么改用内存占用更克制的 **sing-box 搭配二进制 `.srs` 精简规则集**，要么在 Mihomo 设置里关闭自动加载全量地理数据库、只保留核心国内外分流规则；如果预算充裕，家庭透明代理建议直接用 512MB 以上内存的 ARM 或 x86 软路由设备，跑 [Mihomo Linux](/clients/mihomo-linux) 或 sing-box 才能彻底放开手脚。

### 2. Apple TV（tvOS）与客厅大屏的客户端选择
越来越多用户会在客厅摆一台 Apple TV 来看海外 4K 流媒体。苹果从 tvOS 17 开始才正式开放系统级代理 API，所以能在 Apple TV 上原生跑的客户端屈指可数：目前最成熟的是 **Stash（tvOS 版）**、**Shadowrocket（tvOS 版）** 以及 **sing-box 官方版**。

它们三家对 SS 2022、Trojan、VLESS-Reality、Hysteria2 和 TUIC 的支持都很扎实。但要注意一点：tvOS 系统对后台网络扩展进程的内存限制比 iPhone 还要严苛，**给 Apple TV 导入订阅时，千万别套用那种几万条去广告规则的巨型配置文件**，精简到「国内直连 + 海外流媒体分流」即可，否则看半小时 4K 电影就会因为后台代理进程爆内存被系统强杀而突然断网。

### 3. 游戏主机（Switch / PS5 / Xbox）联机与 FullCone NAT
如果你通过电脑共享热点或软路由给游戏主机联机，能不能顺畅匹配玩家，看两个硬指标：**UDP 转发是否通畅**以及**内核支不支持 FullCone NAT（圆锥形 NAT，俗称 NAT1/NAT A）**。
- 现代 Mihomo、sing-box 和 Xray-core 在内核层面都已经具备完整的 UDP 转发能力，但在路由器透明代理插件里，必须确认开启了 UDP 转发（如 TProxy 模式），并且所选的节点本身支持稳定 UDP 转发（像 Shadowsocks 2022、Trojan、Hysteria2、TUIC 只要服务端没禁用 UDP 均可）。
- 千万别用只支持 TCP 转发的老旧 WebSocket 节点或者屏蔽 UDP 的廉价直连节点去打主机联机，否则测试网络时 NAT 类型直接掉成 D 或 F，连联机大厅都进不去。

## 六、揭秘一个隐藏潜规则：为什么同一条订阅链接，在不同软件里刷出的节点数量不一样？

这是新手群里每周必问三次的经典悬案：「我花钱买了同一家梯子，复制的是官网同一个『一键订阅链接』，为什么在手机小火箭里刷出 48 个节点，在电脑 Clash 里只刷出 30 个，在 Quantumult X 里只剩下 18 个？是不是商家克扣了节点？」

真不是商家克扣，这背后是现代梯子面板普遍使用的 **User-Agent（UA）自适应下发机制**。

当你把一条订阅链接填进客户端并点击「更新订阅」时，客户端会向服务商的订阅服务器发一次 HTTP 请求，并在请求头里亮明自己的身份牌（User-Agent），比如：
- Clash Verge Rev 会报上 `clash-verge/v2.x` 或 `mihomo/1.19`；
- 小火箭会报上 `Shadowrocket/2xxx`；
- 圈 X 会报上 `Quantumult%20X/1.x`；
- 老版 Clash for Windows 会报上 `ClashforWindows/0.20.x`。

服务商的订阅后端收到这个身份牌后，会立刻查表做两件事：
1. **决定返回什么格式的文件**：看到 Clash/Mihomo/Stash，就吐出一份带分流规则的 YAML 文件；看到 V2RayN/v2rayNG，就吐出一串 Base64 编码的节点列表；看到 Quantumult X，就吐出圈 X 专属的文本格式。
2. **主动过滤掉你客户端不支持的协议节点**：比如服务商后台配了 15 个 Hysteria2 节点、15 个 SS 2022 节点和 18 个 Trojan 节点。如果来拉订阅的是小火箭或 Clash Verge Rev，后端一看「这俩全支持」，48 个节点原封不动全给你；如果来拉订阅的是 Quantumult X，后端为了防止你导入报错，就会自动把 15 个 Hysteria2 节点藏起来不发给你；如果来拉订阅的是停更的老版 Clash，后端可能会把 SS 2022 和 Hysteria2 统统过滤掉，只剩 18 个老 Trojan 节点给你用。

### 顺带提醒一条保命安全忠告：别乱用网上的「在线订阅转换」网站！
很多新手因为客户端不支持某种格式，顺手在搜索引擎里搜一个陌生的「免费在线订阅转换（Subconverter）」网站，把自己的付费订阅链接贴进去转格式。

**这是极其危险的操作！** 你的订阅链接里直接包含你的专属鉴权 Token，相当于你的家门钥匙。你把链接贴进陌生人的转换网站，对方的服务器日志里会明文记下你的完整订阅地址——轻则有人拿你的链接免费白嫖刷光你几百 G 流量，重则被拿去共享触发服务商风控封号。

现代主流客户端（Clash Verge Rev、FlClash、Shadowrocket、Stash、V2RayN）本身就已经直接原生支持绝大多数正规服务商的官方订阅链接。除非万不得已，绝对不要把付费订阅交给来路不明的第三方转换站；真有极特殊转换需求，也只用自己本地搭的转换程序，或者直接换一个原生兼容该订阅格式的现代客户端。

## 七、导入报错、节点变灰、连上没网？6 大高频兼容性故障速查

当你碰到订阅或节点异常，别盲目重装系统，把报错提示对照下面这六种最高发的兼容性故障，基本上一眼就能揪出元凶：

### 故障 1：提示 `unsupported proxy type: vless / hysteria2 / tuic`
- **人话翻译**：你的客户端内核太老，根本不认识这个新协议。
- **直接解法**：停用老版 Clash for Windows / 旧版 ClashX / 老旧 v2rayNG，升级或更换为最新正式版的 [Clash Verge Rev](/clients/clash-verge-rev)、[FlClash](/clients/flclash) 或 [Shadowrocket](/clients/shadowrocket)。

### 故障 2：提示 `cipher not supported` 或 `unknown cipher 2022-blake3-aes-128-gcm`
- **人话翻译**：服务商把老旧的 Shadowsocks 升级成了新一代的 [Shadowsocks 2022（SIP022）](/protocols/shadowsocks-2022)，但你的老内核只认识旧加密方式（如 `aes-256-gcm`）。
- **直接解法**：同样是升级到 Mihomo / sing-box / Xray 最新内核；如果你在用 OpenWrt 软路由，去软件包里把旧版 `shadowsocks-libev` 换成支持 SIP022 的 `shadowsocks-rust`、Mihomo 或 sing-box 核心。

### 故障 3：导入订阅直接报 `YAML parse error` 或 `Unexpected token`
- **常见原因**：一是不小心把「V2Ray 通用 Base64 订阅链接」贴进了只吃 Clash YAML 的旧配置导入框；二是订阅地址本身被本地宽带污染打不开，拉回来一页运营商的 404/拦截 HTML 网页，客户端拿 HTML 当 YAML 解析当然报错（完整排查步骤见 [梯子订阅失效怎么办](/faq/subscription-failed)）。
- **直接解法**：先核对服务商面板里的订阅复制按钮，确认选对了对应客户端的订阅入口；如果拉取超时，先切手机 4G/5G 热点或者开临时节点把订阅更新下来。

### 故障 4：VLESS-Reality 节点在 V2RayN 里正常，换个客户端却死活连不上
- **常见原因**：大概率是两个客户端对 `client-fingerprint`（uTLS 指纹）或 `flow`（`xtls-rprx-vision`）字段的默认补全逻辑不同。有的软件导入链接时忘了带上 `fp=chrome`，或者把 `shortId` 留空处理错了。
- **直接解法**：打开报错那个客户端的节点详情页，手动核对 `PublicKey`、`ShortId`、`SNI`、`Fingerprint` 和 `Flow` 五个字段是否与能连上的那台设备一字不差，同时确认设备系统时间准确（参见 [系统时间同步校准指南](/faq/system-time-sync)）。

### 故障 5：Hysteria2 节点白天能连、端口跳跃配置却不生效
- **常见原因**：早期版本的 Mihomo 和部分第三方衍生客户端对 Hysteria2 的 `ports`（端口范围跳跃字段，如 `20000-50000`）存在解析差异，旧版内核会忽略端口范围、死磕单一端口导致极易触发宽带晚高峰 UDP QoS 限速。
- **直接解法**：将内核升级至最新稳定版，并检查订阅下发的节点字段里是否正确包含了端口跳跃参数。若所在宽带晚高峰依然限制 UDP，直接切回 TCP 节点更省心（详见 [TCP 与 UDP/QUIC 选型指南](/protocols/tcp-vs-quic)）。

### 故障 6：Windows / macOS 打开「TUN 模式」后直接断网或内核启动失败
- **常见原因**：不是协议不兼容，而是权限或杀毒软件惹的祸。Windows 下 Mihomo / sing-box 创建虚拟网卡需要管理员权限或安装系统服务（Service Mode），如果被 360、火绒或 Windows Defender 静默隔离了内核可执行文件，图形界面虽然能打开，底层发动机早就熄火了。
- **直接解法**：在安全软件里把客户端安装目录加入白名单，并在 Clash Verge Rev 里按引导安装启用 Service Mode（详见 [分流规则与 TUN 模式原理解析](/guides/routing-and-tun)）。

### 故障 7：macOS 装好新客户端后弹窗提示「已损坏，无法打开，您应该将它移到废纸篓」
- **常见原因**：这不是安装包真的坏了，也不是系统版本不兼容，而是开源社区软件大多没有花钱向苹果购买商业开发者公证签名，触发了 macOS 的 Gatekeeper 安全拦截机制。
- **直接解法**：前提是你确认安装包是从项目官方 GitHub Release 页面下载的正版文件，然后在系统「隐私与安全性」里点击「仍要打开」，或在终端执行苹果标准的隔离属性移除命令 `xattr -cr /Applications/软件名.app` 即可正常启动。千万别因为这个弹窗就去随便搜一个来路不明的「免签魔改版」安装。

### 故障 8：客户端明明连上了代理，但电脑里的终端命令行（Git / pip / npm / Docker）或游戏客户端完全不走代理
- **常见原因**：这同样不是协议不支持，而是「系统代理模式」的天然局限。浏览器和常规桌面软件会乖乖读取操作系统的 HTTP/SOCKS 代理端口，但很多命令行工具、开发框架和桌面客户端压根不理会系统代理设置，依然傻傻地直连本地网卡。
- **直接解法**：最省事的方法是直接打开客户端里的 **TUN 模式（虚拟网卡模式）**，在操作系统底层把所有流量统一接管进代理内核；如果不想全局开 TUN，也可以在命令行里手动配置 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量指向客户端的本地混合端口（例如 Mihomo 默认的 `7897` 端口）。

### 故障 9：怎么确认自己当前客户端里装的到底是不是最新版内核？
很多用户以为更新了图形软件外壳，底层内核就自动最新了，结果排查半天才发现引擎还是去年的版本。三款主流桌面软件的核查路径非常简单：
- **Clash Verge Rev**：点左侧栏「设置 -> Clash 内核」，一眼就能看到当前正在运行的是不是 `Mihomo` 正式版以及具体版本号，旁边直接有检查更新和切换正式版/测试版内核的按钮；
- **V2RayN**：点顶部菜单栏「检查更新」，可以看到软件本体、`Xray-core` 和 `sing-box` 三个独立的更新选项，建议遇到协议报错时把两个内核都顺手点一遍更新；
- **Shadowrocket / Stash**：直接在美区 App Store 的已购项目里检查是否有新版本推送即可，因为它们的内核是随 App 本体一起编译发布的。

## 八、重要安全提醒：下载正版现代内核客户端的 3 条防骗底线

因为原版 Clash 停更以及大量新手急着找新客户端，这几年搜索引擎里冒出了成百上千个高仿钓鱼网站——它们起着诸如「Clash Verge 中文官网」「V2RayN 绿色汉化下载站」「小火箭免费版下载」之类的名字，花钱买竞价排名排在搜索结果第一页。你一旦从这些野鸡站下了安装包，轻则电脑被装满全家桶弹窗广告，重则浏览器里的数字钱包助记词、账号 Cookie 和付费订阅链接被后台静默偷走。

安装和更新任何客户端之前，务必守住三条铁律：
1. **桌面端与安卓开源软件，只认官方 GitHub Releases 页面**：无论是 Clash Verge Rev、FlClash、V2RayN、v2rayNG 还是 sing-box，源代码和编译好的正式安装包全部托管在各自的官方 GitHub 仓库里。拿不准仓库地址时，先看我们站内对应客户端的教程页核对官方开源入口，绝不从百度网盘陌生分享链接或搜索引擎前排广告站直接下载 `.exe` / `.dmg` / `.apk`。
2. **苹果 iOS / iPadOS 软件，只认美区等外区 App Store 正版付费下载**：Shadowrocket、Stash 和 Quantumult X 从来没有所谓的「免费破解版」或「TestFlight 永久白嫖版」。去外区 App Store 买正版时，务必核对开发者名称和图标细节，避开那些名字长得极其相似、图标高度雷同的山寨仿冒软件。
3. **警惕所谓「一键汉化集成内置节点版」客户端**：正规开源客户端本身都已经原生自带完整简体中文界面，根本不需要任何第三方「汉化组」二次打包。任何把客户端和来路不明的免费节点打包成一个安装包的软件，一律当木马直接拉黑。

## 九、各操作系统「零踩坑」客户端选型与多设备实战维护建议

看完所有技术矩阵，最后直接给不同设备的普通用户一套「照着装、不踩雷」的省心清单：

### 1. 按设备对号入座的客户端组合
- **Windows / macOS 电脑端**：
  - 买商业梯子订阅图省心：**[Clash Verge Rev](/clients/clash-verge-rev)**（首选）或 **[FlClash](/clients/flclash)**，详见 [Windows 客户端指南](/clients/windows) 与 [macOS 客户端指南](/clients/macos)。
  - 经常折腾自建单节点、手动测试不同协议：**[V2RayN](/clients/v2rayn)**（双内核通吃）。
- **Android 安卓手机端**：
  - 喜欢和电脑同步 Clash 分流体验：**[FlClash](/clients/flclash)**；
  - 追求极致轻量省电、直接导通用订阅：**[v2rayNG](/clients/v2rayng)** 或 **[sing-box](/clients/sing-box)**，详见 [Android 客户端指南](/clients/android)。
- **iOS / iPadOS 苹果手机与平板**：
  - 第一次买软件、追求全协议无死角覆盖：**[Shadowrocket（小火箭）](/clients/shadowrocket)**；
  - 深度苹果全家桶、追求与 Mac 同步 Mihomo YAML 规则：**[Stash](/clients/stash)**，详见 [iOS 客户端指南](/clients/ios)。
- **Linux 桌面与软路由网关**：
  - 直接用 **[Mihomo Linux](/clients/mihomo-linux)** 或 **[sing-box](/clients/sing-box)**，详见 [Linux 客户端指南](/clients/linux)。

### 2. 客户端选好了，搭配什么样的商业梯子最省心？
很多时候，客户端折腾得再溜，如果梯子本身面板简陋、订阅下发格式残缺、节点晚高峰掉线还没客服搭理，体验照样一团糟。

按照我们 [2026—2027 梯子推荐总榜](/ranking/2026-2027-best) 的实测核验顺序，成熟规范的商业品牌在客户端订阅适配上省心得多——它们普遍同时提供开箱即用的主流订阅格式，导入 Clash Verge Rev、FlClash、Shadowrocket 或 V2RayN 几乎都是三步搞定（具体步骤看 [梯子订阅导入全流程](/guides/subscription-import)）：
- **追求晚高峰最稳、线路响应顺手、且万一遇到客户端导入小状况能第一时间找到靠谱工单客服处理**：直接看第一梯队的 **[光年梯](/brands/guangnianti)**（第 1 名，核验优惠码 `GNT80`，中转/BGP/IEPL 架构，新手入门 18元/120G、轻度全年托管 89元/年每月50G，还有 89元 200G 不限时应急包）和 **[极连云](/brands/jilianyun)**（第 2 名，核验优惠码 `JLY888`，同样具备中转/BGP/IEPL 架构，首推 96元/年每月60G，大流量月付 60元/500G 和 122元/1T 跨度极舒服）。
- **预算偏紧、只想先低门槛月付试水纯中转/BGP 线路**：可以在第 3 名 **[快狸](/brands/kuaili)**（`kl888`，15元/50G 起步，35元/250G 灵狸档性价比突出）、第 4 名 **[速界](/brands/sujie)**（`sujie888`，15元/50G 起步）、第 5 名 **[边缘节点](/brands/bianyuanjiedian)**（`xk808`，25元/100G 单档极简）和第 6 名 **[可信云](/brands/kexinyun)**（`kxy80`，15元/60G 起步，账面大流量慷慨）之间按需挑选。

只要记住一句话：**先装对现代内核客户端（Mihomo / sing-box / 小火箭），再配一条稳定靠谱的专线或中转主力订阅**，99% 的协议兼容报错都会彻底远离你。

### 3. 多设备用户日常维护的 3 条省心铁律
现在绝大多数人手里都不止一台设备——至少有一台主力电脑、一台主力手机，可能还有一台 iPad、备用安卓机或公司办公本。多设备同时挂代理，怎么维护才不至于今天电脑报错、明天手机断流？记住这三条老手总结出来的习惯（同时留意 [多设备使用与在线设备数限制](/faq/multi-device)）：

- **第一条：能用同一套生态就别硬凑五花八门的软件**。比如你主力电脑用基于 Mihomo 的 [Clash Verge Rev](/clients/clash-verge-rev)，安卓手机配同样基于 Mihomo 的 [FlClash](/clients/flclash)，苹果设备配兼容 Clash 规则的 [Stash](/clients/stash) 或全协议通吃的 [Shadowrocket](/clients/shadowrocket)。这样只要梯子服务商更新了节点协议或调整了分流策略，你所有设备点一下「更新订阅」就能齐刷刷同步，不用给每台设备单独写一遍规则。
- **第二条：别追最新测试版（Alpha / Nightly），但也别两三年死守古董版**。代理内核和图形软件更新很频繁，盲目追刚发布两小时的测试版，很容易撞上新引入的 Bug（比如某次更新把 TUN 网卡或系统代理搞崩）；但反过来，如果一套软件装完两年从来不点更新，等哪天服务商全面升级协议或浏览器更新了 TLS 指纹，你就会突然连不上。最稳妥的节奏是：**每隔三到六个月，去项目官方开源仓库看一眼最新正式稳定版（Release），挑个不赶项目的周末顺手升一下。**
- **第三条：升级前顺手备份一份能用的配置文件**。尤其是自己写了自定义分流规则（比如把公司内网域名设为直连、把 AI 平台固定分流到美国或日本节点）的用户，升级大版本客户端之前，花十秒钟把当前配置导出备份一份，哪怕新版本出现水土不服，回退也能一分钟复原。

## 十、常见问题（FAQ）

### 1. 为什么同一个订阅链接在手机小火箭里能看到几十个 Hysteria2 和 VLESS 节点，导入电脑旧版 Clash 却报错或节点全消失？
因为原版 Clash（含 Clash for Windows、旧版 ClashX）早在 2023 年底就已经删库停更，它的内核压根不认识 Shadowsocks 2022、VLESS、Reality、Hysteria2 和 TUIC 这些新协议字段，导入时会直接报语法错误或者静默过滤掉。把电脑客户端换成基于 Mihomo 内核的 Clash Verge Rev 或 FlClash 就能彻底解决。

### 2. 苹果手机上的 Quantumult X 为什么不支持 Hysteria2 和部分新协议？
Quantumult X 走的是闭源商业自研路线，核心强项是 HTTP 重写、去广告脚本和经典 TCP 协议的精细分流，对新兴 QUIC 协议和 XTLS-Reality 全套特性的跟进速度明显慢于开源的 Mihomo、sing-box 以及同平台的 Shadowrocket。想在 iOS 上实现全协议通吃，优先选 Shadowrocket 或 Stash。

### 3. 底层内核在 Mihomo、sing-box 和 Xray-core 之间到底该怎么选？
绝大多数买商业梯子订阅的普通用户优先选 Mihomo 内核（代表客户端 Clash Verge Rev、FlClash），对市面上绝大多数 Clash 格式订阅开箱即用且协议齐全；喜欢全平台统一配置、玩软路由或 Apple TV 的进阶用户可选 sing-box；专注自建 VLESS-Reality 与 Xray 首发特性的用户推荐 Xray-core（如 V2RayN、v2rayNG）。

---

> **资料来源与更新说明**：本页依据 Mihomo、sing-box、Xray-core 官方技术文档及各主流客户端更新日志核实整理。最后核实更新于 `2026-12-21`。延伸阅读：[代理协议图鉴总览](/protocols/) · [梯子订阅怎么导入](/guides/subscription-import) · [原版 Clash 停更迁移指南](/clients/clash)。
