---
title: Clash 完整说明与停更迁移指南：从原版 CFW 安全迁移至 Mihomo / Clash Verge Rev
description: 客观说明原版 Clash 内核与 Clash for Windows（CFW）已于 2023 年 11 月停更删库的事实，剖析第三方旧包的安全与协议风险，提供全平台平滑迁移至 Mihomo 与 Clash Verge Rev 的实操步骤。
sectionCode: CL-06
category: 停更迁移指南
updatedAt: '2026-12-21'
summary: 原版 Clash 内核（Dreamacro/clash）与 Clash for Windows（CFW）已于 2023 年 11 月正式停止维护并删库归档，任何第三方网站提供的所谓“CFW 最新中文版”都存在极高安全风险。原有 Clash 订阅与分流语法已由开源活跃维护的 Mihomo（原 Clash.Meta）全面继承，桌面端首选迁移至 Clash Verge Rev，安卓迁移至 FlClash，iOS/macOS 可选 Stash。
faq:
  - q: 为什么我以前收藏的 Clash for Windows 官网或 GitHub 链接打不开了？
    a: 2023 年 11 月初，Clash for Windows 作者正式宣布停止开发并删除了 GitHub 官方仓库，随后原版 Clash 内核（Dreamacro/clash）以及 ClashX、Clash for Android 等早期代表项目也陆续删库归档。目前搜索结果里冒出来的所谓“Clash 中文官网”均非原作者维护，切勿下载。
  - q: 从旧版 Clash 迁移到 Clash Verge Rev 需要重新买梯子订阅吗？
    a: 不需要。Clash Verge Rev 底层内置的是 Mihomo（原 Clash.Meta）内核，向下完全兼容原版 Clash 的 YAML 订阅与规则语法。只要把服务商后台的原有订阅链接复制到 Clash Verge Rev 里导入即可直接用，甚至还能把以前看不到的新协议节点一并解锁出来。
  - q: 什么是 Mihomo？它和 Clash.Meta 是同一个东西吗？
    a: 是的。Clash.Meta 原本就是基于原版 Clash 扩展出来的开源社区分支，在 2023 年 11 月原版 Clash 删库后正式更名为 Mihomo（项目仓库 MetaCubeX/mihomo），由开源社区持续高频维护，完整支持 VLESS Reality、Hysteria2、TUIC 等现代协议。
---

# Clash 完整说明与停更迁移指南：从原版 CFW 安全迁移至 Mihomo / Clash Verge Rev

直到今天，每天依然有成千上万的新手和老用户在搜索引擎里输入“Clash 下载”“Clash for Windows 汉化版”或者“ClashX 官网”。点进前排那些装潢精美的“中文官网”之后，很多人不仅下回了一堆捆绑广告甚至带后门的安装包，还发现把刚买的订阅链接粘进去之后满屏报错，或者节点列表空空如也。

如果你正准备找 Clash 来用，或者电脑里还留着几年前装的那只蓝色小猫图标，先停下来花五分钟把这篇文章看完。我们先把 **2023 年 11 月 Clash 生态停更删库** 的来龙去脉讲明白，再手把手带你零成本、无损安全迁移到开源活跃维护的 **Mihomo** 内核与 **Clash Verge Rev**。

## 一、还原历史事实：2023 年 11 月到底发生了什么？

很多新手容易把“Clash 协议”“Clash 内核”“Clash for Windows 客户端”混为一谈，所以一听说“Clash 停更了”，就以为自己的 Clash 订阅也废了。其实完全不是这么回事，先把三个概念拆开看：

1. **原版 Clash 内核（`Dreamacro/clash`）**：真正负责在后台干活、解析分流规则、建立代理加密通道的核心引擎。
2. **图形外壳客户端（如 Clash for Windows、ClashX、Clash for Android）**：套在内核外面的可视化窗口，方便普通人点点鼠标导入订阅、测速和切换节点。
3. **Clash YAML 订阅格式与分流语法**：服务商用来下发节点列表和分流规则的一套文本规范，至今依然是整个行业最通用的标准之一。

**真实时间线回顾**：
- **2023 年 11 月 2 日**：桌面端最知名的 **Clash for Windows（简称 CFW，`Fndroid/clash_for_windows_pkg`）** 作者突然发布停更公告，并直接删除了整个 GitHub 仓库。
- **随后几天内**：原版 Clash 内核（`Dreamacro/clash`）、macOS 端的 **ClashX / ClashX Pro**、安卓端的 **Clash for Android（CFA）** 等多个早期核心项目相继删库或彻底归档，停止一切新功能开发与安全补丁推送。

