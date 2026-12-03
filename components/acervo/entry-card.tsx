import Link from 'next/link'
import { type Entry, categoryPath, entryPath } from '@/lib/acervo'

export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <article
      lang={entry.language}
      className="flex flex-col gap-3 rounded-2xl border-2 border-foreground bg-background p-5 shadow-[4px_4px_0px_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_var(--primary)]"
    >
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
        <Link
          href={categoryPath(entry.category)}
          className="rounded bg-foreground px-2 py-0.5 text-background hover:bg-primary hover:text-foreground"
        >
          {entry.category}
        </Link>
        <span className="text-muted-foreground">
          {entry.language.toUpperCase()} · {entry.year}
        </span>
      </div>
      <h3 className="font-serif text-xl font-bold leading-snug text-balance">
        <Link href={entryPath(entry.id)} className="hover:underline hover:decoration-primary hover:underline-offset-4">
          {entry.title}
        </Link>
      </h3>
      <p className="text-sm font-medium text-muted-foreground">{entry.author}</p>
      <p className="text-sm leading-relaxed text-pretty">{entry.summary}</p>
    </article>
  )
}

export function EntryGrid({ entries, emptyMessage }: { entries: Entry[]; emptyMessage: string }) {
  if (entries.length === 0) {
    return (
      <p className="rounded-2xl border-2 border-dashed border-foreground/40 p-10 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    )
  }
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
    </div>
  )
}
