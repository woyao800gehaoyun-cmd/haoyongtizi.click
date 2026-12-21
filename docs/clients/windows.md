---
title: Windows 梯子客户端完整指南：Clash Verge Rev、V2RayN 与 sing-box 选型与实战
description: 深度拆解 Windows 10/11 平台代理客户端选型、安装与排错，对比 Clash Verge Rev、V2RayN 与 sing-box 的内核特性，明确原版 Clash for Windows 停更风险，详解系统代理、TUN 虚拟网卡、WSL2 与终端开发工具代理配置。
sectionCode: CL-01
category: 桌面端平台指南
updatedAt: '2026-12-21'
summary: Windows 10/11 平台已不再推荐使用于 2023 年 11 月停更删库的原版 Clash for Windows；日常主力首选基于 Mihomo 的 Clash Verge Rev，偏好自由切换 Xray-core/sing-box 内核与批量测速选 V2RayN，极客与轻量化场景选 sing-box；本文涵盖权限、TUN 网卡、终端/WSL2 代理与逐层排错。
faq:
  - q: Windows 11 上 Clash Verge Rev 和 V2RayN 应该怎么二选一？
    a: 如果你的服务商提供标准 Clash 订阅，希望界面清爽、规则组开箱即用，且需要一键服务模式开启 TUN 虚拟网卡，首选 Clash Verge Rev；如果你习惯收集多个单节点链接、需要频繁切换 Xray-core 与 sing-box 内核或做大批量真连接测速筛选，V2RayN 更顺手。
  - q: Windows 开启系统代理和开启 TUN 模式有什么区别？
    a: 系统代理只接管主动读取 Windows 代理设置的软件（主要是 Chrome、Edge 等浏览器），对命令行终端、游戏客户端和微软商店 UWP 应用基本无效；TUN 模式通过安装 WinTun 虚拟网卡直接接管系统三层流量，覆盖范围最全，但需要管理员权限或安装服务模式。
  - q: 退出 Windows 客户端后浏览器全部打不开网页怎么办？
    a: 这是客户端异常崩溃或直接强杀进程导致 Windows 系统代理开关残留。打开“设置 → 网络和 Internet → 代理”，把“使用代理服务器”手动关掉就能立刻恢复直连；平时退出软件前，养成先关系统代理或走托盘右键正常退出的习惯。
---

# Windows 梯子客户端完整指南：Clash Verge Rev、V2RayN 与 sing-box 选型与实战

在所有操作系统里，Windows 的代理工具生态最热闹，但踩坑率也最高。一方面，Windows 权限开放、各种开源软件随便装，能把桌面浏览器、命令行终端、WSL2、游戏联机全部安排得明明白白；另一方面，Windows 也是“过期教程”和“山寨安装包”的重灾区。直到 2026 年，依然有不少人在搜索引擎里找早就不存在的旧版软件，或者装完客户端之后发现浏览器能上 Google，终端里 `git clone` 却死活超时，微软商店永远在转圈，甚至一退出软件整个电脑直接断网。

这篇文章不讲虚的，直接站在每天拿 Windows 10/11 干活、写代码、刷视频的老用户视角，从停更软件清理、环境避坑、主力客户端选型、订阅对接，到系统代理与 TUN 虚拟网卡、PowerShell/Git/WSL2 开发环境配置，再到一套按症状逐层定位的排错手册，一次性把 Windows 端的问题彻底讲透。

## 一、先排雷：为什么必须放弃原版 Clash for Windows

如果你电脑里现在还躺着那只蓝色小猫图标的 **Clash for Windows（简称 CFW）**，或者正准备去百度、必应搜一个“Clash for Windows 汉化最新版”来装，请立刻停手。

**原版 Clash 内核与 Clash for Windows 已于 2023 年 11 月正式停止维护并删库。** 这件事对 Windows 用户的影响比很多人想象的要大得多：

