export function PageHeader({
  eyebrow,
  tag,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  tag?: string;
  title: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">{eyebrow}</span>
          {tag && (
            <>
              <span className="text-border-strong text-sm">•</span>
              <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">{tag}</span>
            </>
          )}
        </div>
        <h1 className="font-display text-[2.25rem] leading-[2.75rem] tracking-tight font-semibold text-ink">
          {title}
        </h1>
        {description && <p className="text-sm text-muted max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3 self-start md:self-auto">{actions}</div>}
    </div>
  );
}
