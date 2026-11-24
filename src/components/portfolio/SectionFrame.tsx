import type { ReactNode } from 'react'

interface SectionFrameProps {
  id: string
  title: string
  children: ReactNode
}

/** Shared two-column section layout for the public portfolio page. */
export function SectionFrame({ id, title, children }: SectionFrameProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid gap-6 border-t border-stone-300 py-10 sm:py-14 md:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="min-w-0 space-y-6">{children}</div>
    </section>
  )
}
