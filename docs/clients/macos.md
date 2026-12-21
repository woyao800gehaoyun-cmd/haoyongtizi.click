---
title: macOS / Mac 梯子客户端完整指南：Clash Verge Rev、Stash 与 sing-box 实战
description: 面向 Apple Silicon（M1–M4）与 Intel Mac 用户的代理客户端实战指南，对比开源 Clash Verge Rev、sing-box 与苹果商业软件 Stash，详述 Gatekeeper 放行、TUN 授权、终端代理及常见冲突排查。
sectionCode: CL-02
category: 桌面端平台指南
updatedAt: '2026-12-21'
summary: macOS 平台已告别停更的 ClashX 与 CFW for Mac；开源免费主力首选基于 Mihomo 的 Clash Verge Rev（原生适配 Apple Silicon 与 Intel），苹果全家桶用户追求原生界面与 iCloud 跨端同步可选商业软件 Stash，开发者与极简终端用户可选 sing-box。
faq:
  - q: Mac 安装开源客户端提示“已损坏，无法打开”怎么办？
    a: 这是 macOS Gatekeeper 对未经过苹果付费公证的开源应用触发的隔离拦截，并非文件真的损坏。确认安装包来自官方 GitHub Releases 后，打开终端执行 sudo xattr -r -d com.apple.quarantine "/Applications/应用名.app" 清除隔离属性即可正常打开。
  - q: Apple Silicon（M 系列芯片）和 Intel Mac 下载安装包有区别吗？
    a: 有明显区别。M1/M2/M3/M4 芯片务必下载文件名含 aarch64 或 arm64 的原生安装包，运行更流畅且省电；不要拿 x64 包硬跑 Rosetta 2 转译。老款 Intel 芯片 Mac 则下载 x64 或 x86_64 版本。
  - q: macOS 上 Stash 需要单独买断吗？和 iOS 版通用吗？
    a: Stash 属于苹果生态商业软件，支持 macOS、iOS 与 iPadOS 之间通过 iCloud 同步配置与规则，具体买断价格、版本授权及跨端政策以海外区 App Store 及 Stash 官网实时公示为准。
---

# macOS / Mac 梯子客户端完整指南：Clash Verge Rev、Stash 与 sing-box 实战

用 Mac 的人大多看重两件事：省心、干净。但在 macOS 上折腾梯子客户端，新手和老手都特别容易在几个“苹果特色”的环节上卡壳——刚从 GitHub 下完安装包拖进应用程序，双击就弹出一个“已损坏，无法打开，你应该将它移到废纸篓”；好不容易装好了，Chrome 能上外网，Safari 却一直转圈打不开；浏览器明明没问题，一到终端里跑 `brew install`、`git clone` 或拉 Docker 镜像就卡死超时；还有不少人晚上把 MacBook 合盖休眠，第二天掀开盖子发现整个网络像卡住了一样，必须重启客户端才能恢复。

再加上以前 Mac 圈子里口碑极好的 **ClashX**、**ClashX Pro** 以及 **Clash for Windows for Mac** 早就在 2023 年 11 月停更删库了，网上却依然飘着大量过期的老教程。这篇文章就站在每天拿 Mac 写代码、查资料、处理日常办公的老用户视角，把清理旧软件、挑芯片安装包、主力客户端部署、终端开发工具代理、系统冲突避坑以及线路搭配，一次性全理顺。

## 一、先清理旧雷：告别停更的 ClashX 与 CFW for Mac

如果你这台 Mac 已经用了好几年，顶部菜单栏里现在还挂着以前装的小猫咪图标（ClashX / ClashX Pro / Clash for Windows for Mac），建议先花三分钟把它彻底清干净，再装新客户端。

**原版 Clash 内核、Clash for Windows 以及 ClashX 等早期衍生工具均已在 2023 年 11 月停止维护并删库。** 在 macOS 上继续硬撑着旧软件，麻烦会越来越多：

1. **新协议全部无法识别**：现在主流服务商下发的 **VLESS Reality**、**Hysteria2**、**TUIC** 和 **Shadowsocks-2022** 节点，旧版 ClashX 内核完全看不懂，轻则订阅里一半节点消失，重则直接解析失败。
2. **新版本 macOS 系统权限不兼容**：macOS Sonoma、Sequoia 及更新版本对系统网络扩展（Network Extension）和后台登录项的管控越来越严，停更多年的旧客户端在开启增强模式（TUN）时经常出现 Helper 权限卡死或休眠断网。
3. **残余代理配置会跟新软件打架**：很多人直接把旧软件拖进废纸篓就完事了，却忘了它留在系统里的代理设置或特权 Helper 进程，装上新客户端后端口占用、网络异常全跟着来。

