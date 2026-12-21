import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type HeadConfig } from 'vitepress';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_URL = 'https://haoyongtizi.click';
const SITE_NAME = '好用梯子';

const SECTION_LABELS: Record<string, string> = {
  ranking: '梯子排行榜',
  brands: '品牌档案',
  reviews: '深度测评',
  comparison: '品牌对比',
  routes: '线路图鉴',
  protocols: '网络协议',
  clients: '客户端指南',
  guides: '使用手册',
  knowledge: '网络知识',
  faq: '常见问题'
};

function toCanonicalPath(relativePath: string): string {
  const clean = relativePath
    .replace(/\\/g, '/')
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '');
  if (!clean || clean === '/') return '/';
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export default defineConfig({
  srcDir: 'docs',
  lang: 'zh-CN',
  title: SITE_NAME,
  titleTemplate: ':title｜好用梯子',
  description:
    '好用梯子整理2026—2027梯子推荐、品牌测评、线路类型、套餐价格、Clash、小火箭、V2RayN及Windows、Mac、Android、iOS、Linux客户端教程，提供品牌档案、线路知识与梯子选购参考。',
  cleanUrls: true,
  lastUpdated: false,
  appearance: false,

  vite: {
    publicDir: path.resolve(__dirname, '../public'),
    resolve: {
      alias: {
        '@data': path.resolve(__dirname, '../data')
      }
    }
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#173C46' }],
    ['meta', { name: 'robots', content: 'index,follow,max-image-preview:large' }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],

  transformHead({ pageData }) {
    const head: HeadConfig[] = [];
    const canonicalPath = toCanonicalPath(pageData.relativePath);
    const canonicalUrl = `${SITE_URL}${canonicalPath}`;
    const fm = pageData.frontmatter ?? {};
    const title = fm.seoTitle || pageData.title || SITE_NAME;
    const description = fm.description || pageData.description || '';
    const isHome = canonicalPath === '/';

    head.push(['link', { rel: 'canonical', href: canonicalUrl }]);
    head.push(['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }]);
    head.push(['meta', { property: 'og:title', content: title }]);
    head.push(['meta', { property: 'og:description', content: description }]);
    head.push(['meta', { property: 'og:url', content: canonicalUrl }]);
    head.push(['meta', { name: 'twitter:title', content: title }]);
    head.push(['meta', { name: 'twitter:description', content: description }]);

    const graphs: Record<string, unknown>[] = [];

    if (isHome) {
      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        alternateName: 'TERRAIN ATLAS NETWORK FIELD ATLAS',
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.svg`
      });
      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: 'zh-CN',
        description
      });
      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: '2026—2027 好用梯子推荐排行榜',
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        numberOfItems: 6,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '光年梯', url: `${SITE_URL}/brands/guangnianti` },
          { '@type': 'ListItem', position: 2, name: '极连云', url: `${SITE_URL}/brands/jilianyun` },
          { '@type': 'ListItem', position: 3, name: '快狸', url: `${SITE_URL}/brands/kuaili` },
          { '@type': 'ListItem', position: 4, name: '速界', url: `${SITE_URL}/brands/sujie` },
          { '@type': 'ListItem', position: 5, name: '边缘节点', url: `${SITE_URL}/brands/bianyuanjiedian` },
          { '@type': 'ListItem', position: 6, name: '可信云', url: `${SITE_URL}/brands/kexinyun` }
        ]
      });
    } else {
      const segments = canonicalPath.split('/').filter(Boolean);
      const breadcrumbItems: Record<string, unknown>[] = [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_URL}/` }
      ];
      if (segments.length >= 1) {
        const secKey = segments[0];
        const secLabel = SECTION_LABELS[secKey] || secKey;
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 2,
          name: secLabel,
          item: `${SITE_URL}/${secKey}/`
        });
      }
      if (segments.length >= 2) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 3,
          name: pageData.title || segments[segments.length - 1],
          item: canonicalUrl
        });
      }

      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems
      });

      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: pageData.title || title,
        description,
        inLanguage: 'zh-CN',
        datePublished: fm.publishedAt || fm.updatedAt || '2026-12-21',
        dateModified: fm.updatedAt || '2026-12-21',
        mainEntityOfPage: canonicalUrl,
        author: {
          '@type': 'Organization',
          name: `${SITE_NAME}编辑部`
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_URL,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/favicon.svg`
          }
        }
      });

      if (Array.isArray(fm.faq) && fm.faq.length > 0) {
        graphs.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: fm.faq.map((item: { q: string; a: string }) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a
            }
          }))
        });
      }
    }

    for (const g of graphs) {
      head.push(['script', { type: 'application/ld+json' }, JSON.stringify(g)]);
    }

    return head;
  },

  themeConfig: {
    siteTitle: SITE_NAME,
    outline: {
      level: [2, 3],
      label: '章节索引'
    },
    nav: [
      { text: '首页', link: '/' },
      {
        text: '梯子排行榜',
        items: [
          { text: '2026—2027 梯子推荐总榜', link: '/ranking/2026-2027-best' },
          { text: '2026 梯子推荐指南', link: '/ranking/2026-tizi' },
          { text: '2027 梯子推荐前瞻', link: '/ranking/2027-tizi' },
          { text: '稳定梯子推荐', link: '/ranking/stable' },
          { text: '高速梯子推荐', link: '/ranking/fast' },
          { text: '便宜梯子推荐', link: '/ranking/budget' },
          { text: '性价比梯子推荐', link: '/ranking/value' }
        ]
      },
      {
        text: '品牌档案',
        items: [
          { text: '全部品牌索引', link: '/brands/' },
          { text: 'TA-01 光年梯档案', link: '/brands/guangnianti' },
          { text: 'TA-02 极连云档案', link: '/brands/jilianyun' },
          { text: 'TA-03 快狸档案', link: '/brands/kuaili' },
          { text: 'TA-04 速界档案', link: '/brands/sujie' },
          { text: 'TA-05 边缘节点档案', link: '/brands/bianyuanjiedian' },
          { text: 'TA-06 可信云档案', link: '/brands/kexinyun' },
          { text: '套餐价格对比总表', link: '/brands/packages' },
          { text: '品牌横向比较中心', link: '/comparison/' }
        ]
      },
      {
        text: '深度测评',
        items: [
          { text: '测评与观察总览', link: '/reviews/' },
          { text: '套餐结构深度拆解', link: '/reviews/package-analysis' },
          { text: '长期使用与维护观察', link: '/reviews/long-term-observation' },
          { text: '品牌横向对比专题', link: '/comparison/' }
        ]
      },
      {
        text: '线路图鉴',
        items: [
          { text: '线路知识图鉴总览', link: '/routes/' },
          { text: '中转与直连区别', link: '/routes/transit-vs-direct' },
          { text: 'BGP 多线线路详解', link: '/routes/bgp' },
          { text: '直连线路技术说明', link: '/routes/direct' },
          { text: 'IEPL 专线详解', link: '/routes/iepl' },
          { text: 'IPLC 与 IEPL 区别', link: '/routes/iplc' }
        ]
      },
      {
        text: '客户端指南',
        items: [
          { text: '全平台客户端总览', link: '/clients/' },
          { text: 'Windows 梯子客户端', link: '/clients/windows' },
          { text: 'macOS 梯子客户端', link: '/clients/macos' },
          { text: 'Android 安卓梯子客户端', link: '/clients/android' },
          { text: 'iOS 苹果梯子客户端', link: '/clients/ios' },
          { text: 'Linux 梯子客户端', link: '/clients/linux' },
          { text: 'Clash Verge Rev 教程', link: '/clients/clash-verge-rev' },
          { text: 'V2RayN 教程', link: '/clients/v2rayn' },
          { text: 'Shadowrocket 小火箭教程', link: '/clients/shadowrocket' },
          { text: 'sing-box 通用教程', link: '/clients/sing-box' }
        ]
      },
      {
        text: '使用手册',
        items: [
          { text: '新手入门总览', link: '/guides/' },
          { text: '好用梯子怎么选', link: '/guides/how-to-choose' },
          { text: '梯子怎么买与避坑', link: '/guides/how-to-buy' },
          { text: '月付、年付、不限时对比', link: '/guides/monthly-vs-annual' },
          { text: '订阅导入全流程', link: '/guides/subscription-import' },
          { text: '常见问题与故障索引', link: '/faq/' }
        ]
      },
      {
        text: '网络知识',
        items: [
          { text: '网络协议与基础总览', link: '/knowledge/' },
          { text: '原生 IP、家宽 IP 与住宅 IP', link: '/knowledge/ip-types' },
          { text: '节点倍率与流量计算', link: '/knowledge/node-multiplier' },
          { text: '梯子与 VPN 的区别', link: '/knowledge/tizi-vs-vpn' },
          { text: 'SS 与 SSR 协议区别', link: '/protocols/ss-vs-ssr' },
          { text: 'V2Ray 与 Trojan 区别', link: '/protocols/v2ray-vs-trojan' },
          { text: 'VLESS 与 VMess 区别', link: '/protocols/vless-vs-vmess' },
          { text: 'Hysteria2 协议详解', link: '/protocols/hysteria2' },
          { text: 'TUIC 协议详解', link: '/protocols/tuic' }
        ]
      }
    ],
    sidebar: {
      '/ranking/': [
        {
          text: '梯子排行榜',
          items: [
            { text: '2026—2027 梯子推荐总榜', link: '/ranking/2026-2027-best' },
            { text: '2026 梯子推荐指南', link: '/ranking/2026-tizi' },
            { text: '2027 梯子推荐前瞻', link: '/ranking/2027-tizi' },
            { text: '稳定梯子推荐', link: '/ranking/stable' },
            { text: '高速梯子推荐', link: '/ranking/fast' },
            { text: '便宜梯子推荐', link: '/ranking/budget' },
            { text: '性价比梯子推荐', link: '/ranking/value' }
          ]
        }
      ],
      '/brands/': [
        {
          text: '品牌档案库',
          items: [
            { text: '全部品牌档案索引', link: '/brands/' },
            { text: 'TA-01 光年梯', link: '/brands/guangnianti' },
            { text: 'TA-02 极连云', link: '/brands/jilianyun' },
            { text: 'TA-03 快狸', link: '/brands/kuaili' },
            { text: 'TA-04 速界', link: '/brands/sujie' },
            { text: 'TA-05 边缘节点', link: '/brands/bianyuanjiedian' },
            { text: 'TA-06 可信云', link: '/brands/kexinyun' },
            { text: '全品牌套餐价格档案', link: '/brands/packages' }
          ]
        }
      ],
      '/comparison/': [
        {
          text: '品牌横向对比',
          items: [
            { text: '对比专题索引', link: '/comparison/' },
            { text: '光年梯 vs 极连云', link: '/comparison/guangnianti-vs-jilianyun' },
            { text: '快狸 vs 速界', link: '/comparison/kuaili-vs-sujie' },
            { text: '光年梯 vs 快狸', link: '/comparison/guangnianti-vs-kuaili' },
            { text: '极连云 vs 可信云', link: '/comparison/jilianyun-vs-kexinyun' },
            { text: '速界 vs 可信云', link: '/comparison/sujie-vs-kexinyun' },
            { text: '边缘节点 vs 常规月付品牌', link: '/comparison/bianyuanjiedian-vs-monthly' },
            { text: '百元内年付 vs 不限时流量包', link: '/comparison/annual-vs-onetime' },
            { text: '1T 大流量月付横向对比', link: '/comparison/1t-high-traffic' }
          ]
        }
      ],
      '/reviews/': [
        {
          text: '深度测评与观察',
          items: [
            { text: '深度测评总览', link: '/reviews/' },
            { text: '套餐结构与单 GB 成本拆解', link: '/reviews/package-analysis' },
            { text: '长期稳定性与维护观察', link: '/reviews/long-term-observation' }
          ]
        }
      ],
      '/routes/': [
        {
          text: '线路技术图鉴',
          items: [
            { text: '线路图鉴总览', link: '/routes/' },
            { text: '中转梯子与直连梯子区别', link: '/routes/transit-vs-direct' },
            { text: 'BGP 梯子线路详解', link: '/routes/bgp' },
            { text: '直连线路原理与局限', link: '/routes/direct' },
            { text: 'IEPL 专线原理与特点', link: '/routes/iepl' },
            { text: 'IPLC 与 IEPL 区别详解', link: '/routes/iplc' },
            { text: '中转线路工作机制', link: '/routes/transit' },
            { text: '三网优化与 CN2 GIA 科普', link: '/routes/cn2-gia' },
            { text: '跨境出口拥塞与晚高峰机制', link: '/routes/congestion-analysis' },
            { text: '多线入口与容灾切换原理', link: '/routes/multi-entry-failover' },
            { text: '节点地区选择与物理延迟', link: '/routes/region-latency' }
          ]
        }
      ],
      '/protocols/': [
        {
          text: '代理协议图鉴',
          items: [
            { text: '协议体系总览', link: '/protocols/' },
            { text: 'SS 与 SSR 区别', link: '/protocols/ss-vs-ssr' },
            { text: 'V2Ray 与 Trojan 区别', link: '/protocols/v2ray-vs-trojan' },
            { text: 'VLESS 与 VMess 区别', link: '/protocols/vless-vs-vmess' },
            { text: 'Hysteria2 协议介绍', link: '/protocols/hysteria2' },
            { text: 'TUIC 协议介绍', link: '/protocols/tuic' },
            { text: 'Shadowsocks 2022 演进', link: '/protocols/shadowsocks-2022' },
            { text: 'Trojan 协议与 TLS 伪装', link: '/protocols/trojan' },
            { text: 'XTLS-Reality 技术解析', link: '/protocols/reality' },
            { text: 'TCP 与 UDP/QUIC 协议选择', link: '/protocols/tcp-vs-quic' },
            { text: '客户端与协议兼容性矩阵', link: '/protocols/compatibility-matrix' }
          ]
        }
      ],
      '/clients/': [
        {
          text: '平台入口',
          items: [
            { text: '全平台客户端总览', link: '/clients/' },
            { text: 'Windows 梯子指南', link: '/clients/windows' },
            { text: 'macOS 梯子指南', link: '/clients/macos' },
            { text: 'Android 安卓梯子指南', link: '/clients/android' },
            { text: 'iOS 苹果梯子指南', link: '/clients/ios' },
            { text: 'Linux 梯子指南', link: '/clients/linux' }
          ]
        },
        {
          text: '主流客户端教程',
          items: [
            { text: 'Clash 生态与停更迁移指南', link: '/clients/clash' },
            { text: 'Clash Verge Rev 完整教程', link: '/clients/clash-verge-rev' },
            { text: 'V2RayN 订阅与配置教程', link: '/clients/v2rayn' },
            { text: 'v2rayNG 安卓使用教程', link: '/clients/v2rayng' },
            { text: 'FlClash 跨平台使用教程', link: '/clients/flclash' },
            { text: 'Shadowrocket 小火箭教程', link: '/clients/shadowrocket' },
            { text: 'Quantumult X 使用指南', link: '/clients/quantumult-x' },
            { text: 'Stash 苹果生态教程', link: '/clients/stash' },
            { text: 'sing-box 通用配置教程', link: '/clients/sing-box' },
            { text: 'Mihomo Linux 命令行教程', link: '/clients/mihomo-linux' }
          ]
        }
      ],
      '/guides/': [
        {
          text: '梯子选购与使用手册',
          items: [
            { text: '新手使用手册总览', link: '/guides/' },
            { text: '好用梯子怎么选', link: '/guides/how-to-choose' },
            { text: '梯子怎么买与验货步骤', link: '/guides/how-to-buy' },
            { text: '月付、年付、不限时怎么选', link: '/guides/monthly-vs-annual' },
            { text: '梯子订阅怎么导入', link: '/guides/subscription-import' },
            { text: '分流规则与 TUN 模式配置', link: '/guides/routing-and-tun' },
            { text: '双梯子主备冗余搭建方案', link: '/guides/dual-backup-strategy' }
          ]
        }
      ],
      '/knowledge/': [
        {
          text: '网络基础知识库',
          items: [
            { text: '网络知识索引', link: '/knowledge/' },
            { text: '原生 IP、家宽 IP 与住宅 IP 区别', link: '/knowledge/ip-types' },
            { text: '节点倍率与全节点 1 倍倍率解释', link: '/knowledge/node-multiplier' },
            { text: '梯子和 VPN 有什么区别', link: '/knowledge/tizi-vs-vpn' },
            { text: 'DNS 泄漏与防污染原理', link: '/knowledge/dns-leak' },
            { text: '编辑原则与核实方法论', link: '/knowledge/editorial-policy' }
          ]
        }
      ],
      '/faq/': [
        {
          text: '高频问题与故障排查',
          items: [
            { text: '常见问题总索引', link: '/faq/' },
            { text: '梯子晚高峰为什么会卡', link: '/faq/peak-hour-slow' },
            { text: '梯子节点连接失败怎么办', link: '/faq/connection-failed' },
            { text: '梯子订阅失效怎么办', link: '/faq/subscription-failed' },
            { text: '梯子可以同时在手机和电脑使用吗', link: '/faq/multi-device' },
            { text: '系统时间不同步导致无法连接', link: '/faq/system-time-sync' }
          ]
        }
      ]
    }
  }
});
