import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EntryGrid } from '@/components/acervo/entry-card'
import { JsonLd } from '@/components/acervo/json-ld'
import { MarkdownBody } from '@/components/acervo/markdown-body'
import { PageShell } from '@/components/acervo/page-shell'
import {
  ENTRIES,
  LANGUAGE_LABELS,
  SITE_NAME,
  absoluteUrl,
  axisPath,
  categoryPath,
  entriesByCategory,
  entryPath,
  getEntryById,
} from '@/lib/acervo'
import { pageMetadata } from '@/lib/seo'

export const dynamicParams = false

const HTML_LANG = { pt: 'pt-BR', en: 'en', es: 'es' } as const
const OG_LOCALE = { pt: 'pt_BR', en: 'en_US', es: 'es_ES' } as const

export function generateStaticParams() {
  return ENTRIES.map((entry) => ({ slug: entry.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const entry = getEntryById(slug)
  if (!entry) return {}
  return {
    ...pageMetadata({
      title: `${entry.title} — ${entry.author}`,
      description: entry.summary,
      path: entryPath(entry.id),
      locale: OG_LOCALE[entry.language],
      type: 'article',
    }),
    keywords: [entry.category, ...entry.axes, entry.author, 'feminismo marxista'],
  }
}

export default async function EntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const entry = getEntryById(slug)
  if (!entry) notFound()

  const related = entriesByCategory(entry.category).filter((e) => e.id !== entry.id)

  return (
    <PageShell
      lang={HTML_LANG[entry.language]}
      eyebrow={`${entry.category} · ${LANGUAGE_LABELS[entry.language]} · ${entry.year}`}
      title={entry.title}
      description={entry.summary}
      breadcrumbs={[
        { label: entry.category, href: categoryPath(entry.category) },
        { label: entry.title, href: entryPath(entry.id) },
      ]}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': entry.category === 'Glossário' ? 'DefinedTerm' : 'Article',
          headline: entry.title,
          name: entry.title,
          description: entry.summary,
          url: absoluteUrl(entryPath(entry.id)),
          inLanguage: HTML_LANG[entry.language],
          author: entry.author.split(/\s*(?:&|,)\s*/).map((name) => ({ '@type': 'Person', name })),
          datePublished: String(entry.year),
          genre: entry.category,
          keywords: entry.axes.join(', '),
          ...(entry.translator ? { translator: { '@type': 'Organization', name: entry.translator } } : {}),
          publisher: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
        }}
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <article className="flex flex-col gap-6 lg:col-span-8">
          <p className="text-sm font-semibold">
            {entry.author}
            {entry.translator ? <span className="font-normal text-muted-foreground"> · {entry.translator}</span> : null}
          </p>
          <MarkdownBody source={entry.body} />
        </article>

        <aside lang="pt-BR" className="flex flex-col gap-4 lg:col-span-4">
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-foreground bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Eixos temáticos</h2>
            <ul className="flex flex-wrap gap-2">
              {entry.axes.map((axis) => (
                <li key={axis}>
                  <Link
                    href={axisPath(axis)}
                    className="inline-block rounded-lg border border-foreground/30 bg-background px-2.5 py-1 text-xs font-medium transition hover:border-primary"
                  >
                    {axis}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={categoryPath(entry.category)} className="text-sm font-semibold underline underline-offset-4">
              Mais em {entry.category}
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section lang="pt-BR" aria-labelledby="relacionadas-heading" className="flex flex-col gap-5 border-t-2 border-foreground pt-8">
          <h2 id="relacionadas-heading" className="font-serif text-2xl font-bold">
            Também em {entry.category}
          </h2>
          <EntryGrid entries={related} emptyMessage="" />
        </section>
      ) : null}
    </PageShell>
  )
}
