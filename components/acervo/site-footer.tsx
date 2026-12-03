import Link from 'next/link'
import {
  CATEGORIES,
  SECTIONS,
  THEMATIC_AXES,
  axisPath,
  categoryPath,
  entriesByAxis,
  sectionPath,
} from '@/lib/acervo'

export function SiteFooter() {
  const axesWithEntries = THEMATIC_AXES.filter((axis) => entriesByAxis(axis).length > 0)

  return (
    <footer className="mt-16 border-t-2 border-primary bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="flex flex-col gap-2">
          <span className="font-serif text-xl font-bold">Acervo Feminista</span>
          <p className="leading-relaxed text-background/70">
            Repositório enciclopédico aberto na tradição feminista marxista.
          </p>
          <Link href="/" className="text-accent underline underline-offset-4 hover:text-background">
            Abrir o catálogo interativo
          </Link>
        </div>
        <FooterList title="Categorias" items={CATEGORIES.map((c) => ({ href: categoryPath(c.name), label: c.name }))} />
        <FooterList title="Eixos temáticos" items={axesWithEntries.map((a) => ({ href: axisPath(a), label: a }))} />
        <FooterList
          title="Seções por idioma"
          items={[
            ...SECTIONS.map((s) => ({ href: sectionPath(s.slug), label: s.title })),
            { href: '/indice', label: 'Índice completo' },
          ]}
        />
      </div>
    </footer>
  )
}

function FooterList({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title} className="flex flex-col gap-2">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-accent">{title}</h2>
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="text-background/80 transition hover:text-accent">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
