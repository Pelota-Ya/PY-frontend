import { Card, SectionLabel } from '@/components/ui-pasto';
import { playerInitials } from '@/lib/player-initials';
import type { PlayerAccount } from '@/lib/types/player';

/** "Reservás como…": los datos de la cuenta, en lugar de los campos. */
export function AccountData({ player, onEdit }: { player: PlayerAccount; onEdit: () => void }) {
  return (
    <section aria-labelledby="reservas-como">
      <SectionLabel id="reservas-como" role="heading" aria-level={2} className="mt-1">
        Reservás como
      </SectionLabel>
      <Card className="flex items-center gap-3 py-2 pr-2 pl-3">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-[family-name:var(--font-display)] text-lg font-bold text-secondary-foreground"
        >
          {playerInitials(player)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-bold break-words">{player.name}</p>
          <p className="text-sm text-muted-foreground">{player.phone?.replace(/^\+549/, '')}</p>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex min-h-11 shrink-0 items-center px-2 font-semibold text-primary underline underline-offset-2"
        >
          Cambiar
        </button>
      </Card>
    </section>
  );
}