也就是说：**停更并删库的是“原版 Clash 内核”和“CFW 等老一代客户端外壳”，而不是 Clash 这套订阅格式和分流生态。** 原有的规则语法已经被开源社区主导的 **Mihomo（原 Clash.Meta，`MetaCubeX/mihomo`）** 完整接棒并大幅进化，如今桌面端最稳的图形外壳也换成了基于 Mihomo 的 **[Clash Verge Rev](/clients/clash-verge-rev)**。

---

## 二、为什么绝对不能再去网盘或第三方站下载旧版 CFW？

有些老用户会说：“我电脑里旧版 CFW 还能打开，凑合用着不行吗？”或者有新手问：“我去别人网盘里找个 2023 年留存的历史安装包装上不行吗？”

站在实操和安全的角度，真心劝你趁早换掉，原因非常现实：

### 1. 第三方下载站已经成为投毒重灾区
官方 GitHub 仓库删掉以后，普通人已经失去了唯一的官方校验源。现在你在搜索引擎里搜出来的所谓“Clash for Windows 2026 中文官网”“CFW 绿色免安装汉化版”，几乎全是第三方搭建的引流站甚至恶意站点。你在上面下载的 `.exe` 或 `.dmg` 有没有被塞进剪贴板劫持（偷换虚拟币地址）、键盘记录、静默挖矿或篡改本地路由的后门，根本无从核验。

### 2. 现代新协议全面解析失败
2024 到 2026 年，代理协议的迭代非常快。为了应对复杂的网络干扰和晚高峰丢包，绝大多数靠谱的服务商都已经大规模上线了 **VLESS Reality**、**Hysteria2**、**TUIC v5** 和 **Shadowsocks-2022** 节点。停更在 2023 年底的原版 Clash 内核压根不认识这些新协议——你把新订阅导进旧版 CFW，轻则这些高速新节点全部被静默丢弃、列表里只剩几个慢吞吞的老节点；重则直接弹出 YAML 语法错误，连配置都加载不进去。

### 3. 旧框架漏洞与新系统权限冲突
原版 CFW 基于多年前的 Electron 框架，内存占用高不说，历史上暴露的渲染层和本地 API 漏洞再也不会有官方补丁来修。同时，Windows 11 新版本和 macOS 新系统不断收紧对虚拟网卡驱动（WinTun / Network Extension）和系统服务的权限要求，老旧的 Service Mode 越来越容易出现开机失效、休眠断网、卸载不干净拖死网卡的问题。

### 4. 辨别山寨 Clash 网站的 4 个防骗铁律
既然原版已经删库，平时帮朋友装软件或自己搜资料时，记住这四条就能一眼识破假站点：
- **凡是打着“Clash 中文官网”“Clash for Windows 2026 最新版”旗号的独立域名网站，一律关掉**：开源项目的唯一发布源只有 GitHub 官方仓库的 Releases 页面，不会专门花钱买百度/必应竞价广告做中文下载站。
- **凡是要求先扫码关注公众号、输验证码领提取码，或者下载下来是个几十 KB 的“高速下载器.exe”的，绝对别点**：正规开源客户端打包完就是直接可用的安装程序或压缩包，没有任何多余套路。
- **凡是宣称“内置永久免费高速节点”的所谓 Clash 整合版，直接拉黑**：这类魔改包十有八九把你的流量劫持到了不明中转服务器，或者在后台悄悄植入了推广木马。
- **认准开源仓库的组织名和近期提交记录**：比如迁移目标 Clash Verge Rev 的唯一仓库是 `clash-verge-rev/clash-verge-rev`，Mihomo 内核的唯一仓库是 `MetaCubeX/mihomo`，FlClash 的唯一仓库是 `chen08209/FlClash`。打开页面看一眼最近的 Commit 时间和 Release 发布频率，真假立判。

---

## 三、全平台安全迁移对照表：你手上的设备该换哪款？

不管你以前在什么设备上用旧版 Clash，下面这张表都能直接给出最稳、开源活跃（或苹果生态持续维护）的接班方案，而且 **全部兼容你原有的订阅链接**：

