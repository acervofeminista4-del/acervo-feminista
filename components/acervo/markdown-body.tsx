import type { ReactNode } from 'react'

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  )
}

export function MarkdownBody({ source }: { source: string }) {
  const blocks = source.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean)

  return (
    <div className="flex flex-col gap-4 text-base leading-relaxed">
      {blocks.map((block, i) => {
        if (block.startsWith('### ')) {
          return (
            <h3 key={i} className="mt-2 font-serif text-xl font-bold">
              {renderInline(block.slice(4))}
            </h3>
          )
        }
        if (block.startsWith('## ')) {
          return (
            <h2 key={i} className="mt-2 font-serif text-2xl font-bold">
              {renderInline(block.slice(3))}
            </h2>
          )
        }
        if (block.startsWith('> ')) {
          return (
            <blockquote key={i} className="border-l-4 border-primary bg-card px-4 py-3 italic">
              {renderInline(block.replace(/^> /gm, ''))}
            </blockquote>
          )
        }
        return <p key={i}>{renderInline(block)}</p>
      })}
    </div>
  )
}