**正确的旧版清理步骤**：
1. 先在旧版客户端菜单栏里关闭 **“设置为系统代理”** 与 **“增强模式 / TUN 模式”**，如果装过 Service Mode，在软件内点卸载服务。
2. 彻底退出软件，把它从 `应用程序（Applications）` 拖进废纸篓。
3. 打开 **系统设置 → 网络 → 当前连接的 Wi-Fi/以太网 → 详细信息 → 代理**，确认网页代理（HTTP）、安全网页代理（HTTPS）和 SOCKS 代理全部处于关闭状态。
4. 想看完整的生态停更说明和旧配置迁移方法，可对照[Clash 停更迁移指南](/clients/clash)。

---

## 二、安装前环境自检：3 分钟避开 90% 的 Mac 专属报错

### 1. 核对芯片架构（别让 M 系列芯片跑转译）

点屏幕左上角的苹果图标 → **“关于本机”**：
- 看到 **Apple M1 / M2 / M3 / M4**（含 Pro、Max、Ultra）：下载安装包时一律认准文件名里的 **`aarch64`** 或 **`arm64`**。千万别图省事随便下个 `x64` 版靠 Rosetta 2 转译，代理内核需要持续做流量加解密，转译不仅发热掉电，某些系统级网卡接口还会出莫名其妙的兼容问题。
- 看到 **Intel Core**：下载 **`x64`**、**`x86_64`** 或 **`amd64`** 版本。

### 2. 先认识 Gatekeeper 的“已损坏”提示

macOS 对不在 App Store 上架、又没有花钱找苹果做开发者公证（Notarization）的开源软件，会默认贴上一张隔离标签（`com.apple.quarantine`）。双击打开时系统就会报“已损坏，无法打开”或“无法验证开发者”。记住：**只要文件是你自己从官方 GitHub Releases 下的，这就不是文件损坏，只是苹果的门禁机制**，后面一行命令就能干净放行。

### 3. 分清“系统代理”和“TUN 增强模式”

- **系统代理（System Proxy）**：不需要输入开机密码装系统扩展，开箱即用，主要接管 Safari、Chrome、Edge 等遵循 macOS 系统代理设置的浏览器和部分桌面 App，功耗最低。
- **TUN 虚拟网卡 / 增强模式**：会在 macOS 里创建一块虚拟网卡（通常通过 Service Mode 或 Network Extension 实现），直接接管系统底层流量。终端里的 `git`、`brew`、`curl`、Python/Node 包管理器、Docker 以及不走系统代理的桌面软件都能一网打尽。

---

## 三、macOS 主流客户端横向对比与选型

目前 Mac 端不需要挑花眼，真正好用、维护稳的就四款，分成**开源免费**和**苹果商业原生**两大派系：

| 客户端名称 | 底层内核 | 芯片原生适配 | 获取方式 | 核心优势 | 最适合哪类 Mac 用户 | 维护状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[Clash Verge Rev](/clients/clash-verge-rev)** | Mihomo（原 Clash.Meta） | 原生 `aarch64` & `x64` | 开源免费（GitHub Releases） | Tauri 轻量化界面、规则覆写顺手、服务模式 TUN 稳定 | 绝大多数 Mac 日常用户、原 ClashX/CFW 迁移用户 | 开源高频活跃 |
| **[Stash](/clients/stash)** | 兼容 Clash / Mihomo 语法 | 原生 Apple Silicon & Intel | 商业买断（海外区 App Store / 官网） | 纯正 macOS 原生 UI、iCloud 与 iPhone/iPad 无缝同步规则、Network Extension 丝滑 | 苹果全家桶用户、愿意为精致体验付费的人 | 商业持续维护 |
| **[sing-box](/clients/sing-box)** | sing-box 原生内核 | 原生 `arm64` & `amd64` | 开源免费（Homebrew / App Store / GitHub） | 内存占用极低、原生驾驭 Hysteria2/TUIC、规则集性能强 | 开发者、极客、偏好命令行或极简常驻的用户 | 开源高频活跃 |
| **[V2RayN](/clients/v2rayn)** | Xray-core / sing-box / Mihomo | 跨平台支持 macOS | 开源免费（GitHub Releases） | 支持多内核自由切换、批量真连接测速管理单节点方便 | 从 Windows 切到 Mac、习惯 V2RayN 逻辑的老用户 | 开源高频活跃 |

