import Link from 'next/link'
import { PageShell } from '@/components/acervo/page-shell'
import {
  CATEGORIES,
  SECTIONS,
  THEMATIC_AXES,
  axisPath,
  categoryPath,
  entriesByAxis,
  entriesByCategory,
  entriesByLanguage,
  entryPath,
  sectionPath,
} from '@/lib/acervo'
import { pageMetadata } from '@/lib/seo'

const DESCRIPTION =
  'Índice completo do Acervo Feminista: todas as categorias, eixos temáticos, seções por idioma e entradas do repositório enciclopédico feminista marxista.'

export const metadata = pageMetadata({ title: 'Índice do acervo', description: DESCRIPTION, path: '/indice' })

export default function IndexPage() {
  return (
    <PageShell
      eyebrow="Mapa do repositório"
      title="Índice do acervo"
      description={DESCRIPTION}
      breadcrumbs={[{ label: 'Índice', href: '/indice' }]}
      interactiveHref="/"
    >
      <section aria-labelledby="categorias-heading" className="flex flex-col gap-6">
        <h2 id="categorias-heading" className="font-serif text-3xl font-bold">
          Categorias
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {CATEGORIES.map((category) => {
            const entries = entriesByCategory(category.name)
            return (
              <div key={category.name} className="flex flex-col gap-3 rounded-2xl border-2 border-foreground bg-card p-5">
                <h3 className="font-serif text-xl font-bold">
                  <Link href={categoryPath(category.name)} className="hover:underline hover:underline-offset-4">
                    {category.name}
                  </Link>
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{category.description}</p>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {entries.map((entry) => (
                    <li key={entry.id} lang={entry.language}>
                      <Link href={entryPath(entry.id)} className="underline decoration-primary/60 underline-offset-4 hover:decoration-primary">
                        {entry.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="eixos-heading" className="flex flex-col gap-5">
        <h2 id="eixos-heading" className="font-serif text-3xl font-bold">
          Eixos temáticos
        </h2>
        <ul className="flex flex-wrap gap-2">
          {THEMATIC_AXES.filter((axis) => entriesByAxis(axis).length > 0).map((axis) => (
            <li key={axis}>
              <Link
                href={axisPath(axis)}
                className="inline-block rounded-lg border border-foreground/30 bg-background px-3 py-1.5 text-sm font-medium transition hover:border-primary"
              >
                {axis} <span className="text-muted-foreground">({entriesByAxis(axis).length})</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="idiomas-heading" className="flex flex-col gap-5">
        <h2 id="idiomas-heading" className="font-serif text-3xl font-bold">
          Seções por idioma
        </h2>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SECTIONS.map((section) => (
            <li key={section.slug}>
              <Link
                href={sectionPath(section.slug)}
                className="flex flex-col gap-1 rounded-2xl border-2 border-foreground bg-background p-5 shadow-[4px_4px_0px_var(--foreground)] transition hover:shadow-[6px_6px_0px_var(--primary)]"
              >
                <span className="font-serif text-xl font-bold">{section.title}</span>
                <span className="text-sm text-muted-foreground">
                  {section.entriesLabel(entriesByLanguage(section.language).length)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  )
}
