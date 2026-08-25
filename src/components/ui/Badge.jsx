const VARIANTS = {
  bestseller: 'bg-amber-500 text-charcoal-950',
  success: 'bg-success-100 text-success-500',
  error: 'bg-error-100 text-error-500',
  neutral: 'bg-charcoal-700 text-cream-300',
}

export default function Badge({ variant = 'neutral', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[var(--radius-pill)] px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