1. **下载渠道已经彻底失控**：因为 GitHub 官方仓库没了，现在你在中文搜索引擎前两页点进去的所谓“Clash 官网”“CFW 2026 破解增强版”，十个里有八个是套壳引流站，剩下两个可能直接在安装包里加了料（比如剪贴板劫持木马、静默后台挖矿，或者篡改本地代理路由）。没有官方 Release 和 SHA256 哈希值做校验，装一个来路不明的 `.exe` 等于把电脑大门敞开。
2. **新协议全面失灵**：2026—2027 年，主流服务商的新节点早就大规模普及了 **VLESS Reality**、**Hysteria2**、**TUIC v5** 和 **Shadowsocks-2022**。停更在 2023 年的原版 Clash 内核压根不认识这些协议，你把最新的订阅链接丢进去，轻则一半节点直接被静默丢弃，重则配置文件解析失败、整页报错。
3. **旧版卸载不干净会拖累新客户端**：很多老用户直接把 CFW 文件夹删了事，却忘了它之前装过 **Service Mode（Windows 系统服务）** 和 **WinTun 虚拟网卡**，甚至注册表里的系统代理还指着 `127.0.0.1:7890`。等你兴冲冲装上新的 Clash Verge Rev，端口打架、网卡路由冲突全冒出来了。

**正确的旧版清理动作**：如果你电脑里装过旧版 CFW，先打开它，依次关闭 **System Proxy** 和 **TUN Mode**，点进 **Service Mode → Manage → Uninstall** 卸载掉旧服务，确认退出托盘进程后再从控制面板卸载软件，最后重启一次电脑。想看更细的字段兼容与迁移细节，可以顺手对照[Clash 停更迁移指南](/clients/clash)。

---

## 二、安装前环境自检：花两分钟省掉两小时排错

Windows 系统版本杂、硬件架构多，外加杀毒软件爱管闲事，装客户端之前先把下面四项核对清楚：

### 1. 确认系统版本与 CPU 架构

建议使用 **Windows 10（1903 及以上）** 或 **Windows 11**。右键“此电脑 → 属性”（或打开“设置 → 系统 → 系统信息”），看“系统类型”这一栏：

- **基于 x64 的处理器**：绝大多数 Intel 和 AMD 台式机、笔记本都是这个，下载安装包时认准文件名里的 `x64` 或 `amd64`。
- **基于 ARM 的处理器**：如果你用的是搭载高通骁龙芯片的 Windows 笔记本（比如 Surface Pro ARM 版、骁龙 X Elite 轻薄本），务必下载 `arm64` 原生包，别拿 `x64` 硬跑转译，否则不仅耗电，WinTun 虚拟网卡驱动还会直接安装失败。

### 2. 补齐 WebView2 运行时（专治启动白屏）

目前最火的 [Clash Verge Rev](/clients/clash-verge-rev) 采用的是 Tauri 框架，它不像老牌 Electron 软件那样自带一整套几百兆的 Chromium 内核，而是直接调用 Windows 系统自带的 **Microsoft Edge WebView2 Runtime**。Windows 11 默认都装好了，但部分老旧 Windows 10、LTSC 精简版或者被优化工具强行卸载过 Edge 的系统，打开 Clash Verge Rev 时会出现纯白窗口或打不开。去微软官网下载一个十几兆的 **Evergreen Standalone Installer（WebView2 独立安装程序）** 装上就能解决。

### 3. 正确应对 Windows Defender 与国产安全软件误报

这是 Windows 端最让人血压升高的日常：你刚从 GitHub 官方 Releases 把 `v2rayN` 或 `Clash Verge Rev` 解压出来，还没点运行，Windows 安全中心或者某款国产杀毒管家弹窗“发现木马/风险工具”，一秒钟就把核心文件 `mihomo.exe`、`xray.exe` 或 `sing-box.exe` 给静默隔离了。然后你点开软件外壳，界面好好的，一启动代理就报“内核未找到”或“启动失败”。

