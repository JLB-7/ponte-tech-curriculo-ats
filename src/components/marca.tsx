export function Marca({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <path d="M10 44c6-16 16-24 22-24s16 8 22 24" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-cyan" />
      <path d="M8 46h48" strokeWidth="5" strokeLinecap="round" className="stroke-primary-foreground" />
      <path d="M22 31v15M32 21v25M42 31v15" strokeWidth="3" strokeLinecap="round" className="stroke-primary-foreground" />
      <circle cx="32" cy="16" r="4" className="fill-highlight" />
    </svg>
  );
}
