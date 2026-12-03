import Link from 'next/link'
import type { ReactNode } from 'react'
import { Breadcrumbs, type Crumb } from './breadcrumbs'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'

type PageShellProps = {
  eyebrow: string
  title: string
  description: string
  breadcrumbs: Crumb[]
  interactiveHref?: string
  lang?: string
  children: ReactNode
}

export function PageShell({ eyebrow, title, description, breadcrumbs, interactiveHref, lang, children }: PageShellProps) {
  return (
    <>
      <SiteHeader />
      <main lang={lang} className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-b-2 border-foreground pb-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{eyebrow}</span>
            <h1 className="font-serif text-4xl font-extrabold leading-tight text-balance sm:text-5xl">{title}</h1>
            <p className="max-w-3xl text-base leading-relaxed text-pretty text-muted-foreground">{description}</p>
          </div>
          {interactiveHref ? (
            <Link
              href={interactiveHref}
              className="self-start rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition hover:bg-primary hover:text-foreground"
            >
              Ver no catálogo interativo
            </Link>
          ) : null}
        </div>
        {children}
      </main>
      <SiteFooter />
    </>
  )
}