原因很简单：代理内核程序本身是 Go 语言编译的打包二进制，且涉及本地端口监听、加密转发和虚拟网卡调用，特征很容易撞上杀毒引擎的启发式误报。**安全处理原则只有一条**：先确认安装包来自官方 GitHub Releases，并在 PowerShell 里用 `Get-FileHash` 核对过 SHA256（可选但推荐）；确认无误后，专门建一个固定目录（比如 `D:\Tools\Proxy\`），打开 **Windows 安全中心 → 病毒和威胁防护 → 管理设置 → 排除项 → 添加文件夹**，把这个目录加进白名单，然后再解压或安装客户端。

### 4. 检查本地端口是否被占

代理客户端默认会监听本地端口，比如 Clash Verge Rev 默认混合端口是 `7897`，V2RayN 默认混合端口是 `10808`。如果你电脑里同时开着其他开发服务、抓包工具（Charles、Fiddler、Proxyman）或者旧代理，可以用 PowerShell 查一下端口占用情况：

```powershell
# 检查 7897 和 10808 端口是否已被其他程序占用
netstat -ano | Select-String "7897|10808"
```

如果输出里显示 `LISTENING` 以及末尾的 PID 进程号，可以在任务管理器里按 PID 查出是谁占着茅坑，关掉它或在客户端设置里换一个冷门端口（例如 `17897`）。

---

## 三、Windows 主流客户端深度对比与选型

2026—2027 年，Windows 上真正值得放进主力工具箱的开源客户端就三款：**Clash Verge Rev**、**V2RayN** 和 **sing-box**。别再去碰那些界面花里胡哨但几年不更新的小众套壳软件了。

| 客户端名称 | 底层核心内核 | 协议支持范围 | 界面与操作体验 | TUN 虚拟网卡 | 最适合哪类 Windows 用户 | 维护状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[Clash Verge Rev](/clients/clash-verge-rev)** | Mihomo（原 Clash.Meta） | SS / SS-2022 / Trojan / VMess / VLESS Reality / Hysteria2 / TUIC | 现代 Tauri 界面，内存占用低，中文原生友好 | 内置服务模式一键开启，稳定省心 | 绝大多数日常用户、原 CFW 迁移用户、喜欢策略组自动分流的人 | 开源高频活跃维护 |
| **[V2RayN](/clients/v2rayn)** | 多内核（Xray-core / sing-box / Mihomo） | 全协议通吃，对 Xray 原生特性兼容极佳 | 传统 WinForms / Avalonia 列表风格，功能密度极高 | 支持（需管理员权限启动） | 喜欢收集多源单节点、批量测速筛选、自由切换内核的老手 | 开源高频活跃维护 |
| **[sing-box](/clients/sing-box)** | sing-box 原生内核 | 全现代协议，对 QUIC / Hysteria2 / TUIC 调度效率极高 | 官方以 CLI 为主，配合第三方 GUI 或命令行托管 | 原生 WinTun 支持，开销极低 | 开发者、极客、需要精细控制 DNS 与 `.srs` 规则集的进阶用户 | 开源高频活跃维护 |
| ~~Clash for Windows~~ | 原版 Clash（已停更） | 仅支持旧协议，缺 Reality / Hysteria2 | 停留在 2023 年旧 Electron 架构 | 停止维护，新系统易冲突 | **彻底淘汰，不建议继续使用** | **2023 年 11 月停更删库** |

### 一句话选型口诀

- **90% 的 Windows 用户直接选 [Clash Verge Rev](/clients/clash-verge-rev)**：只要你买的是正规服务商的 Clash 订阅，装完粘贴链接、点一下测速、开一下系统代理或服务模式 TUN，五分钟之内全套规则自动跑起来，省心程度拉满。
- **手里有很多杂牌单节点、或者重度折腾 Xray 协议的选 [V2RayN](/clients/v2rayn)**：它可以按住 `Ctrl + A` 全选几百个节点一键跑真连接测试、一键删除超时节点，还能随时把底层核心在 Xray-core 和 sing-box 之间来回切，是老玩家公认的瑞士军刀。
- **对后台内存有洁癖、习惯把代理当系统底层服务跑的选 [sing-box](/clients/sing-box)**：写好 JSON 配置之后扔给 Windows 服务静默运行，连托盘图标都不用占，内存占用常年压在极低水平。

---

## 四、实操部署：订阅对接与两大主力客户端配置全流程

选好软件只是空壳，下面把“装软件 → 对接靠谱订阅 → 跑通分流”这一整套实战步骤拆开讲。

### 1. 选对订阅：不同服务商在 Windows 客户端上的实战体验

Windows 往往是大家用来办公、写代码、看 4K 视频、跑 AI 工具的主力机器，经常一挂就是一整天，对线路的**长连接稳定性、协议完整度和售后响应速度**要求比手机还高。对照站内长期核验的六大品牌排名：

- **首选主力：[光年梯](/brands/guangnianti)（优惠码 `GNT80`）** 与 **[极连云](/brands/jilianyun)（优惠码 `JLY888`）**。这两家在 Windows 端最省心的地方在于**线路稳定、速度快、订阅配置整理得极规范，而且客服工单处理速度非常快**。
  - **光年梯（`GNT80`）**：后台直接提供标准适配 Mihomo / Clash Verge Rev 和 V2RayN 的订阅地址，拉取下来的策略组把日常访问、AI 服务、流媒体分得明明白白。日常办公或做全年主力，主推 **89 元/年（每月 50G）**；如果你平时在电脑上用得不勤、只想备一条随时能顶上的不限时流量，**89 元 200G 不限时**非常划算；流量需求大的重度桌面用户也有 **月付 18 元/120G 起** 的灵活档位。遇到本地宽带偶发抽风或者客户端导入报错，发个工单过去，客服响应和定位问题的效率很高。
  - **极连云（`JLY888`）**：在 Windows 上开 TUN 模式挂长连接（比如 SSH 连海外服务器、VS Code 远程开发、连续开跨国会议或看长视频）表现非常稳健，不容易出现挂着挂着突然断流的尴尬。性价比首推 **96 元/年（每月 60G）**，对绝大多数个人电脑用户绰绰有余；如果是 4K 影音重度玩家、需要频繁拉取超大模型或镜像，它最高给到 **122 元/1T** 的大流量套餐，在电脑端敞开用也不心疼。
- **多订阅备选**：如果你习惯在 Windows 客户端里同时配两三条订阅防失联，第 3 名 **[快狸](/brands/kuaili)（优惠码 `kl888`）**、第 4 名 **[速界](/brands/sujie)（优惠码 `sujie888`）**、第 5 名 **[边缘节点](/brands/bianyuanjiedian)（优惠码 `xk808`）** 和第 6 名 **[可信云](/brands/kexinyun)（优惠码 `kxy80`）** 都可以作为主力之外的补充槽位接入。具体怎么把两家不同线路做成主备防断网方案，可以看[双机场主备防失联策略](/guides/dual-backup-strategy)。

### 2. 方案 A：Clash Verge Rev 分步上手与进阶精调

1. **下载与安装**：前往 GitHub 官方仓库 `clash-verge-rev/clash-verge-rev` 的 Releases 页面，下载最新稳定版的 `Clash.Verge_x.x.x_x64-setup.exe`（安装包）或便携版压缩包。安装路径**尽量别带中文字符和空格**，避免部分脚本或内核调用时出怪毛病。
2. **导入订阅**：打开软件，左侧点 **“订阅（Profiles）”**，在顶部输入框粘贴服务商后台复制的 Clash 订阅链接，点击 **“导入”**。导入成功后，点击刚才生成的卡片把它设为当前激活配置（卡片左侧会出现高亮竖条）。
3. **切换规则模式并真连接测速**：左侧点 **“代理（Proxies）”**，顶部的运行模式确认选在 **“规则（Rule）”**。在主力节点策略组右上角点一下测速图标（Wi-Fi 或闪电标志），等绿色延迟数值刷出来后，手动挑一个延迟低且地区合适的节点（日常开发和浏览首选香港、日本、新加坡、台湾；需要用特定海外 AI 工具再切对应解锁组）。
4. **开启系统代理或 TUN 模式**：点左侧 **“设置（Settings）”**：
   - 纯刷网页：直接打开 **“系统代理”** 开关即可。
   - 需要接管终端、游戏、UWP 应用：先找到 **“服务模式（Service Mode）”**，点击右侧的盾牌图标按 UAC 弹窗提示安装系统服务；等盾牌变绿后，再打开 **“TUN 模式”** 开关。
5. **两项强烈建议顺手打开的实用设置**：
   - **开机自启 + 静默启动**：在“设置 → Clash Verge 设置”里打开开机自启和静默启动，以后开机自动缩在右下角托盘里，不弹大窗口挡视线。
   - **自动更新订阅**：右键你的订阅卡片 → “编辑信息”，把“更新间隔”设为 `1440` 分钟（每天自动同步一次最新节点，防止服务商更换入口 IP 后你手里还是旧列表）。

想进一步玩转全局覆写脚本（Merge / Script）、自定义规则组和 DNS 细调，可以直接看专篇[Clash Verge Rev 完整教程](/clients/clash-verge-rev)。

### 3. 方案 B：V2RayN 分步上手与多内核玩法

1. **下载与解压**：前往 `2dust/v2rayN` 的 GitHub Releases，新手一定要认准文件名里带 **`With-Core`** 的版本（比如 `v2rayN-windows-64-With-Core.zip`），这个包里已经打包好了 Xray-core 和 sing-box 内核，省得你单独去下核心文件。解压到纯英文路径如 `D:\Tools\v2rayN\`。
2. **新增并拉取订阅**：双击 `v2rayN.exe` 启动，顶部菜单点 **“订阅分组 → 订阅分组设置 → 添加”**，填个好记的别名，把服务商提供的通用订阅链接（或支持转换的订阅链接）粘进“可选地址（Url）”，点确定。回到主界面，点 **“订阅分组 → 更新当前订阅（不通过代理）”**。
3. **批量真连接测速**：在节点列表里按 `Ctrl + A` 全选，然后按 **`Ctrl + R`** 执行真连接延迟测试（千万别只按 `Ctrl + P` 做 ICMP Ping，那个不准）。测完后点击表头的“测试结果”列按延迟从小到大排序，选中最靠前的优质节点，按回车键（`Enter`）设为活动服务器。
4. **开启系统代理与路由分流**：看软件最底部的状态栏，把系统代理下拉框切到 **“自动配置系统代理”**，把旁边的路由下拉框切到 **“绕过大陆（V4）”**（确保国内网站和软件直连不绕路）。
5. **需要接管全局程序时开 TUN**：在顶部菜单或底部勾选 **“开启 Tun 模式”**（如果软件不是以管理员权限启动的，它会弹窗申请提权并自动重启一次，允许即可）。

关于 V2RayN 如何给不同协议指定 Xray-core 或 sing-box 内核、如何自定义路由规则，详见[V2RayN 订阅与配置教程](/clients/v2rayn)。

---

## 五、系统代理 vs TUN 虚拟网卡：Windows 流量接管的深水区

Windows 上的网络栈比手机复杂得多，很多“明明连上了却用不了”的怪问题，根源都出在对系统代理和 TUN 模式的理解偏差上。

### 1. 为什么 UWP 应用（微软商店、Xbox、OneNote）不认系统代理？

微软从 Windows 8/10 引入了 UWP（通用 Windows 平台）应用容器隔离机制，默认禁止 UWP 应用访问本地回环地址 `127.0.0.1`（也就是所谓的 Loopback Isolation）。哪怕你开了系统代理，微软商店也根本连不上本地监听在 `127.0.0.1:7897` 的代理内核，结果就是永远加载失败。

**两种解法**：
- **最省事的解法**：直接在客户端里开启 **TUN 模式**。数据走虚拟网卡，压根不经过 `127.0.0.1` 本地回环，所有 UWP 应用和游戏客户端瞬间全通。
- **不想开 TUN 的解法**：在 Clash Verge Rev 的“设置”或 V2RayN 的工具菜单里，找到 **“UWP 回环解除（EnableLoopback）”** 工具，勾选 Microsoft Store、Xbox 等需要联网的 UWP 应用并保存即可。

### 2. 开启 TUN 模式后的三大隐藏坑点与规避方法

TUN 模式虽爽，但在 Windows 办公和家庭局域网环境下，有三个高频坑点一定要提前防住：

1. **访问不了公司内网、NAS 或局域网打印机**：因为 TUN 接管了全局默认路由，如果私有网段没有排除，访问 `192.168.1.1`（路由器后台）或 `10.x.x.x`（公司内网 OA）的包会被吸进虚拟网卡。好在现代 Clash Verge Rev 和 V2RayN 默认都会把 `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` 以及 `*.local`、`*.lan` 放进直连与绕过列表；如果公司用了非标内网域名（比如 `oa.mycompany.internal`），记得把它加进 Fake-IP 过滤列表和 `DIRECT` 直连规则里。
2. **与企业 VPN（Cisco AnyConnect / EasyConnect / OpenVPN / WireGuard）打架**：企业 VPN 本质上也会往你的 Windows 里塞一张虚拟网卡并改写路由表。如果你同时开了代理客户端的 TUN 模式和公司 VPN，两张虚拟网卡抢默认路由，结果往往是两边一起断网。**黄金法则：连公司 VPN 干活时，关掉代理客户端的 TUN 模式，只保留“系统代理”给浏览器用**，互不干涉最稳妥。
3. **与游戏加速器冲突**：网易 UU、雷神等加速器同样依赖驱动级流量劫持或虚拟网卡。打外服游戏开加速器时，建议把代理客户端的 TUN 模式关掉，免得流量套娃导致延迟暴涨或反作弊系统（如 Vanguard、EAC）误判。

更底层的 TUN 路由表机制与 DNS 防泄漏配置，可以配合阅读[分流规则与 TUN 模式配置](/guides/routing-and-tun)和[DNS 泄漏与防污染原理](/knowledge/dns-leak)。

---

## 六、Windows 开发者全套工具链代理实战（PowerShell / Git / pip / npm / WSL2 / Docker）

如果你在 Windows 上写代码，光靠“系统代理”是不够的。要么你全程开着 TUN 模式省心，要么在不方便开 TUN（比如同时连着公司内网）时，老老实实给常用开发工具配上精准代理。以下端口均以 Clash Verge Rev 默认混合端口 **`7897`** 为例，用 V2RayN 的朋友把 `7897` 换成 `10808` 即可。

### 1. PowerShell 临时代理与快捷命令函数

在 PowerShell 里，单次会话临时开启代理只需两行环境变量：

```powershell
# 仅在当前 PowerShell 窗口生效
$env:HTTP_PROXY = "http://127.0.0.1:7897"
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
$env:ALL_PROXY = "socks5://127.0.0.1:7897"

