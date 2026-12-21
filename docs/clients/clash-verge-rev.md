---
title: Clash Verge Rev 完整教程：安装、订阅导入、TUN 模式与分流覆写实战
description: 详尽拆解开源跨平台客户端 Clash Verge Rev（基于 Mihomo 内核）在 Windows、macOS 与 Linux 上的官方下载、订阅导入、策略组选节点、服务模式 TUN 虚拟网卡、全局扩展覆写配置（Merge）与高频故障排错。
sectionCode: CL-07
category: 主流客户端教程
updatedAt: '2026-12-21'
summary: 原版 Clash 内核与 Clash for Windows 已于 2023 年 11 月停更删库，Clash Verge Rev 是目前 Windows、macOS 与 Linux 桌面端最稳妥的开源继任主力，采用轻量化 Tauri 框架与活跃维护的 Mihomo 内核，支持一键订阅导入、服务模式 TUN 虚拟网卡及不破坏远程订阅的全局覆写分流。
faq:
  - q: Clash Verge 和 Clash Verge Rev 有什么区别？
    a: 原版 Clash Verge（zzzgydi/clash-verge）早已停止维护，Clash Verge Rev（clash-verge-rev/clash-verge-rev）是由社区接手并持续高频更新的继任分支，完整适配最新 Mihomo 内核、现代协议与新版系统权限，现在应统一认准 Clash Verge Rev。
  - q: 为什么开启 TUN 模式时按钮是灰色的或提示权限不足？
    a: TUN 模式需要创建系统级虚拟网卡并接管路由表，普通用户权限无法直接操作。先在 Clash Verge Rev 的“设置 → Clash 设置”中点击“服务模式（Service Mode）”右侧的盾牌图标安装系统服务，通过管理员授权且状态变为绿色后，即可正常打开 TUN 模式。
  - q: 每次更新远程订阅后，我自己加的分流规则会被覆盖吗？
    a: 如果你直接点进远程订阅的源文件里修改，下次更新订阅确实会被冲掉。正确做法是在“订阅”页面底部的“全局扩展覆写配置（Merge）”里用 prepend-rules 写入自定义规则，这样无论远程订阅怎么自动刷新，你的规则都会持久排在最前面生效。
---

# Clash Verge Rev 完整教程：安装、订阅导入、TUN 模式与分流覆写实战

如果有人今天问我：“电脑上装哪个代理客户端最省心、最稳、还免费？”不管对方用的是 Windows 11、Apple Silicon Mac 还是 Ubuntu 桌面，我的第一推荐几乎都是 **Clash Verge Rev**。

先交代一句背景：以前大家最熟悉的原版 Clash 内核与 **Clash for Windows（CFW）** 已经在 **2023 年 11 月正式停更删库**，紧接着早期的原版 Clash Verge 也停止了更新。如果你电脑里还留着旧版 CFW，千万别再硬撑着，也别去网上搜什么“CFW 汉化新版”，建议按[Clash 停更迁移指南](/clients/clash)清理干净，直接迁移到开源社区持续高频维护的 **Clash Verge Rev**。

它之所以能稳坐桌面端头把交椅，原因很实在：外壳用轻巧的 **Tauri** 框架替代了笨重的 Electron，内存占用低、界面清爽；底层内置持续迭代的 **Mihomo（原 Clash.Meta）** 内核，完整通吃 Shadowsocks、Shadowsocks-2022、Trojan、VMess、VLESS Reality、Hysteria2 和 TUIC 等现代协议；再加上一套极其顺手的“服务模式 TUN”和“全局覆写 Merge”机制，不管你是只想刷网页的新手，还是天天折腾终端、Git、AI 工具和内网分流的开发者，都能调教得服服帖帖。

这篇文章就按老手手把手带练的节奏，从官方下载核验一路讲到 TUN 调优、覆写脚本和常见报错排雷。

## 一、认准官方仓库与三端安装包选型

下载开源代理客户端，第一原则永远是**只走官方 GitHub Releases**，不要在搜索引擎里随便点来路不明的镜像站。

