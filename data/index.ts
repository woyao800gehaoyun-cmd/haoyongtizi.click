import type {
  BrandRecord,
  PackageRecord,
  RankingBoardData,
  RankingEntry,
  ClientRecord,
  KeywordRecord
} from './types';

import packagesJson from './packages/packages.json';
import rankingsJson from './rankings/rankings.json';
import clientsJson from './clients/clients.json';
import keywordsJson from './keywords/keywords.json';

// 动态读取 data/brands/*.json（自动排除 _template.json），支持后续无上限扩展品牌数量
const brandModules = import.meta.glob('./brands/*.json', { eager: true, import: 'default' }) as Record<
  string,
  BrandRecord
>;

export const brands: BrandRecord[] = Object.entries(brandModules)
  .filter(([filePath]) => !filePath.endsWith('_template.json'))
  .map(([, record]) => record)
  .filter((b) => b && b.status !== 'archived')
  .sort((a, b) => a.archiveCode.localeCompare(b.archiveCode));

export const packages: PackageRecord[] = (packagesJson.items as PackageRecord[]).filter(
  (p) => p.status === 'active'
);

export const rankingBoard: RankingBoardData = rankingsJson as RankingBoardData;
export const clients: ClientRecord[] = clientsJson.items as ClientRecord[];
export const keywords: KeywordRecord[] = keywordsJson.items as KeywordRecord[];

export interface HydratedBrand extends BrandRecord {
  rank: number | null;
  editorialBadge: string;
  positioning: string;
  recommendReason: string;
  brandPackages: PackageRecord[];
  minMonthlyPrice: number | null;
  maxMonthlyTraffic: number | null;
  hasAnnual: boolean;
  hasOnetime: boolean;
}

const rankingByBrandId = new Map<string, RankingEntry>(
  rankingBoard.entries.map((entry) => [entry.brandId, entry])
);

export const hydratedBrands: HydratedBrand[] = brands.map((brand) => {
  const rankEntry = rankingByBrandId.get(brand.id);
  const brandPackages = packages.filter((pkg) => pkg.brandId === brand.id);
  const monthlyPkgs = brandPackages.filter((pkg) => pkg.billingCycle === 'monthly');
  const minMonthlyPrice = monthlyPkgs.length
    ? Math.min(...monthlyPkgs.map((p) => p.priceCny))
    : null;
  const maxMonthlyTraffic = monthlyPkgs.length
    ? Math.max(...monthlyPkgs.map((p) => p.trafficGb ?? 0)) || null
    : null;

  return {
    ...brand,
    rank: rankEntry?.rank ?? null,
    editorialBadge: rankEntry?.editorialBadge ?? '档案收录',
    positioning: rankEntry?.positioning ?? brand.tagline,
    recommendReason: rankEntry?.recommendReason ?? brand.description,
    brandPackages,
    minMonthlyPrice,
    maxMonthlyTraffic,
    hasAnnual: brandPackages.some((p) => p.billingCycle === 'annual'),
    hasOnetime: brandPackages.some((p) => p.billingCycle === 'onetime')
  };
});

export const rankedBrands: HydratedBrand[] = [...hydratedBrands]
  .filter((b) => b.rank !== null)
  .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));

export function getBrandBySlug(slug: string): HydratedBrand | undefined {
  return hydratedBrands.find((b) => b.slug === slug);
}

export function getPackagesByBrandSlug(slug: string): PackageRecord[] {
  return packages.filter((p) => p.brandSlug === slug);
}
