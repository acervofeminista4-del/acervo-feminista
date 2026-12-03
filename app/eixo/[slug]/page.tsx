import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryGrid } from '@/components/acervo/entry-card'
import { JsonLd } from '@/components/acervo/json-ld'
import { PageShell } from '@/components/acervo/page-shell'
import { THEMATIC_AXES, axisPath, entriesByAxis, getAxisBySlug, slugify } from '@/lib/acervo'
import { collectionJsonLd, pageMetadata } from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return THEMATIC_AXES.map((axis) => ({ slug: slugify(axis) }))
}

function describeAxis(axis: string) {
  return `Textos, traduções, verbetes e críticas internas do Acervo Feminista sobre o eixo temático ${axis}, na tradição feminista marxista.`
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const axis = getAxisBySlug(slug)
  if (!axis) return {}
  return pageMetadata({
    title: `Eixo temático: ${axis}`,
    description: describeAxis(axis),
    path: axisPath(axis),
    noIndex: entriesByAxis(axis).length === 0,
  })
}

export default async function AxisPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const axis = getAxisBySlug(slug)
  if (!axis) notFound()

  const entries = entriesByAxis(axis)
  const path = axisPath(axis)
  const description = describeAxis(axis)

  return (
    <PageShell
      eyebrow={`Eixo temático · ${entries.length} ${entries.length === 1 ? 'entrada' : 'entradas'}`}
      title={axis}
      description={description}
      breadcrumbs={[
        { label: 'Índice', href: '/indice' },
        { label: axis, href: path },
      ]}
      interactiveHref={`/?eixo=${slug}`}
    >
      <JsonLd data={collectionJsonLd({ name: axis, description, path, entries })} />
      <section aria-labelledby="entradas-heading" className="flex flex-col gap-5">
        <h2 id="entradas-heading" className="font-serif text-2xl font-bold">
          Entradas sobre {axis}
        </h2>
        <EntryGrid entries={entries} emptyMessage="Ainda não há entradas indexadas neste eixo temático." />
      </section>
    </PageShell>
  )
}