# 实测连通性（正常应返回 StatusCode 204）
Invoke-WebRequest -Uri "https://www.gstatic.com/generate_204" -UseBasicParsing
```

嫌每次敲太麻烦，可以把快捷开关写进 PowerShell 配置文件（在终端里输入 `notepad $PROFILE` 打开，不存在就新建）：

```powershell
function proxy-on {
    $env:HTTP_PROXY = "http://127.0.0.1:7897"
    $env:HTTPS_PROXY = "http://127.0.0.1:7897"
    $env:ALL_PROXY = "socks5://127.0.0.1:7897"
    Write-Host "PowerShell 代理已开启 -> 127.0.0.1:7897" -ForegroundColor Green
}

function proxy-off {
    Remove-Item Env:HTTP_PROXY -ErrorAction SilentlyContinue
    Remove-Item Env:HTTPS_PROXY -ErrorAction SilentlyContinue
    Remove-Item Env:ALL_PROXY -ErrorAction SilentlyContinue
    Write-Host "PowerShell 代理已关闭" -ForegroundColor Yellow
}
```

以后需要拉海外包就敲 `proxy-on`，用完敲 `proxy-off`，干干净净。

### 2. Git 代理（含 HTTPS 与 SSH 双方案）

拉 GitHub 仓库最常见的两种方式是 HTTPS 和 SSH。很多人只配了 HTTP 代理，结果用 `git@github.com:...` 走 SSH 还是卡死。

```powershell
# 1. 仅针对 github.com 走 HTTPS 代理（推荐！不影响公司内网 GitLab）
git config --global http.https://github.com.proxy http://127.0.0.1:7897
git config --global https.https://github.com.proxy http://127.0.0.1:7897

