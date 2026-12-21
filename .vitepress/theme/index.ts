import type { Theme } from 'vitepress';
import Layout from './Layout.vue';
import RankingLedger from './components/RankingLedger.vue';
import BrandArchiveMap from './components/BrandArchiveMap.vue';
import RouteTopography from './components/RouteTopography.vue';
import ClientAtlas from './components/ClientAtlas.vue';
import PackageCompareBoard from './components/PackageCompareBoard.vue';
import BrandDossierView from './components/BrandDossierView.vue';
import './styles/terrain-atlas.css';

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('RankingLedger', RankingLedger);
    app.component('BrandArchiveMap', BrandArchiveMap);
    app.component('RouteTopography', RouteTopography);
    app.component('ClientAtlas', ClientAtlas);
    app.component('PackageCompareBoard', PackageCompareBoard);
    app.component('BrandDossierView', BrandDossierView);
  }
} satisfies Theme;
