import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryGrid } from '@/components/acervo/entry-card'
import { JsonLd } from '@/components/acervo/json-ld'
import { PageShell } from '@/components/acervo/page-shell'
import { SECTIONS, entriesByLanguage, getSectionBySlug, sectionPath } from '@/lib/acervo'
import { collectionJsonLd, pageMetadata } from '@/lib/seo'

export const dynamicParams = false

const HTML_LANG = { pt: 'pt-BR', en: 'en', es: 'es' } as const

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ slug: section.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const section = getSectionBySlug(slug)
  if (!section) return {}
  return {
    ...pageMetadata({
      title: section.title,
      description: section.description,
      path: sectionPath(section.slug),
      locale: section.locale,
    }),
    alternates: {
      canonical: sectionPath(section.slug),
      languages: Object.fromEntries(SECTIONS.map((s) => [HTML_LANG[s.language], sectionPath(s.slug)])),
    },
  }
}

export default async function SectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const section = getSectionBySlug(slug)
  if (!section) notFound()

  const entries = entriesByLanguage(section.language)
  const path = sectionPath(section.slug)
  const anchor = section.language === 'en' ? '#section-english' : section.language === 'es' ? '#section-espanol' : ''

  return (
    <PageShell
      lang={HTML_LANG[section.language]}
      eyebrow={`${section.eyebrow} · ${section.entriesLabel(entries.length)}`}
      title={section.title}
      description={section.description}
      breadcrumbs={[
        { label: 'Índice', href: '/indice' },
        { label: section.title, href: path },
      ]}
      interactiveHref={`/?idioma=${section.language}${anchor}`}
    >
      <JsonLd
        data={collectionJsonLd({
          name: section.title,
          description: section.description,
          path,
          entries,
          inLanguage: HTML_LANG[section.language],
        })}
      />
      <EntryGrid entries={entries} emptyMessage="—" />
    </PageShell>
  )
}