| 原已停更旧软件 | 对应平台 | 推荐安全迁移目标 | 底层核心内核 | 订阅兼容性 | 当前维护状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ~~Clash for Windows (CFW)~~ | Windows / macOS / Linux | **[Clash Verge Rev](/clients/clash-verge-rev)** | Mihomo | 100% 兼容原 YAML 并支持新协议 | 开源高频活跃 |
| ~~Clash Verge（原版）~~ | Windows / macOS / Linux | **[Clash Verge Rev](/clients/clash-verge-rev)** | Mihomo | 100% 平滑继承 | 开源高频活跃 |
| ~~ClashX / ClashX Pro~~ | macOS（M 系列 & Intel） | **[Clash Verge Rev](/clients/clash-verge-rev)** 或 **[Stash](/clients/stash)** | Mihomo / Clash 兼容 | 100% 兼容 | 开源 / 商业持续维护 |
| ~~Clash for Android (CFA)~~ | Android 安卓手机 | **[FlClash](/clients/flclash)** 或 **[v2rayNG](/clients/v2rayng)** | Mihomo / Xray-core | FlClash 原生兼容 Clash YAML | 开源高频活跃 |
| 早期老旧 iOS 客户端 | iPhone / iPad | **[Shadowrocket](/clients/shadowrocket)** / **[Stash](/clients/stash)** / **[Quantumult X](/clients/quantumult-x)** | 各自原生内核 | Stash 原生兼容 Clash YAML | 商业持续维护 |
| ~~原版 Clash CLI~~ | Linux 服务器 / 软路由 | **[Mihomo](/clients/mihomo-linux)** 或 **[sing-box](/clients/sing-box)** | Mihomo / sing-box | Mihomo 原生兼容 YAML | 开源高频活跃 |

想进一步核对不同客户端对 VLESS Reality、Hysteria2、TUIC 等协议的支持明细，可以顺手查阅[客户端与协议兼容性矩阵](/protocols/compatibility-matrix)。

---

## 四、手把手 5 步安全迁移：从旧版 CFW 切换到 Clash Verge Rev

如果你电脑里现在正跑着旧版 Clash for Windows，千万不要直接装上 Clash Verge Rev 就两边一起开——两个客户端会同时抢本地代理端口和虚拟网卡服务，搞得全机断网。跟着下面 5 步走，五分钟就能干干净净切过去：

### 第 1 步：备份原有订阅链接和自定义规则
打开你现在的旧版 CFW：
- 进入 **Profiles（配置）** 页面，右键正在使用的订阅卡片，查看或复制它的 **订阅 URL**（如果服务商官网后台随时能重新复制，这一步可以省掉，直接去后台拿最新链接更好）。
- 如果你以前在 **Settings → Profiles → Parsers** 里自己写过自定义分流规则或覆写片段，先全选复制到一个新建的 `.txt` 记事本里留底。

### 第 2 步：在旧版里先关代理、卸载 Service Mode（最容易漏的一步！）
这是决定迁移顺不顺的关键动作：
1. 切回旧版 CFW 的 **General（常规）** 页面。
2. 先把 **System Proxy（系统代理）** 和 **TUN Mode（TUN 模式）** 两个开关全部关掉。
3. 看一眼 **Service Mode（服务模式）** 旁边的小地球是不是绿色的。如果是绿色的，点右边的 **Manage → Uninstall**，把旧版安装在 Windows/macOS 后台的系统服务彻底卸掉。
4. 在右下角系统托盘（或 Mac 顶部菜单栏）右键小猫图标，选择 **Quit / 退出**，确保进程彻底结束。

### 第 3 步：卸载旧程序并清理残留
- **Windows 用户**：进“设置 → 应用 → 已安装的应用”卸载 Clash for Windows；如果是绿色免安装解压版，直接删掉旧文件夹即可。顺手按 `Win + R` 输入 `services.msc` 回车，翻一下列表确认没有叫 `Clash Core Service` 的残留服务；再进“设置 → 网络和 Internet → 代理”，确认“使用代理服务器”处于关闭状态。
- **macOS 用户**：把旧软件从 `应用程序` 拖进废纸篓，并检查“系统设置 → 网络 → 当前网络 → 详细信息 → 代理”里是否已全部清空。

### 第 4 步：从官方仓库安装 Clash Verge Rev
前往 GitHub 官方唯一仓库 **`clash-verge-rev/clash-verge-rev`** 的 Releases 页面下载最新稳定版：
- Windows 64 位电脑选 `Clash.Verge_x.x.x_x64-setup.exe`。
- Mac M1–M4 芯片选 `aarch64.dmg`，Intel 芯片选 `x64.dmg`（Mac 首次打开若遇 Gatekeeper 拦截，终端执行 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"` 放行）。
- Linux 桌面端按发行版选 `.deb`、`.rpm` 或 `.AppImage`。

