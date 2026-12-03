import Link from 'next/link'
import { CATEGORIES, SECTIONS, categoryPath, sectionPath } from '@/lib/acervo'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-primary bg-foreground text-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-3">
            <img
              src="/images/selo-acervo.png"
              alt=""
              width={44}
              height={44}
              className="size-10 rounded-full border-2 border-primary object-cover transition-transform group-hover:rotate-12"
            />
            <span className="font-serif text-2xl font-extrabold tracking-tight transition group-hover:text-accent sm:text-3xl">
              Acervo Feminista
            </span>
          </Link>
          <nav aria-label="Seções por idioma" className="flex items-center gap-3 text-xs">
            {SECTIONS.map((section) => (
              <Link
                key={section.slug}
                href={sectionPath(section.slug)}
                className="underline decoration-primary/60 underline-offset-4 transition hover:text-accent"
              >
                {section.title}
              </Link>
            ))}
          </nav>
        </div>
        <nav aria-label="Categorias do acervo" className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {CATEGORIES.map((category) => (
            <Link
              key={category.name}
              href={categoryPath(category.name)}
              className="rounded-lg bg-background/10 px-2.5 py-1.5 transition hover:bg-primary hover:text-foreground"
            >
              {category.shortName}
            </Link>
          ))}
          <Link
            href="/indice"
            className="rounded-lg border border-accent/60 px-2.5 py-1.5 text-accent transition hover:bg-accent hover:text-foreground"
          >
            Índice completo
          </Link>
        </nav>
      </div>
    </header>
  )
}
