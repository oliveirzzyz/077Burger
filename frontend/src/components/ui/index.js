// src/components/ui/Spinner.jsx
export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-4' };
  return (
    <div className={`${sizes[size]} border-brand-muted border-t-brand-red rounded-full animate-spin ${className}`} />
  );
}

// src/components/ui/EmptyState.jsx (inline export)
export function EmptyState({ emoji = '📋', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-6xl mb-4">{emoji}</div>
      <h3 className="text-white font-bold text-xl mb-2">{title}</h3>
      {description && <p className="text-brand-text-muted text-sm mb-6 max-w-xs">{description}</p>}
      {action}
    </div>
  );
}

// src/components/ui/Badge.jsx (inline export)
export function Badge({ children, variant = 'default' }) {
  const variants = {
    default: 'bg-brand-card text-brand-text-muted border border-brand-border',
    red:     'badge-red',
    green:   'badge-green',
    yellow:  'badge-yellow',
    blue:    'badge-blue',
  };
  return <span className={`badge ${variants[variant]}`}>{children}</span>;
}