Clash Verge Rev 的唯一官方开源仓库是 **`clash-verge-rev/clash-verge-rev`**。点进右侧的 Releases 页面，展开最新正式版（带 `Latest` 标签）的 Assets 列表，按你的电脑系统对号入座：

- **Windows 10 / 11**：
  - 绝大多数 Intel / AMD 电脑选 **`Clash.Verge_x.x.x_x64-setup.exe`**（标准安装版，省心且方便安装系统服务）；如果习惯装在 U 盘或指定目录，可选对应的 `portable.zip` 便携版。
  - 搭载高通骁龙芯片的 ARM 笔记本选 **`arm64-setup.exe`**。
  - **Windows 安装前提醒**：部分精简版 Windows 10 如果缺 WebView2 运行时，启动可能白屏，去微软官网装一下 Microsoft Edge WebView2 Runtime 即可；另外如果 Windows Defender 或安全软件误报拦截了 `mihomo.exe`，确认文件来自官方 Releases 后把安装目录加入排除项白名单即可，详见[Windows 客户端指南](/clients/windows)。
- **macOS（MacBook / iMac / Mac mini）**：
  - Apple Silicon（M1 / M2 / M3 / M4）芯片务必选 **`aarch64.dmg`**，原生运行省电又流畅。
  - 老款 Intel 芯片选 **`x64.dmg`**。
  - **macOS 首次打开提醒**：拖入 `Applications` 后若系统弹窗“已损坏，无法打开”，这是苹果 Gatekeeper 对未付费公证开源应用的常规拦截，打开终端输入 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"` 回车输密码即可正常打开，详见[macOS 客户端指南](/clients/macos)。
- **Linux 桌面端**：
  - Ubuntu / Debian 系选 **`.deb`**；Fedora / RHEL 系选 **`.rpm`**；通用发行版选 **`.AppImage`**（记得赋予可执行权限 `chmod +x`）。

如果你电脑里之前装过停更的旧版 Clash for Windows，装 Clash Verge Rev 之前务必先把旧版里的 **System Proxy、TUN Mode 关闭并卸载旧版 Service Mode**，否则后面肯定会遇到端口冲突和网卡打架。

---

## 二、从零上手：4 步跑通基础代理配置

装好启动后，按下面 4 步走，两分钟就能顺利上网：

### 第 1 步：切换中文界面并核对内核
如果软件默认是英文，点左侧菜单最下方的 **Settings** → 找到 **Verge Setting** → **Language**，下拉选 **“中文”**，界面瞬间切过来。顺手看一眼 **“设置 → Clash 设置 → Clash 内核”**，确认默认选中的是活跃的 **Mihomo（Clash Meta）** 稳定内核，不用去切老旧内核。

### 第 2 步：导入订阅链接并设好自动更新
1. 点击左侧 **“订阅（Profiles）”**。
2. 去你购买的服务商官网后台，复制 **“Clash / Mihomo 专用订阅链接”**。注意别错复制成 V2Ray Base64 链接，如果服务商只给了一个通用链接，先确认它支持自动识别客户端 User-Agent，详见[订阅导入全流程](/guides/subscription-import)。
3. 把链接粘贴到顶部输入框里，点击右侧 **“导入（Import）”**。
4. 导入成功后，下方会出现一张配置卡片，**鼠标左键点一下这张卡片**，让它变成高亮选中状态（很多人导入完忘了点选中，结果后面一直是空配置）。
5. 点卡片右上角的菜单（或右键卡片）→ **“编辑信息”**，把 **“更新间隔（分钟）”** 改成 `1440`（即每 24 小时后台自动刷新一次节点列表），这样服务商换 IP 或新增线路时你根本不用操心。

### 第 3 步：选对代理模式与合理挑节点
点击左侧 **“代理（Proxies）”**：
- **顶部模式栏**：日常使用死守 **“规则（Rule）”** 模式——国内网站和软件自动走本地直连，海外网站和指定服务才走代理，既快又省流量。只有排错或者怀疑某网站被规则漏掉时，才临时切一下 **“全局（Global）”** 验证。
- **策略组怎么看**：大部分服务商会下发“节点选择”“自动选择”“故障转移”“流媒体”“AI 专用”等分组。在主策略组里，你可以点右侧的 **闪电图标** 执行一次真实连接延迟测试，挑一个绿色数字、离你物理位置较近的地区节点（比如日常刷网页常用香港、新加坡、日本、台湾；用部分限制地区的 AI 工具时，按需切到美国、日本或新加坡等支持的节点）。如果懒得手动切，直接选中“自动选择（url-test）”或“故障转移（fallback）”分组也行。