### 第 5 步：导入订阅并验证新协议上线
打开新装好的 Clash Verge Rev，左侧进 **Settings → Verge Setting → Language** 切回中文。然后进 **“订阅（Profiles）”**，把订阅链接粘进去点“导入”，选中刚生成的卡片。切到 **“代理（Proxies）”** 页面，确认顶部模式为 **“规则（Rule）”**，点一下测速图标。你会发现原来在旧 CFW 里根本看不见的 Hysteria2 或 VLESS Reality 节点现在全亮出来了。最后进 **“设置”** 打开 **“系统代理”**（需要接管终端和游戏就先装 Service Mode 再开 **“TUN 模式”**），迁移大功告成。

### 顺带一提：macOS 与 Android 老用户的清理切换要点
如果你手上除了 Windows 电脑，还有以前装过旧版 **ClashX / ClashX Pro** 的 Mac 或装过 **Clash for Android** 的安卓手机，迁移思路完全一样，只是清理动作略有不同：
- **macOS 从 ClashX 迁移**：先点击顶部菜单栏的小猫图标，取消勾选“设置为系统代理”和“增强模式”；如果你用的是 ClashX Pro 且装过增强模式辅助工具，彻底退出后把应用拖入废纸篓，再进“系统设置 → 通用 → 登录项与扩展”清理掉残留的开机自启项。随后安装 [Clash Verge Rev](/clients/clash-verge-rev) 或 [Stash](/clients/stash)，直接导入原订阅即可，详见[macOS 客户端指南](/clients/macos)。
- **Android 从 Clash for Android 迁移**：直接打开旧版 CFA 点击停止运行，长按图标卸载（不必担心删掉订阅，直接去服务商官网后台重新复制最新链接最稳妥）。随后从 GitHub 官方 Releases 安装 [FlClash](/clients/flclash)（保留熟悉策略组）或 [v2rayNG](/clients/v2rayng)（极致轻量化省电），装完记得按[Android 安卓客户端指南](/clients/android)做好电池无限制保活。

---

## 五、进阶老用户必看：旧版 Clash YAML 与 Parsers 怎么改写成 Mihomo 语法？

对于 95% 直接导入服务商远程订阅的用户来说，上面的 5 步就已经结束了，根本不用碰代码。但如果你是以前喜欢自己手写本地 YAML 配置文件，或者在旧版 CFW 里写了一长串 `Parsers` 覆写规则的老玩家，迁移到 Mihomo 内核时有几处典型语法变化需要顺手改一下：

### 1. 常见内核字段升级对照

```yaml
# 1. 端口写法：新版 Mihomo 统一用 mixed-port 同时承载 HTTP 与 SOCKS5，默认常用 7897
mixed-port: 7897

# 2. 延迟测试与规则库：建议开启 unified-delay（更贴近真实握手延迟）和 geodata 自动更新
unified-delay: true
geodata-mode: true
geo-auto-update: true
geo-update-interval: 24

# 3. 新版 TUN 虚拟网卡块：指定 system 协议栈和 53 端口 DNS 劫持，防泄漏更稳
tun:
  enable: true
  stack: system
  auto-route: true
  auto-detect-interface: true
  dns-hijack:
    - any:53
```

### 2. 把 CFW 的 `Parsers` 翻译成 Clash Verge Rev 的“全局扩展覆写配置（Merge）”

旧版 CFW 用 `Parsers` 里的 `prepend-rules` 来给远程订阅追加自己的直连或代理规则。在 Clash Verge Rev 里不需要折腾正则匹配 URL，直接点左侧 **“订阅”**，在底部找到 **“全局扩展覆写配置（Merge）”**，右键编辑文件，把你常用的规则填进去就行：

```yaml
# Clash Verge Rev 全局扩展覆写配置（Merge）示例
prepend-rules:
  # 公司内网或局域网设备强制直连
  - DOMAIN-SUFFIX,company.internal,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 指定高频海外站点走你的主代理组（请把 PROXY 替换成你订阅里实际的策略组名）
  - DOMAIN-SUFFIX,github.com,PROXY
  - DOMAIN-SUFFIX,openai.com,PROXY
```

