import { describe, expect, it } from 'vitest'
import { docsPages, type DocsLocale, type DocsPage } from './docs-publication.ts'

function publishedPage(locale: DocsLocale, route: string): DocsPage {
  const page = docsPages.find(candidate => candidate.locale === locale && candidate.route === route)
  if (page === undefined) throw new Error(`No ${locale} page is published at ${route}.`)
  return page
}

describe('concept reference pages', () => {
  it.each<[string, string, string, string, number]>([
    ['docs/architecture.md', 'reference/index.md', '架构', 'Architecture', 0],
    ['docs/capability-seams.md', 'reference/capability-seams.md', '能力服务', 'Capability services', 2],
    ['docs/agent-lifecycle.md', 'reference/agent-lifecycle.md', 'Agent 生命周期', 'Agent lifecycle', 3],
    ['docs/tool-execution-pipeline.md', 'reference/tool-execution-pipeline.md', 'Tool 执行', 'Tool execution', 4],
    ['docs/api-gateway.md', 'reference/api-gateway.md', 'API Gateway', 'API Gateway', 5],
  ])('projects %s into both locale route trees', (source, route, rootLabel, enLabel, order) => {
    expect(publishedPage('root', route)).toMatchObject({
      contentLocale: 'zh-CN',
      source: source.replace(/\.md$/, '.zh.md'),
      label: rootLabel,
      sidebar: 'zh-reference',
      section: '概念',
      order,
    })
    expect(publishedPage('en', `en/${route}`)).toMatchObject({
      contentLocale: 'en-US',
      source,
      label: enLabel,
      sidebar: 'en-reference',
      section: 'Concepts',
      order,
    })
  })
})