### 第 4 步：开启系统代理验证生效
点击左侧 **“设置（Settings）”**，把 **“系统代理（System Proxy）”** 开关拨到开启状态（Clash Verge Rev 默认混合监听端口为 `7897`）。此时打开 Chrome、Edge 或 Safari 访问海外网站，能够顺畅打开就说明基础配置已经彻底跑通。

---

## 三、核心进阶：彻底搞懂“系统代理”与“TUN 虚拟网卡”

刚上手的朋友经常问：“我开了系统代理，浏览器能上 Google 了，为什么命令行里的 `git clone`、`npm install`、Python `pip`，或者某些桌面端聊天软件、游戏启动器还是连不上？”

原因很简单：**系统代理只管那些主动去读操作系统代理设置的软件**（主要是各大浏览器），很多终端工具、UWP 应用、游戏和开发框架根本不看系统代理设置。这时候就要请出 Clash Verge Rev 的王牌功能——**TUN 模式**。

先看一张对比表，分清两者怎么用最合理：

| 对比项 | 系统代理（System Proxy） | TUN 虚拟网卡模式 |
| :--- | :--- | :--- |
| **流量接管范围** | 仅支持系统代理的浏览器与部分桌面软件 | 操作系统三层全流量（含终端、Git、Docker、游戏、UWP、几乎所有桌面程序） |
| **系统权限要求** | 普通用户权限即可，随时开关 | 必须先安装“服务模式（Service Mode）”并通过管理员授权 |
| **DNS 防泄漏表现** | 依赖浏览器和软件自身解析逻辑 | 支持劫持系统 53 端口配合 Fake-IP，防 DNS 污染与泄漏更彻底 |
| **CPU 与内存开销** | 极低 | 略高于系统代理，但在现代电脑上几乎无感 |
| **推荐场景** | 轻度网页浏览、临时查资料 | 程序员开发、多工具办公、游戏联机、追求全软件无缝分流 |

### 手把手开启 TUN 模式（一步不漏）
1. 进入 Clash Verge Rev 左侧 **“设置（Settings）”** → 找到 **“系统设置”** 区域。
2. 点击 **“服务模式（Service Mode）”** 右侧的小盾牌图标，在弹窗里点 **“安装（Install）”**，然后通过 Windows UAC 管理员弹窗或 macOS 开机密码授权。
3. 等待几秒钟，看到服务模式图标变成**绿色勾选**，说明后台提权服务装好了。
4. 打开下方的 **“TUN 模式”** 开关。
5. **重要细节**：开启 TUN 模式之后，建议把上面的 **“系统代理”开关关掉**。两者同时开着容易导致部分浏览器流量重复转发，徒增延迟。
6. **协议栈怎么选**：点击“TUN 模式”旁边的齿轮设置，在 `Stack（协议栈）` 里，Windows 和 Linux 用户通常优先选 **`system`** 或 **`mixed`**，高并发下载时的吞吐和 CPU 占用表现比 `gvisor` 更好；只有遇到极少数奇葩网络环境兼容性问题时才切去 `gvisor`。

更底层的路由分流逻辑和内网放行细节，推荐配合阅读[分流规则与 TUN 模式配置](/guides/routing-and-tun)。

---

## 四、Clash Verge Rev 真正的杀手锏：全局扩展覆写配置（Merge）

用久了你会遇到一个非常真实的痛点：你给服务商的订阅手动加了几条规则（比如让公司内网域名强制直连，或者让某个冷门学术/AI 网站强制走美国节点），结果第二天订阅一自动更新，你辛辛苦苦改的内容全被覆盖没了。

**千万不要直接去改远程订阅的源文件！** Clash Verge Rev 专门设计了 **“全局扩展覆写配置（Merge）”** 和 **“全局扩展脚本（Script）”**，原理是在每次加载远程订阅时，自动把你的私人配置“叠”在上面，远程订阅怎么更新都不会冲掉你的规则。

