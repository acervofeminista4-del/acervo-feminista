import type { Metadata } from 'next'
import { type Entry, SITE_NAME, absoluteUrl, entryPath } from './acervo'

export function pageMetadata({
  title,
  description,
  path,
  locale = 'pt_BR',
  type = 'website',
  noIndex = false,
}: {
  title: string
  description: string
  path: string
  locale?: string
  type?: 'website' | 'article'
  noIndex?: boolean
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: path,
      siteName: SITE_NAME,
      locale,
      type,
      images: [{ url: '/images/selo-acervo.png', alt: SITE_NAME }],
    },
    twitter: { card: 'summary', title: `${title} | ${SITE_NAME}`, description },
  }
}

export function collectionJsonLd({
  name,
  description,
  path,
  entries,
  inLanguage = 'pt-BR',
}: {
  name: string
  description: string
  path: string
  entries: Entry[]
  inLanguage?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absoluteUrl(path),
    inLanguage,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(entryPath(entry.id)),
        name: entry.title,
      })),
    },
  }
}
