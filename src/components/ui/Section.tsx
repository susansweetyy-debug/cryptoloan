import type { ReactNode } from 'react'

type SectionProps = {
  children: ReactNode
  className?: string
  id?: string
  /** Removes the default vertical rhythm when the section manages its own spacing. */
  flush?: boolean
}

export function Section({ children, className = '', id, flush = false }: SectionProps) {
  return (
    <section id={id} className={`${flush ? '' : 'py-16 sm:py-20 lg:py-24'} ${className}`}>
      {children}
    </section>
  )
}

type SectionHeadingProps = {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  tone = 'dark',
  className = '',
}: SectionHeadingProps) {
  const isLight = tone === 'light'
  return (
    <div
      className={`${align === 'center' ? 'text-center mx-auto max-w-3xl' : ''} ${className}`}
    >
      {eyebrow && (
        <p
          className={`mb-3 text-[13px] font-semibold tracking-[0.6px] uppercase ${
            isLight ? 'text-navy-700' : 'text-brand-light'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`text-balance text-[32px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-[44px] lg:text-[56px] ${
          isLight ? 'text-navy-900' : 'text-primary'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-[17px] leading-[26px] sm:text-[19px] sm:leading-[28px] ${
            isLight ? 'text-muted' : 'text-secondary'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}