### 实战：一份拿来就能用的全局 Merge 覆写模板

打开左侧 **“订阅（Profiles）”**，滑到底部找到 **“全局扩展覆写配置（Merge）”**，右键选择 **“编辑文件”**，把下面这段按需改改粘进去保存即可：

```yaml
# Clash Verge Rev 全局扩展覆写配置（Merge）
# prepend-rules 会插入到远程订阅所有规则的最顶部，享有最高匹配优先级
prepend-rules:
  # 1. 强制把公司内网、本地开发域名、局域网网段直连，避免开了 TUN 连不上 NAS 或打印机
  - DOMAIN-SUFFIX,company-intranet.local,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve

  # 2. 强制指定某些容易被误判的海外开发站或 AI 域名走你的代理组
  # 注意：把下面的 PROXY 替换成你订阅里实际存在的策略组名称（如“节点选择”）
  - DOMAIN-SUFFIX,openai.com,PROXY
  - DOMAIN-SUFFIX,claude.ai,PROXY
  - DOMAIN-SUFFIX,cursor.sh,PROXY

# 可选：统一强化 DNS 解析，开启 fake-ip 减少本地运营商 DNS 污染与泄漏
dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
```

写完保存后，回到“订阅”页面切一下配置或点一下重载，就能立刻生效。

### 进阶玩法：用全局扩展脚本（Script）自动清洗节点与动态插规则

如果你觉得静态 Merge 还不够灵活——比如服务商订阅里经常混着“剩余流量：XX GB”“官网地址：xxx”这种信息展示节点，或者你想用代码自动把特定地区的节点挑出来建一个分组——可以直接右键底部的 **“全局扩展脚本（Script）”**，写入一段标准 JavaScript 逻辑：

```javascript
// Clash Verge Rev 全局扩展脚本（Script）示例
function main(config) {
  // 1. 过滤掉节点名里包含“剩余流量”或“套餐到期”的纯信息节点，避免干扰自动测速
  if (Array.isArray(config.proxies)) {
    config.proxies = config.proxies.filter(
      (p) => !/(剩余流量|套餐到期|官网|重置)/.test(p.name)
    );
  }
  // 2. 在最顶部动态插入一条自定义直连规则
  if (Array.isArray(config.rules)) {
    config.rules.unshift("DOMAIN-SUFFIX,lan,DIRECT");
  }
  return config;
}
```

如果脚本写错语法，Clash Verge Rev 会在右下角直接弹出报错行号，不会把你的原始订阅搞坏，排错非常安心。

---

## 五、5 个老手每天都在用的隐藏实用功能与日常升级建议

除了开关代理，Clash Verge Rev 还有几个藏在侧边栏里的好功能，用顺手了效率翻倍：

1. **连接面板（Connections）实时抓包排查**：某个软件突然打不开，你不确定它到底是走了直连被墙了，还是误走了海外节点变慢了？点左侧 **“连接”**，顶部搜索栏直接输软件域名或进程名，一眼就能看清它命中了哪条规则、走的是 `DIRECT` 还是哪个具体节点、实时上下行流量是多少。这是排错最直接的“照妖镜”。
2. **开机自启与静默启动**：在 **“设置 → Verge 设置”** 里勾上 **“开机自启”** 和 **“静默启动”**，每次开电脑它就悄悄缩在右下角托盘或 Mac 菜单栏里干活，不会弹一个大窗口糊你脸上。
3. **局域网共享（Allow LAN）**：家里有 PS5、Switch、电视盒子或者懒得装客户端的平板？在 **“设置 → Clash 设置”** 里打开 **“允许局域网连接”**，记下端口（默认 `7897`）和这台电脑的局域网 IP，在另一台设备的 Wi-Fi 代理里填进去，就能直接蹭这台电脑的 Clash Verge Rev 规则分流。
4. **多订阅热切换（主备双线无缝切）**：Clash Verge Rev 支持同时存好几张订阅卡片。遇到主力线路偶尔波动维护时，进“订阅”点一下备用卡片，一秒钟无痛切走，具体双线搭配思路见[双订阅冗余备份策略](/guides/dual-backup-strategy)。
5. **WebDAV 跨电脑同步配置**：家里台式机、公司笔记本、MacBook 都要同步同一套覆写规则和订阅？在 **“设置 → 备份与恢复”** 里填上坚果云等 WebDAV 账号，一键上传备份，换台新电脑一键拉取还原，省得重新折腾。

