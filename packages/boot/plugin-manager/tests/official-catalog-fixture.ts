/** Synthetic Official on-demand entry for the plugin-manager specs: no shipped release member uses the venue. */
import type { OfficialBundleCatalogEntry } from '@deepseek-ai/dsh-official-bundles'

/** One catalog entry exercising the Official install, detail, and platform-admission paths. */
export const OFFICIAL_CATALOG_FIXTURE: OfficialBundleCatalogEntry = {
  packageName: '@fixture/official-bundle',
  meta: {
    title: { de: 'Offizielles Bundle', en: 'Official bundle', es: 'Paquete oficial', fr: 'Bundle officiel', ja: '公式バンドル', pt: 'Pacote oficial', ru: 'Официальный пакет', zh: '官方组合包' },
    description: { de: 'Testbeschreibung', en: 'Fixture description', es: 'Descripción de prueba', fr: 'Description de test', ja: 'テスト説明', pt: 'Descrição de teste', ru: 'Тестовое описание', zh: '测试描述' },
    icon: 'data:image/svg+xml;base64,PHN2Zy8+',
  },
}
