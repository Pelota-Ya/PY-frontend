import { cn } from '@/lib/utils';

type FieldProps = React.ComponentProps<'input'> & { name: string; label: string; error?: string; help?: string };

/** Campo de los formularios de la cuenta, con su error y su ayuda asociados. */
export function Field({ label, error, help, name, ...input }: FieldProps) {
  const describedBy = [error && `${name}-error`, help && `${name}-help`].filter(Boolean).join(' ');
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <input
        {...input}
        name={name}
        required
        aria-invalid={!!error}
        aria-describedby={describedBy || undefined}
        className={cn(
          'h-[52px] rounded-[var(--radius)] border-[1.5px] bg-card px-3.5 text-base outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-destructive',
          'disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground',
        )}
      />
      {error && (
        <span id={`${name}-error`} className="text-[13px] font-semibold text-destructive">
          {error}
        </span>
      )}
      {help && (
        <span id={`${name}-help`} className="text-[13px] text-muted-foreground">
          {help}
        </span>
      )}
    </label>
  );
}