### 3. 规则集（`rule-providers`）与二进制 `.mrs` 格式升级
以前在原版 Clash 时代，很多进阶用户会自己挂十几个外部 YAML 规则集，每次启动软件光解析几万条文本规则就要吃掉一两百兆内存。升级到 Mihomo 内核后，原生支持性能极高的 **`.mrs` 二进制规则集格式**（配置里写 `format: mrs`），加载速度变成毫秒级，内存占用直接腰斩。如果你只是用服务商下发的现成订阅，不需要手动折腾这些，服务商通常已经替你做好了适配；如果是自己维护精简规则库的老手，可以把原本庞大的 `yaml` 规则集逐步替换为社区维护的 `mrs` 规则集，老电脑和软路由跑起来会轻快得多。

这样不管你的远程订阅每天怎么自动刷新，你加进去的规则永远稳稳挂在最前面，不会被冲掉。想看更细的 JS 扩展脚本和 DNS 调优写法，可以直接去看[Clash Verge Rev 完整教程](/clients/clash-verge-rev)。

---

## 六、迁移之后顺手体检一下你的订阅线路

很多老用户把客户端从旧 CFW 换到 Clash Verge Rev 之后才发现：原来之前老断流、晚高峰刷不开网页，一半怪旧内核，另一半其实是自己用了好几年的老服务商一直没升级线路，连基本的现代协议都没跟上，发个工单半天没人回。

换了新客户端，正好也是审视手里主力梯子的好时机。挑一条长期用着省心的订阅，别光图便宜看纸面流量，真正管用的是 **晚高峰稳不稳、线路底子有没有 IEPL 专线托底、日常打开速度干不干脆，以及出故障时客服处理速度够不够快**。对照站内核验入库的 6 家品牌，你可以按自己的实际用量和预算来配：

- **综合主力首选：第 1 名[光年梯](/brands/guangnianti)（优惠码 `GNT80`）**
  - 中转 / BGP / IEPL 专线架构，节点全面兼容 Mihomo 新协议，晚高峰稳定性扎实，客服工单响应快。轻度日常用户闭眼入 **89元/年（每月 50G）** 的限时年付小包；想备一条永不清零的应急线，**89元 200G 不限时流量包** 放在 Clash Verge Rev 里当第二订阅非常省心；月付主力则是 **18元/120G** 起步。
- **专线性价比与大流量首选：第 2 名[极连云](/brands/jilianyun)（优惠码 `JLY888`）**
  - 同样是中转 / BGP / IEPL 专线阵营，线路底子厚、速度和晚高峰稳度都在一线，售后处理干脆。小流量年付首推 **96元/年（每月 60G）**；如果家里多台设备共用或常看高清流媒体、拉代码镜像，月付从 18元/100G、32元/200G、60元/500G 一直拉到最高 **122元/1T**，专线大流量的单 GB 成本非常有竞争力。
- **纯中转 / BGP 阵营按需选择**：
  - **第 3 名[快狸](/brands/kuaili)（优惠码 `kl888`）**：纯中转 / BGP 纯月付，15元/50G 起步试错门槛低，35元/250G 灵狸档是中流量甜点位。
  - **第 4 名[速界](/brands/sujie)（优惠码 `sujie888`）**：15元/50G 起步，25元/130G、50元/260G、99元/550G 的微增档位适合不想为溢出的几十 G 强行升大档的人。
  - **第 5 名[边缘节点](/brands/bianyuanjiedian)（优惠码 `xk808`）**：极简 25元/100G 单档月付，规则清爽不费脑，适合做独立备用线。
  - **第 6 名[可信云](/brands/kexinyun)（优惠码 `kxy80`）**：15元/60G 起步至 200元/1.2T 纯中转线性大流量池，适合预算锁死、主打纯流量的用户。

想横向核对所有档位的官方原价和折合单 GB 成本，可直接打开[全品牌套餐价格档案](/brands/packages)。

---

## 七、迁移过程中的高频报错逐条解惑

1. **装完 Clash Verge Rev 启动报错“端口被占用”或 TUN 模式打不开**
   - 90% 是第 2 步漏了卸载旧版 CFW 的 Service Mode 服务，导致旧版后台服务依然占着虚拟网卡或端口。Windows 用户打开 `services.msc` 停用并清理残留的旧 Clash 服务，重启电脑后再在 Clash Verge Rev 里安装新的 Service Mode 即可。
