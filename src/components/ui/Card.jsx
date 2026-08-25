export default function Card({ children, className = '', as: Component = 'div', ...props }) {
  return (
    <Component
      className={`rounded-[var(--radius-card)] bg-charcoal-800 border border-charcoal-700/60 ${className}`}
      {...props}
    >
      {children}
    </Component>
  )
}
