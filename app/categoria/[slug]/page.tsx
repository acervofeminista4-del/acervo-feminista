import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryGrid } from '@/components/acervo/entry-card'
import { JsonLd } from '@/components/acervo/json-ld'
import { PageShell } from '@/components/acervo/page-shell'
import { CATEGORIES, categoryPath, entriesByCategory, getCategoryBySlug, slugify } from '@/lib/acervo'
import { collectionJsonLd, pageMetadata } from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: slugify(category.name) }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const category = getCategoryBySlug(slug)
  if (!category) return {}
  return pageMetadata({
    title: category.name,
    description: category.description,
    path: categoryPath(category.name),
    noIndex: entriesByCategory(category.name).length === 0,
  })
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = getCategoryBySlug(slug)
  if (!category) notFound()

  const entries = entriesByCategory(category.name)
  const path = categoryPath(category.name)

  return (
    <PageShell
      eyebrow={`Categoria · ${entries.length} ${entries.length === 1 ? 'entrada' : 'entradas'}`}
      title={category.name}
      description={category.description}
      breadcrumbs={[
        { label: 'Índice', href: '/indice' },
        { label: category.name, href: path },
      ]}
      interactiveHref={`/?categoria=${slug}`}
    >
      <JsonLd data={collectionJsonLd({ name: category.name, description: category.description, path, entries })} />
      <section aria-labelledby="entradas-heading" className="flex flex-col gap-5">
        <h2 id="entradas-heading" className="font-serif text-2xl font-bold">
          Entradas em {category.name}
        </h2>
        <EntryGrid entries={entries} emptyMessage="Ainda não há entradas indexadas nesta categoria." />
      </section>
    </PageShell>
  )
}