2. **导入自己以前存的本地 YAML 报错 `unsupported proxy type` 或字段校验失败**
   - 说明老文件里包含原版 Clash 时代已被废弃的旧字段（比如过时的 `fallback-filter` 参数或残缺的 TLS 配置）。最省事的办法不是一行行修旧文件，而是直接登录服务商官网后台，重新复制最新的 Clash/Mihomo 订阅链接导入，详见[订阅导入全流程](/guides/subscription-import)。
3. **订阅导入提示超时或 403 拒绝访问**
   - 部分服务商的旧订阅域名可能已被屏蔽，或者后台限制了特定 User-Agent。去官网查看最新可用订阅地址，或在 Clash Verge Rev 的订阅编辑里调整 User-Agent / 勾选通过代理更新，完整排查见[订阅失效排查](/faq/subscription-failed)。
4. **迁移之后发现节点列表里突然多出一堆 Hysteria2、VLESS 节点，正常吗？**
   - 完全正常，而且是好事。以前你在旧版 CFW 里看不到它们，是因为停更的老内核不认识这些协议，把它们直接过滤掉了；换上基于 Mihomo 的 Clash Verge Rev 后，这些抗干扰能力更强的新节点就全部解锁出来了。
5. **迁移完发现浏览器依然打不开，但客户端里测速全是绿的**
   - 重点查一下端口变化：以前旧版 Clash for Windows 默认监听的混合端口是 **`7890`**，而新版 Clash Verge Rev 默认混合端口改成了 **`7897`**。如果你以前在 Chrome / Edge 里装过 SwitchyOmega（或 ZeroOmega）代理插件，或者在终端 `.bashrc` / `.zshrc`、Git、下载工具里手动写死过 `127.0.0.1:7890`，迁移后就会连不上。要么把插件和终端里的端口统一改成 `7897`，要么干脆在 Clash Verge Rev 的“设置 → Clash 设置”里把混合端口改回你习惯的 `7890`。
6. **家里软路由或 Linux 服务器上还跑着旧版 Clash 内核怎么迁？**
   - 原理和桌面端一模一样：如果你在 OpenWrt 软路由上用 OpenClash，直接在插件设置里切换为活跃维护的 **Meta（Mihomo）内核** 即可；如果是在 Linux 服务器上用命令行裸跑原版 Clash 二进制文件，直接从 `MetaCubeX/mihomo` 官方仓库下载对应 CPU 架构的 `mihomo` 可执行文件替换原文件，并按[Mihomo Linux 命令行教程](/clients/mihomo-linux)更新 systemd 启动脚本即可无缝接管。

---

## 八、常见问题（FAQ）

### 为什么我以前收藏的 Clash for Windows 官网或 GitHub 链接打不开了？
因为 2023 年 11 月初 Clash for Windows 作者宣布停更并删除了官方 GitHub 仓库，随后原版 Clash 内核及相关早期客户端也陆续删库归档。现在网上能搜到的所谓“CFW 中文官网”都不是原作者维护，切勿下载。

### 从旧版 Clash 迁移到 Clash Verge Rev 需要重新买梯子订阅吗？
不需要。Clash Verge Rev 内置的 Mihomo 内核向下完全兼容原有 Clash YAML 订阅与规则语法，直接把你原来的订阅链接导入新客户端即可无缝继续用。

### 什么是 Mihomo？它和 Clash.Meta 是同一个东西吗？
是同一个项目。Clash.Meta 在 2023 年 11 月原版 Clash 删库后更名为 Mihomo（仓库 `MetaCubeX/mihomo`），目前由开源社区持续高频维护，是 Clash 规则生态事实上的标准活跃内核。

---

## 九、延伸阅读与资料来源

- **站内关联专题**：[Clash Verge Rev 完整教程](/clients/clash-verge-rev) · [Windows 客户端指南](/clients/windows) · [macOS 客户端指南](/clients/macos) · [FlClash 跨平台使用教程](/clients/flclash) · [Mihomo Linux 命令行教程](/clients/mihomo-linux)
- **参考资料来源**：
  - Mihomo 官方开源仓库与文档（GitHub: `MetaCubeX/mihomo` / `wiki.metacubex.one`）
  - Clash Verge Rev 官方开源仓库（GitHub: `clash-verge-rev/clash-verge-rev`）
  - 开源社区 2023 年 11 月原版 Clash 及 CFW 停更归档历史记录