# 如需取消
git config --global --unset http.https://github.com.proxy
git config --global --unset https.https://github.com.proxy
```

如果你用的是 SSH 协议拉代码，打开 `C:\Users\你的用户名\.ssh\config`（没有就新建），写入以下配置让 GitHub SSH 经由本地代理转发（Windows 10/11 自带的 Git Bash 里内置了 `connect.exe`）：

```text
Host github.com
    HostName ssh.github.com
    User git
    Port 443
    ProxyCommand "C:\Program Files\Git\mingw64\bin\connect.exe" -H 127.0.0.1:7897 %h %p
```

这样一来，公司内网的 Git 仓库依然直连，GitHub 的 SSH 和 HTTPS 全部丝滑走代理。

### 3. Python（pip / uv）与 Node.js（npm / pnpm）

现代的 `pip`、`uv`、`npm`、`pnpm` 和 `cargo` 都会自动读取你在终端里设置的 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量。如果不想每次手动开环境变量，只临时装一个海外依赖包，直接传参最省事：

```powershell
# pip 单次走代理安装
pip install openai --proxy http://127.0.0.1:7897

# npm 单次走代理或查看当前代理设置
npm config get proxy
```

> **避坑提醒**：不要在全局 `npm config` 或系统全局环境变量里长期写死 `HTTP_PROXY=127.0.0.1:7897`。一旦哪天你没开客户端，所有 `npm install`、`pip install`、甚至某些桌面软件更新都会直接报错连不上网，排查起来极容易忘记自己曾经设过全局环境变量。

### 4. WSL2 网络代理终极解法：镜像网络模式

早年用 Windows WSL2（Ubuntu 等子系统）配代理简直是折磨：每次重启 WSL2，宿主机的虚拟网桥 IP 都会变，还要在 Windows 客户端开“允许局域网连接（Allow LAN）”，再配 Windows 防火墙放行端口。

现在如果你用的是 **Windows 11 22H2 及以上版本**，彻底告别折腾！打开 `C:\Users\你的用户名\.wslconfig`（没有就新建），写入：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

然后在 PowerShell 执行 `wsl --shutdown` 重启 WSL2。开启 **镜像网络模式（mirrored）** 后，WSL2 直接和 Windows 宿主机共享 `127.0.0.1` 回环地址和网络接口：
- 你在 Windows 上开了 **TUN 模式**，WSL2 里自动全盘通畅，连环境变量都不用设；
- 就算不开 TUN 只开系统代理，`autoProxy=true` 也会自动把 Windows 的系统代理同步进 WSL2 环境变量里，直接 `curl -I https://github.com` 秒通！

