import { playerInitials } from '@/lib/player-initials';
import type { PlayerAccount } from '@/lib/types/player';
import { cn } from '@/lib/utils';

/** Círculo con las iniciales. Es adorno: el nombre va siempre escrito al lado. */
export function Avatar({ player, className }: { player: PlayerAccount; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-[60px] shrink-0 place-items-center rounded-full bg-primary font-[family-name:var(--font-display)] text-2xl font-bold text-primary-foreground',
        className,
      )}
    >
      {playerInitials(player)}
    </span>
  );
}
