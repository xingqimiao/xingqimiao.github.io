import globalConfig from '@/data/global_config.json'
import { getArticleHref } from '@/lib/articleRoute'

const BASE_URL = String(globalConfig.website_url || 'https://kiramyao.com').replace(/\/+$/, '')

/** "2026" -> "2026-01-01", "2026.08.10" -> "2026-08-10"; invalid -> undefined */
export function toIsoDate(value: string | undefined): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  if (/^\d{4}$/.test(trimmed)) return `${trimmed}-01-01`
  const parsed = new Date(trimmed.replaceAll('.', '-'))
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString().slice(0, 10)
}

const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${BASE_URL}/#organization`,
  name: 'KiraMyao Equal',
  url: BASE_URL,
  logo: `${BASE_URL}/pic/logo/Logo.png`,
  sameAs: [String(globalConfig.twitter_url || 'https://x.com/kiraequal')],
} as const

/** Homepage graph: Organization + WebSite. */
export function siteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION,
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: BASE_URL,
        name: 'KiraMyao Equal',
        inLanguage: 'zh-CN',
        publisher: { '@id': `${BASE_URL}/#organization` },
      },
    ],
  }
}

const TYPE_TO_SCHEMA: Record<string, string> = {
  stories: 'Article',
  blog: 'BlogPosting',
  report: 'Report',
  documents: 'Article',
}

export type JsonLdArticle = {
  type: string
  slug: string
  title: string
  description?: string
  cover?: string
  date?: string
  keywords?: readonly string[]
  /** English title, present when an English translation of the body exists. */
  alternateTitle?: string
}

/** Article/Report/BlogPosting schema for article pages. */
export function articleJsonLd(article: JsonLdArticle) {
  const pageUrl = `${BASE_URL}${getArticleHref(article.type, article.slug)}`
  const datePublished = toIsoDate(article.date)
  const hasTranslation = Boolean(article.alternateTitle?.trim())
  return {
    '@context': 'https://schema.org',
    '@type': TYPE_TO_SCHEMA[article.type] ?? 'Article',
    headline: article.title,
    alternateName: hasTranslation ? article.alternateTitle : undefined,
    description: article.description?.trim() || undefined,
    keywords: article.keywords && article.keywords.length > 0 ? article.keywords : undefined,
    image: article.cover ? `${BASE_URL}${article.cover}` : undefined,
    datePublished: datePublished ?? undefined,
    dateModified: datePublished ?? undefined,
    inLanguage: hasTranslation ? ['zh-CN', 'en'] : 'zh-CN',
    author: { '@type': 'Organization', name: 'KiraMyao Equal', url: BASE_URL },
    publisher: { '@id': `${BASE_URL}/#organization` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
  }
}

export type CollectionItem = {
  title: string
  path: string
}

export type CollectionParams = {
  name: string
  description: string
  path: string
  items: readonly CollectionItem[]
}

/** CollectionPage and ItemList schema for index/list pages. */
export function collectionJsonLd({ name, description, path, items }: CollectionParams) {
  const pageUrl = `${BASE_URL}${path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': pageUrl,
    url: pageUrl,
    name,
    description,
    inLanguage: 'zh-CN',
    publisher: { '@id': `${BASE_URL}/#organization` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: `${BASE_URL}${item.path}`,
      })),
    },
  }
}

export type StaticPageParams = {
  title: string
  description: string
  path: string
}

/** WebPage (with breadcrumb) schema for static pages: about / action / join /
 * privacy / stories policy / list pages without a collection schema. */
export function pageJsonLd({ title, description, path }: StaticPageParams) {
  const pageUrl = `${BASE_URL}${path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': pageUrl,
    url: pageUrl,
    name: title,
    description,
    inLanguage: 'zh-CN',
    publisher: { '@id': `${BASE_URL}/#organization` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: title, item: pageUrl },
      ],
    },
  }
}