### 5. Docker Desktop 拉取海外镜像

在 Windows 上装了 Docker Desktop 拉 Docker Hub 镜像超时，直接打开 Docker Desktop 右上角 **Settings → Resources → Proxies**，打开 **Manual proxy configuration**，在 Web Server (HTTP) 和 Secure Web Server (HTTPS) 里都填入 `http://127.0.0.1:7897`，点 **Apply & restart** 即可。

---

## 七、Windows 常见报错逐层排错手册

下面整理了 Windows 用户最高频遇到的八大疑难杂症，按实际症状直接对号入座：

### 症状 1：退出客户端后，所有浏览器都打不开国内和国外网页

- **原因**：软件强行被结束进程、电脑异常断电，或者你直接从任务管理器杀了进程，导致 Windows 系统代理开关没来得及自动复原，浏览器还在死磕已经关闭的 `127.0.0.1:7897`。
- **解决**：按 `Win + I` 打开系统设置 → **网络和 Internet → 代理** → 点击“手动设置代理”右侧的“编辑” → 关闭 **“使用代理服务器”** 并保存。如果以后用完代理想退出，记得先在客户端里关掉“系统代理”开关再点托盘右键退出。

### 症状 2：浏览器提示 `ERR_PROXY_CONNECTION_FAILED`