**怎么选最不纠结**：
- 不想折腾海外区 App Store，想要开源免费、跨 Windows/macOS 体验完全一致、功能全且界面清爽——**首选 Clash Verge Rev**。
- 你手里同时有 iPhone、iPad 和 Mac，平时在手机上调好的分流规则想自动同步到电脑，并且特别在意苹果原生系统的精致感和省电表现——**直接上 Stash**。
- 你平时重度依赖终端，或者自己搭了 sing-box 服务端、手里有现成的 sing-box 远程订阅——**选 sing-box**。

---

## 四、主力客户端分步部署实战

### 方案 A：Clash Verge Rev（开源免费主力首选）

1. **下载官方安装包**：访问 GitHub `clash-verge-rev/clash-verge-rev` 的 Releases 页面，M 系列芯片下 `Clash.Verge_x.x.x_aarch64.dmg`，Intel 芯片下 `x64.dmg`。
2. **安装并解除门禁拦截**：双击 `.dmg`，把 `Clash Verge.app` 拖进 `Applications` 文件夹。如果你双击打开时遇到“已损坏，无法打开”，打开自带的 **终端（Terminal）**，粘贴执行下面这行命令（按提示输入开机密码，输入时屏幕不显示星号属正常，输完直接回车）：

```bash
# 确认安装包来自官方 GitHub Releases 后执行，清除系统隔离属性
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```

3. **切换中文并导入订阅**：打开 Clash Verge Rev，如果是英文界面，去左侧 **Settings → Verge Setting → Language** 切回“中文”。然后点左侧 **“订阅（Profiles）”**，把服务商后台复制的 Clash/Mihomo 订阅链接粘贴到顶部输入框，点“导入”。导入后点一下新卡片激活，顺手在卡片菜单里把自动更新间隔设为 `1440` 分钟（每天刷新一次）。
4. **选规则模式与节点**：进入 **“代理（Proxies）”**，确认顶部选的是 **“规则（Rule）”**（国内直连、海外走代理），点右侧闪电图标测速，挑一个低负载的地区节点。
5. **开启系统代理或 TUN**：进 **“设置（Settings）”**：
   - 只刷网页和常规软件：直接打开 **“系统代理（System Proxy）”** 即可，默认混合监听端口是 `7897`。
   - 需要终端、Homebrew、Git、游戏全走代理：先点 **“服务模式（Service Mode）”** 旁的盾牌图标，输密码安装系统服务；等图标变绿后，打开 **“TUN 模式”**，此时可以把“系统代理”关掉，避免重复绕路。

更深入的覆写规则（Merge）和 DNS 防泄漏配置，建议直接看[Clash Verge Rev 完整教程](/clients/clash-verge-rev)。

### 方案 B：Stash for macOS（苹果全家桶无缝同步首选）

1. **获取与安装**：通过海外区 App Store 搜索安装，或从 Stash 官方渠道获取 macOS 客户端。因为经过苹果正规签名，不会出现 Gatekeeper 报错。
2. **授权网络扩展**：首次启动时系统会弹窗提示“系统扩展已阻挡”，点击打开 **系统设置 → 隐私与安全性**，往下滑找到 Stash 的网络扩展提示，点“允许”并输入密码（或按指纹）。
3. **导入订阅或开启 iCloud 同步**：在 Stash 配置里粘贴 Clash 订阅链接；如果你已经在 iPhone 上配置好了 Stash，只要登录同一个 Apple ID 并开启 iCloud 同步，几秒钟后你手机上的订阅、策略组和自定义覆写规则就会自动出现在 Mac 上。
4. **菜单栏常驻切换**：点击顶部菜单栏图标，确认模式为 **“规则模式（Rule）”** 并启动。详细覆写与脚本玩法见[Stash 苹果生态教程](/clients/stash)。

### 方案 C：sing-box（极客与轻量常驻方案）