### 日常升级客户端与内核的正确姿势
Clash Verge Rev 更新频率很高，但日常使用没必要每次看到测试版就急着升。稳妥的习惯是：**只跟进正式稳定版（Stable）**，内核保持内置的 Mihomo 稳定版，不要盲目切去 Alpha 预览版内核尝鲜。每次大版本升级前，先点一下导出本地备份或 WebDAV 备份；升级完成后如果发现 TUN 开关突然变灰，通常是新版本的 Service Mode 服务协议升级了，只要在“设置 → 服务模式”里点一下 **卸载 → 重新安装**，五秒钟就能恢复正常。

---

## 六、好马配好鞍：怎么给 Clash Verge Rev 挑顺手的订阅？

Clash Verge Rev 本身只是个空壳和引擎，真正决定你晚高峰看视频卡不卡、写代码掉不掉线、AI 对话顺不顺畅的，还是你导进去的那条订阅线路。

挑选主力服务商，别被花哨的宣传语和单纯的低价大流量带偏，盯着四个硬指标最靠谱：**晚高峰稳不稳、线路底子有没有 IEPL 专线托底、日常打开速度干不干脆，以及出问题找客服回得快不快**。结合站内核验入库的 6 家品牌，你可以直接按自己的预算和使用强度给 Clash Verge Rev 配主备订阅：

- **全能主力首选：第 1 名[光年梯](/brands/guangnianti)（优惠码 `GNT80`）**
  - 中转 / BGP / IEPL 专线架构，原生完美适配 Clash Verge Rev 的 Mihomo 内核，晚高峰线路表现稳、日常响应干脆，客服工单处理速度快。如果你平时查资料、用 AI 工具为主，**89元/年（每月 50G）** 的限时年付小包最省心；想在 Clash Verge Rev 里放一张永不清零的救火备用卡片，**89元 200G 不限时流量包** 非常值得入手；高频主力用月付 **18元/120G** 起步也很划算。
- **专线大流量与稳度之选：第 2 名[极连云](/brands/jilianyun)（优惠码 `JLY888`）**
  - 同样具备中转 / BGP / IEPL 专线层，晚高峰抗拥堵能力、日常速度与售后响应都在第一梯队。轻度年付首推 **96元/年（每月 60G）**；如果你电脑上常年开着 TUN 拉海外镜像、下大文件、看高清流媒体，它家月付从 18元/100G、32元/200G、60元/500G 一直给到最高 **122元/1T**，专线大流量的单 GB 成本压得很低。
- **纯中转 / BGP 阵营按需搭配**：
  - **第 3 名[快狸](/brands/kuaili)（优惠码 `kl888`）**：纯中转 / BGP 纯月付，15元/50G 起步试水无负担，35元/250G 灵狸档适合大众中等流量。
  - **第 4 名[速界](/brands/sujie)（优惠码 `sujie888`）**：15元/50G 起步，25元/130G、50元/260G、99元/550G 的阶梯对卡在整数流量边缘的用户很友好。
  - **第 5 名[边缘节点](/brands/bianyuanjiedian)（优惠码 `xk808`）**：极简 25元/100G 单档纯月付，省心不烧脑，适合当第二张备用订阅卡。
  - **第 6 名[可信云](/brands/kexinyun)（优惠码 `kxy80`）**：15元/60G 起步至 200元/1.2T 纯中转线性流量池，适合预算锁死且追求大流量池的场景。

完整原价对比与选型账本可以随时去[全品牌套餐价格档案](/brands/packages)里按需筛选。

---

## 七、Clash Verge Rev 高频故障排错手册

遇到异常时别盲目重装，对照下面 6 条查，绝大多数问题都能自己搞定：

