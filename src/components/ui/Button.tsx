import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'solid' | 'pill' | 'soft' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  href?: string
  children: ReactNode
}

const variants: Record<Variant, string> = {
  solid:
    'bg-brand text-primary hover:opacity-90 shadow-[0_10px_30px_-12px_rgba(17,153,250,0.7)]',
  pill: 'bg-brand text-primary hover:opacity-90',
  soft: 'bg-brand/20 text-brand-light backdrop-blur-[12px] hover:bg-brand/30',
  outline:
    'border border-white/10 text-primary hover:bg-white/10 bg-white/[0.02]',
  ghost: 'text-brand-light hover:text-primary',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-[14px] leading-5 rounded-[24px]',
  md: 'h-10 px-5 text-[15px] leading-6 rounded-[10px]',
  lg: 'h-[52px] px-7 text-[16px] leading-6 rounded-[12px]',
}

export function Button({
  variant = 'solid',
  size = 'md',
  href,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const classes = `inline-flex shrink-0 items-center justify-center gap-2 font-semibold transition-colors duration-150 ${variants[variant]} ${sizes[size]} ${className}`

  if (href) {
    // Les liens internes passent par le routeur : pas de rechargement.
    if (href.startsWith('/')) {
      return (
        <Link to={href} className={classes}>
          {children}
        </Link>
      )
    }
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    )
  }

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  )
}