macOS 上运行 sing-box 有两条路：
- **图形界面党**：直接在海外区 App Store 下载官方的 **sing-box（SFM）**，通过系统原生的 Network Extension 接管流量，导入远程 JSON 配置即可，界面极简且极度省电。
- **纯终端开发者**：用 Homebrew 一行 `brew install sing-box` 装好，配合 `brew services start sing-box` 作为后台守护进程静默运行，连菜单栏图标都省了，详见[sing-box 通用配置教程](/clients/sing-box)。

---

## 五、macOS 终端与开发工具代理全攻略

Mac 几乎是程序员的标配，很多朋友不想一直开着全局 TUN（怕影响公司内网 VPN 或本地调试环境），只想在终端里跑 `brew`、`git`、`curl`、`pip`、`npm` 时临时走一下代理。下面这套配置可以直接放进你的工具箱。

### 1. 在 `~/.zshrc` 里加一键开关函数

打开终端编辑 `~/.zshrc`（以 Clash Verge Rev 默认混合端口 `7897` 为例；如果你用 Stash 或其他客户端，把 `7897` 换成软件里显示的端口）：

```bash
# 终端代理快捷开关（追加到 ~/.zshrc 后执行 source ~/.zshrc）
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  export no_proxy="localhost,127.0.0.1,::1,.local"
  echo "终端代理已开启 -> 127.0.0.1:7897"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy no_proxy
  echo "终端代理已关闭"
}
```

平时终端里需要拉海外依赖时敲一下 `proxy_on`，干完活敲一下 `proxy_off`，既不影响别的窗口，也不会污染本地开发环境。注意加上 `no_proxy="localhost,127.0.0.1,::1,.local"`，否则本地调试接口或连接本机数据库时容易绕进代理报错。

### 2. Git 走 SSH 协议推拉代码的避坑

`proxy_on` 只对 HTTPS 协议的 `git clone https://...` 有效。如果你习惯用 `git@github.com:...` 这种 SSH 方式拉代码，遇到连不上 GitHub 时，可以在 `~/.ssh/config` 里加上这一段（通过 macOS 自带的 `nc` 走本地 SOCKS5 代理）：

```text
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
```

这样一来，哪怕公司 Wi-Fi 封了 22 端口，也能通过 443 端口顺着本地代理稳稳推送代码。

### 3. Docker Desktop、Homebrew 与包管理器（npm / pip / uv）注意项

- **Homebrew**：执行 `proxy_on` 后，再跑 `brew update` 和 `brew install` 就会自动走代理；如果已经开启了客户端的 TUN 模式，直接跑即可。
- **Docker Desktop**：如果没开 TUN，可以在 Docker Desktop 的 **Settings → Resources → Proxies** 里打开 Manual proxy configuration，填入 `http://127.0.0.1:7897`，拉取海外镜像就不会老是超时卡住了。
- **Python（pip / uv）与 Node.js（npm / pnpm / yarn）**：大部分现代命令行工具都会同时读取小写的 `https_proxy` 和大写的 `HTTPS_PROXY`。如果你遇到个别旧版工具在执行 `proxy_on` 后依然走直连，可以在 `~/.zshrc` 的函数里把大写环境变量 `HTTP_PROXY`、`HTTPS_PROXY`、`ALL_PROXY` 也一并导出来。另外，如果曾经给 `npm` 或 `pip` 改过国内镜像源，开了海外代理后反而可能变慢甚至校验失败，记得保持默认官方源或按需切换。
- **VS Code / Cursor 与 AI 编程插件**：编辑器本身一般会自动读取 macOS 系统代理，但如果插件扩展商店、Copilot 或模型 API 依然报连接超时，可以打开编辑器设置搜索 `http.proxy`，显式填入 `http://127.0.0.1:7897`；若开启了 TUN 模式，则保持编辑器里的代理留空即可，避免双重代理导致握手失败。

---

## 六、macOS 专属系统冲突与日常续航优化

Mac 用久了，有五个系统级坑几乎人人都会踩一次，提前避开能省不少心：