- **原因**：系统代理里写的端口和客户端当前实际监听的端口对不上，或者客户端内核压根没跑起来（常见于被杀毒软件删了内核）。
- **解决**：先检查客户端里的“日志”面板，确认内核已正常启动且监听端口正常；再检查浏览器的扩展程序，看看是不是装了 SwitchyOmega、ZeroOmega、某些油猴脚本或公司安全插件强行接管了浏览器代理并指向了错误的旧端口（比如旧 CFW 的 `7890`）。把浏览器代理插件切到“系统代理”模式，并在客户端里重新开关一次“系统代理”。

### 症状 3：节点测速一片绿色延迟很低，但网页死活转圈打不开

- **原因**：大概率中了三个坑之一——① 系统时间与真实网络时间误差超过 90 秒；② 你测的是 ICMP Ping 而不是真连接 URL Test；③ DNS 污染或 Fake-IP 缓存异常。
- **解决**：先右键任务栏右下角时间 → “调整日期和时间” → 点一下 **“立即同步”**（详见[系统时间不同步排查](/faq/system-time-sync)）；再在客户端里做一次真连接测试，确认节点真的能通 `gstatic.com/generate_204`；如果依然打不开，切换一个不同地区或不同协议的节点排查，详见[节点连接失败排查](/faq/connection-failed)。

### 症状 4：打开 TUN 模式没反应，或者报 `Failed to create TUN interface`

- **原因**：① 没以管理员权限运行或没安装 Service Mode；② 之前装过旧版 CFW 或其他 VPN，残留了损坏的旧版 WinTun 驱动；③ 电脑是 ARM64 架构却装了 x64 版客户端。
- **解决**：在 Clash Verge Rev 里先卸载再重新安装一次 Service Mode；打开 Windows“设备管理器 → 网络适配器”，如果看到一堆带黄色感叹号的 `Wintun Userspace Tunnel` 残留设备，右键全部卸载后再重启电脑重开 TUN。

### 症状 5：更新订阅失败，提示 `403 Forbidden`、`TLS handshake timeout` 或 `YAML parse error`

- **原因**：① 本地宽带运营商临时阻断了服务商的订阅域名；② 订阅套餐已过期、流量耗尽或你曾手动重置过订阅链接；③ 把 V2Ray Base64 订阅贴进了只认 Clash YAML 的客户端，导致解析失败。
- **解决**：先核对订阅格式是否匹配；再关闭当前代理（或切手机 5G 热点）重试拉取；若提示解析错误，打开服务商后台确认复制的是对应客户端的专属链接。具体步骤见[订阅失效排查指南](/faq/subscription-failed)。如果是光年梯或极连云的用户，直接在后台复制备用订阅地址或发工单，很快就能解决。

