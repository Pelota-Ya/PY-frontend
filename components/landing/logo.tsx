import { cn } from '@/lib/utils';

/** «pelota ya» con la pelota en la o (manual de marca). Sobre fondo oscuro. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Pelota Ya"
      className={cn('font-[family-name:var(--font-display)] text-2xl font-extrabold text-white', className)}
    >
      <span aria-hidden>
        pel
        <span className="mx-[0.02em] inline-block size-[0.62em] rounded-full bg-accent" />
        ta <span className="text-accent">ya</span>
      </span>
    </span>
  );
}