1. **Safari 打不开外网，但 Chrome 正常**：十有八九是开了 **iCloud 专用代理（Private Relay）**。苹果的专用代理会强行把 Safari 的流量包一层发给苹果自己的中继服务器，和本地代理客户端的路由规则直接撞车。进 **系统设置 → 顶部 Apple ID → iCloud → 专用代理**，把它关掉，Safari 马上恢复。
2. **开启 TUN 后，隔空投送（AirDrop）或通用控制找不到旁边的 iPhone / iPad**：这是 Mac 用户非常容易踩的隐形坑。AirDrop、接力（Handoff）和局域网发现依赖 `169.254.0.0/16` 链路本地地址以及 mDNS（`.local` 域名）多播通信。如果 TUN 虚拟网卡把这些本地发现流量也接管了，跨设备协同就会失灵。解决办法是在客户端的 TUN 设置里确保勾选了 **“绕过局域网 / 私有地址”**，并在覆写规则顶部把 `169.254.0.0/16` 与 `DOMAIN-SUFFIX,local,DIRECT` 显式设为直连。
3. **合盖休眠唤醒后断网或代理失效**：MacBook 合盖睡觉再打开，网卡会重新拿 IP，部分旧内核或者休眠前的长连接 socket 会僵死。解决办法一是把客户端升级到最新稳定版（Clash Verge Rev 和 Stash 对网络变更重载已经修得很稳了）；二是遇到假死时在菜单栏里点一下“重载配置”或关开一次系统代理；三是尽量别在“系统设置 → 电池”里限制后台网络唤醒。
4. **公司内网 VPN（如 Cisco AnyConnect、WireGuard、Tailscale）与代理打架**：同时开公司 VPN 和梯子 TUN 模式，两块虚拟网卡会抢着改 macOS 的默认路由表，结果两边一起断。比较稳的做法是：开公司 VPN 期间，把梯子客户端从 TUN 模式切回“系统代理模式”，并把公司内网域名写进直连规则；或者只保留公司 VPN 做三层接入，让浏览器单独通过系统代理端口走梯子。
5. **菜单栏图标被刘海屏遮挡**：新款 MacBook Pro / Air 屏幕中间有刘海，顶部菜单栏图标一多，客户端图标就被挤进刘海后面看不见了。如果平时需要频繁切节点，可以装个菜单栏折叠小工具（如开源的 Ice），或者直接在 Clash Verge Rev 设置里绑一个全局快捷键呼出主窗口。

---

## 七、Mac 办公与开发怎么挑顺手的订阅线路？

用 Mac 办公、写代码、开海外视频会议、刷 AI 工具（如 Claude、ChatGPT、Cursor 等），对网络的要求和手机随便刷两下不太一样：最怕的不是慢一点，而是**晚高峰突然丢包断流**——正写代码调用 API 呢，连着报错；开会讲到一半声音卡成电音；拉一个几百兆的依赖包到 90% 突然中断。

所以给 Mac 配订阅，别被低价大流量冲昏头脑，先看 **晚高峰稳不稳、线路有没有 IEPL 专线托底、日常速度顺不顺手，以及出故障客服回得快不快**。站内 6 家核验品牌的定位非常清晰，你可以直接按自己的使用强度对号入座：

- **办公与开发主力首选：第 1 名[光年梯](/brands/guangnianti)（优惠码 `GNT80`）**
  - 中转 / BGP / IEPL 专线架构，晚高峰抗拥堵能力稳，日常打开海外开发文档、API 交互干脆利落，客服工单响应快。如果你只是查资料、用 AI 工具、每月流量在 50G 以内，**89元/年（每月 50G）** 的年付小包最省心；如果需要一条不按月清零的常备救火线，**89元 200G 不限时流量包** 很适合放在 Clash Verge Rev 里做双订阅备份；日常主力月付 **18元/120G** 起步，性价比很高。
- **高频拉镜像与大流量主力：第 2 名[极连云](/brands/jilianyun)（优惠码 `JLY888`）**
  - 同样是中转 / BGP / IEPL 专线底子，稳定性、线路质量和客服处理速度都在第一梯队。轻度办公首推 **96元/年（每月 60G）**；如果你经常在 Mac 上下载大型数据集、拉容器镜像、看 4K 技术视频，它家 32元/200G、60元/500G 以及最高 **122元/1T** 的大流量专线档位，单 GB 成本压得很低。
