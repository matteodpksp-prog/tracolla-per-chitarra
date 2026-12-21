interface Props {
  eyebrow?: string
  title: string
  intro?: string
  align?: 'left' | 'center'
  id?: string
}

export function SectionHeading({ eyebrow, title, intro, align = 'left', id }: Props) {
  const center = align === 'center'
  return (
    <div data-reveal className={`mb-10 sm:mb-14 ${center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 id={id} className="text-4xl leading-tight font-medium text-ink sm:text-5xl">
        {title}
      </h2>
      <div className={`stitch mt-5 w-20 ${center ? 'mx-auto' : ''}`} aria-hidden="true" />
      {intro && <p className="mt-5 text-lg leading-relaxed text-bark">{intro}</p>}
    </div>
  )
}
