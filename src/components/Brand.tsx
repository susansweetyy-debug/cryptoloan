type BrandProps = {
  /** Renders the mark only, without the wordmark. */
  markOnly?: boolean
  className?: string
}

/**
 * Cryptoloan mark: a shield (protection) holding an upward arrow (growth).
 * Gradient runs from the brand blue to the light brand tint.
 */
export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cl-mark" x1="12" y1="1" x2="12" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#92D1FF" />
          <stop offset="0.45" stopColor="#1199FA" />
          <stop offset="1" stopColor="#0577DA" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.2 21.4 5v6.6c0 5.3-3.9 9.4-9.4 11.2C6.5 21 2.6 16.9 2.6 11.6V5L12 1.2Z"
        fill="url(#cl-mark)"
      />
      <path
        d="M12 6.4 16.4 11h-2.7v5.2h-3.4V11H7.6L12 6.4Z"
        fill="#06101F"
        fillOpacity="0.92"
      />
    </svg>
  )
}

export function Brand({ markOnly = false, className = '' }: BrandProps) {
  if (markOnly) return <BrandMark className="h-6 w-6" />

  return (
    <span className={`flex items-center gap-1.5 ${className}`}>
      <BrandMark className="h-[22px] w-[22px]" />
      <span className="text-[17px] font-semibold tracking-[-0.2px] text-primary">
        crypto<span className="text-brand">loan</span>
      </span>
    </span>
  )
}