- **纯中转 / BGP 阵营按预算备选**：
  - **第 3 名[快狸](/brands/kuaili)（优惠码 `kl888`）**：纯中转 / BGP 纯月付，15元/50G 起步门槛低，35元/250G 灵狸档适合大众中等流量。
  - **第 4 名[速界](/brands/sujie)（优惠码 `sujie888`）**：15元/50G 起步，25元/130G、50元/260G、99元/550G 的微增阶梯很规整，适合卡在整数流量边缘的用户。
  - **第 5 名[边缘节点](/brands/bianyuanjiedian)（优惠码 `xk808`）**：极简 25元/100G 单档月付，规则清爽，适合讨厌研究复杂套餐的人拿来当备用线。
  - **第 6 名[可信云](/brands/kexinyun)（优惠码 `kxy80`）**：15元/60G 起步，最高到 200元/1.2T 纯中转大流量池，适合预算锁死、主打纯流量池的场景。

多端套餐原价细节和避坑对比，可以随时查阅[全品牌套餐价格档案](/brands/packages)或[双订阅冗余备份策略](/guides/dual-backup-strategy)。

---

## 八、macOS 常见故障排查清单

1. **打开开源客户端弹窗“已损坏，无法打开”**
   - 确认来源是官方 GitHub Releases，在终端运行 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"`（路径按实际应用名称调整），执行完再双击就能正常启动。
2. **退出客户端后整个 Mac 断网，所有国内网页都打不开**
   - 客户端异常崩溃或被强行杀掉，导致系统代理地址 `127.0.0.1:7897` 残留在网络设置里。打开 **系统设置 → 网络 → 当前网络 → 详细信息 → 代理**，把勾选的 HTTP/HTTPS/SOCKS 代理全部关掉点确定，瞬间恢复。
3. **开启 TUN 模式后，局域网里的 NAS、打印机或公司内网连不上**
   - 这是 TUN 虚拟网卡把内网私有 IP 段也顺手劫持了。在客户端的 TUN 设置里把 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12` 以及公司内网域名加入直连规则（`DIRECT`）或路由排除列表，详见[分流规则与 TUN 模式配置](/guides/routing-and-tun)。
4. **开了代理依然怀疑 DNS 泄漏，或者部分流媒体/AI 提示地区不支持**
   - 优先确认客户端开启了 Fake-IP 模式或加密 DNS（DoH/DoT），避免本地运营商 DNS 抢答污染；同时排查浏览器是否开启了自带的安全 DNS 与系统代理规则冲突，具体原理与检测办法见[DNS 泄漏与防污染原理](/knowledge/dns-leak)。
5. **节点测速有延迟数字，但网页死活刷不出来**
   - 先把模式临时切到“全局”测试单一节点本身有没有挂；检查 Mac 系统时间是否自动同步正常；若排查无误仍不通，按[节点连接失败排查](/faq/connection-failed)逐项核对。

---

## 九、常见问题（FAQ）

### Mac 安装开源客户端提示“已损坏，无法打开”怎么办？
这是 macOS Gatekeeper 对未经过苹果公证的开源软件的默认拦截。确认安装包来自官方 GitHub Releases 后，在终端执行 `sudo xattr -r -d com.apple.quarantine "/Applications/应用名.app"` 即可正常启动。

### Apple Silicon（M 系列芯片）和 Intel Mac 下载安装包有区别吗？
有区别。M1–M4 芯片务必下载文件名含 `aarch64` 或 `arm64` 的原生安装包，性能和续航远好于转译运行；Intel 芯片则下载 `x64` 或 `x86_64` 版本。

### macOS 上 Stash 需要单独买断吗？和 iOS 版通用吗？
Stash 是苹果生态商业软件，主打 macOS/iOS/iPadOS 原生体验与 iCloud 规则同步，具体买断形式和跨端授权方案以海外区 App Store 及 Stash 官网实时说明为准。

---

## 十、延伸阅读与资料来源

- **站内关联专题**：[Clash Verge Rev 完整教程](/clients/clash-verge-rev) · [Stash 苹果生态教程](/clients/stash) · [sing-box 通用配置教程](/clients/sing-box) · [Clash 停更迁移指南](/clients/clash) · [DNS 泄漏与防污染原理](/knowledge/dns-leak)
- **参考资料来源**：
  - Clash Verge Rev 官方开源仓库（GitHub: `clash-verge-rev/clash-verge-rev`）
  - Stash 官方文档（`stash.wiki`）
  - sing-box Apple 平台文档（`sing-box.sagernet.org`）
