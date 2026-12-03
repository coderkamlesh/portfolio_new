import type { ReactNode } from 'react'

interface SectionFrameProps {
  id: string
  title: string
  children: ReactNode
}

/** Shared responsive section layout for the public portfolio page. */
export function SectionFrame({ id, title, children }: SectionFrameProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid grid-cols-1 gap-6 border-t border-stone-300 py-10 sm:py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
    >
      <h2
        id={`${id}-title`}
        className="text-xl font-semibold tracking-tight md:sticky md:top-6 md:self-start"
      >
        {title}
      </h2>
      <div className="min-w-0 space-y-6">{children}</div>
    </section>
  )
}