1. **导入订阅报 `Invalid YAML`、`status 403` 或超时失败**
   - 先核对是不是复制错了订阅格式（需要 Clash/Mihomo 订阅，不是 V2Ray Base64）。如果服务商订阅域名被本地宽带临时干扰，右键该订阅卡片 → **“编辑信息”**，勾选 **“使用系统代理更新”** 或切换 User-Agent 重试；如果依然不行，去官网检查最新订阅地址或套餐是否到期，详见[订阅失效排查](/faq/subscription-failed)。
2. **TUN 开关是灰色的，或者点安装服务模式报错失败**
   - 先确认电脑里有没有残留旧版 Clash for Windows 的 `Clash Core Service` 服务没卸干净；其次检查杀毒软件（如 360、火绒、Windows Defender）是否拦截了服务安装程序 `clash-verge-service.exe`，把软件目录加白名单后再以管理员身份重新安装服务。
3. **开启 TUN 后网速比以前慢，或者看高清视频卡顿**
   - 先确认是不是把“系统代理”和“TUN 模式”同时开着了，关掉系统代理只留 TUN；其次进 TUN 设置把 `Stack` 从 `gvisor` 改成 `system` 或 `mixed`；如果只在晚上 8 点到 11 点变慢，多半是所选节点晚高峰拥堵，换条专线节点或排查见[晚高峰变慢原因与对策](/faq/peak-hour-slow)。
4. **节点测速全是绿的，但浏览器打不开任何外网**
   - 第一步检查电脑系统时间是不是准的（误差超过两分钟会导致握手直接失败，见[系统时间同步排查](/faq/system-time-sync)）；第二步打开左侧“连接”和“日志”面板，看请求有没有报错或有没有被规则误判直连；第三步检查浏览器里有没有装了 SwitchyOmega 等旧代理插件把端口指去了旧的 `7890`（Clash Verge Rev 默认是 `7897`），详见[节点连接失败排查](/faq/connection-failed)。
5. **电脑休眠唤醒后断网，或者连 Wi-Fi 切换网络后无响应**
   - 进“连接”页面点一下“关闭所有连接”，或者在“设置”里开关一次 TUN / 系统代理重置网卡路由；同时确保你的 Clash Verge Rev 保持在较新的稳定版本。
6. **在 Windows 上双击图标没反应，或者弹出纯白窗口**
   - 99% 是系统缺少 **Microsoft Edge WebView2 Runtime**（常见于精简版 Win10/LTSC）。去微软官网下载安装 WebView2 独立安装包后重启软件即可恢复。

---

## 八、常见问题（FAQ）

### Clash Verge 和 Clash Verge Rev 有什么区别？
原版 Clash Verge（`zzzgydi/clash-verge`）早已停止维护；Clash Verge Rev（`clash-verge-rev/clash-verge-rev`）是社区接手并持续高频更新的继任分支，全面适配最新 Mihomo 内核与现代协议，请统一认准 Clash Verge Rev 官方仓库。

### 为什么开启 TUN 模式时按钮是灰色的或提示权限不足？
TUN 模式需要操作底层虚拟网卡与路由表，必须先在“设置”里点击“服务模式（Service Mode）”右侧的盾牌图标安装系统服务并通过管理员授权，待图标变绿后才能正常启用 TUN。

### 每次更新远程订阅后，我自己加的分流规则会被覆盖吗？
不要直接改远程订阅源文件。把自定义规则写进“订阅”页面底部的 **“全局扩展覆写配置（Merge）”** 的 `prepend-rules` 中，无论远程订阅怎么自动更新，你的自定义规则都会持久保留并优先执行。

---

## 九、延伸阅读与资料来源

- **站内关联专题**：[Clash 停更迁移指南](/clients/clash) · [分流规则与 TUN 模式配置](/guides/routing-and-tun) · [Windows 客户端指南](/clients/windows) · [macOS 客户端指南](/clients/macos) · [DNS 泄漏与防污染原理](/knowledge/dns-leak)
- **参考资料来源**：
  - Clash Verge Rev 官方开源仓库与发行版（GitHub: `clash-verge-rev/clash-verge-rev`）
  - Mihomo 官方内核与规则覆写文档（`wiki.metacubex.one`）
