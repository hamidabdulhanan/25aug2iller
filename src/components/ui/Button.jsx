const VARIANTS = {
  primary:
    'bg-amber-500 text-charcoal-950 hover:bg-amber-400 active:bg-amber-600 shadow-[0_8px_24px_-8px_rgba(245,154,0,0.6)]',
  secondary:
    'bg-transparent border border-cream-500/40 text-cream-100 hover:border-amber-500 hover:text-amber-400',
  ghost: 'bg-transparent text-cream-100 hover:bg-charcoal-700/60',
  danger: 'bg-error-500 text-cream-50 hover:brightness-110',
}

const SIZES = {
  sm: 'text-sm px-3 py-1.5',
  md: 'text-sm px-5 py-2.5',
  lg: 'text-base px-7 py-3.5',
}

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] font-semibold tracking-wide transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  )
}