### 症状 6：电脑休眠或合盖唤醒后，代理图标正常但完全断网

- **原因**：Windows 现代待机（Modern Standby）唤醒时，物理网卡重新获取 DHCP 地址，部分旧版内核或 WinTun 虚拟网卡没有正确重置旧的 TCP/UDP 套接字池。
- **解决**：把客户端升级到最新稳定版（新版 Clash Verge Rev 和 Mihomo 已大幅改善网卡状态监听）；唤醒后若偶发卡死，直接在客户端里重启一次内核（Restart Core）或开关一次 TUN 模式即可秒恢复。

### 症状 7：开了代理之后，看 B 站、刷淘宝、打国服游戏突然变卡

- **原因**：① 不小心切到了 **全局（Global）** 模式；② GeoIP / GeoSite 规则库太久没更新，国内新 IP 段被误判成海外。
- **解决**：立刻切回 **规则（Rule）** 模式；在客户端设置里手动点一次更新 GeoData（GeoIP / GeoSite），并确认国内常用软件没有被自定义规则强行指向代理组。

### 症状 8：多台设备同时用时，Windows 端频繁断流

- **原因**：触发了服务商的在线设备/IP 并发上限，或者 Windows 后台开启了过多并发测速、BT 下载（P2P 极其消耗连接数，还会触发服务商风控封禁节点）。
- **解决**：**绝对不要开着代理跑迅雷、qBittorrent 等 P2P 下载！** 如果需要下载种子，确保下载软件在直连规则里或走本地宽带。同时核对套餐允许的同时在线设备数，详情参考[多设备同时使用说明](/faq/multi-device)。

---

## 八、常见问题（FAQ）

### Windows 11 上 Clash Verge Rev 和 V2RayN 应该怎么二选一？

如果你买的是光年梯、极连云这类提供规范 Clash 订阅的服务商，想要界面现代化、自带一键服务模式 TUN、支持规则覆写，直接选 [Clash Verge Rev](/clients/clash-verge-rev) 最省心。如果你手里攒了很多不同来源的单节点分享链接，需要频繁在 Xray-core 和 sing-box 内核之间切换，或者喜欢用键盘快捷键做大批量节点真连接筛选，选 [V2RayN](/clients/v2rayn) 会更得心应手。两者并不冲突，很多老玩家电脑里都会装一个主力、留一个备用（注意不要同时开启系统代理或 TUN 即可）。

### Windows 开启系统代理和开启 TUN 模式有什么区别？

系统代理只对愿意读取 Windows 代理配置的软件生效（主要是浏览器），优点是零权限门槛、不影响公司 VPN 和内网；缺点是管不了命令行终端、微软商店 UWP 应用、游戏和大部分第三方客户端。TUN 模式通过虚拟网卡在三层接管全机流量，覆盖面最全，但需要安装服务模式或管理员权限，且在连接企业 VPN 时需要手动关闭避免路由打架。

### 退出 Windows 客户端后浏览器全部打不开网页怎么办？

这几乎 100% 是异常退出导致的系统代理残留。按下 `Win + I` 进入“设置 → 网络和 Internet → 代理”，把“使用代理服务器”关掉并保存，网页立刻恢复正常。日常关闭软件时，建议先点关“系统代理”，再右键系统托盘图标选择“退出”。

---

## 九、延伸阅读与资料来源

- **站内关联专题**：[全平台客户端总览](/clients/) · [Clash Verge Rev 完整教程](/clients/clash-verge-rev) · [V2RayN 订阅与配置教程](/clients/v2rayn) · [sing-box 通用配置教程](/clients/sing-box) · [Clash 停更迁移指南](/clients/clash)
- **进阶排错与配置**：[分流规则与 TUN 模式配置](/guides/routing-and-tun) · [订阅导入全流程](/guides/subscription-import) · [DNS 泄漏与防污染原理](/knowledge/dns-leak) · [节点连接失败排查](/faq/connection-failed)
- **参考资料来源**：
  - Clash Verge Rev 官方仓库（GitHub: `clash-verge-rev/clash-verge-rev`）
  - V2RayN 官方仓库（GitHub: `2dust/v2rayN`）
  - sing-box Windows TUN 与规则集文档（`sing-box.sagernet.org`）
  - Microsoft Learn WSL 镜像网络（Mirrored Mode Networking）官方文档
