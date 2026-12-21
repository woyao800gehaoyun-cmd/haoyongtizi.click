export type VerificationStatus = 'verified' | 'partial' | 'pending';
export type BillingCycle = 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'onetime';

export interface SourceRecord {
  label: string;
  url?: string;
  note: string;
  checkedAt: string;
}

export interface BrandFaqItem {
  q: string;
  a: string;
}

export interface BrandRecord {
  id: string;
  archiveCode: string;
  name: string;
  slug: string;
  status: 'active' | 'paused' | 'archived';
  featured: boolean;
  tagline: string;
  description: string;
  highlights: string[];
  officialUrl: string;
  registerUrl: string;
  promotionCode: string;
  promotionNote: string;
  routeTypes: string[];
  protocols: string[];
  regions: string[];
  ipTypes: string[];
  clients: string[];
  platforms: string[];
  trafficRule: string;
  multiplierRule: string;
  deviceLimit: string;
  refundPolicy: string;
  suitableFor: string[];
  pros: string[];
  cons: string[];
  faq: BrandFaqItem[];
  lastVerified: string;
  sources: SourceRecord[];
  verificationStatus: VerificationStatus;
}

export interface PackageRecord {
  id: string;
  brandId: string;
  brandSlug: string;
  name: string;
  billingCycle: BillingCycle;
  priceCny: number;
  trafficGb: number | null;
  trafficNote: string;
  multiplier: string;
  deviceLimit: string;
  speedLimit: string;
  routeTypes: string[];
  featured?: boolean;
  status: 'active' | 'discontinued';
  lastVerified: string;
  source: string;
}

export interface RankingEntry {
  rank: number;
  brandId: string;
  brandSlug: string;
  editorialBadge: string;
  positioning: string;
  recommendReason: string;
  updatedAt: string;
}

export interface RankingBoardData {
  schemaVersion: string;
  cycle: string;
  updatedAt: string;
  methodology: string;
  entries: RankingEntry[];
}

export interface ClientRecord {
  id: string;
  name: string;
  slug: string;
  platforms: string[];
  core: string;
  protocols: string[];
  maintenanceStatus: 'active' | 'archived' | 'commercial';
  maintenanceNote: string;
  difficulty: '新手友好' | '中等' | '进阶';
  summary: string;
  guideUrl: string;
  lastVerified: string;
}

export interface KeywordRecord {
  keyword: string;
  searchIntent: 'informational' | 'commercial' | 'transactional' | 'navigational';
  targetUrl: string;
  category: string;
  relatedKeywords: string[];
  contentType: 'ranking' | 'brand' | 'comparison' | 'route' | 'protocol' | 'client' | 'guide' | 'knowledge' | 'faq';
  priority: 'P0' | 'P1' | 'P2';
  publishStatus: 'published' | 'planned';
  indexStatus: 'pending_submission' | 'submitted' | 'indexed';
  lastUpdated: string;
}
