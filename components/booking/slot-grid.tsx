import { cva } from 'class-variance-authority';
import { SectionLabel } from '@/components/ui-pasto';
import { formatPrice, formatTime, type Period, type TimeOption } from '@/lib/format';

const slotVariants = cva(
  'flex h-[58px] flex-col items-center justify-center rounded-[var(--radius)] border-[1.5px] font-[family-name:var(--font-display)] text-[19px] font-bold tabular-nums',
  {
    variants: {
      state: {
        free: 'border-slot-free-border bg-slot-free text-slot-free-fg',
        taken: 'cursor-not-allowed border-slot-taken bg-slot-taken text-slot-taken-fg line-through',
        selected: 'border-slot-selected bg-slot-selected text-slot-selected-fg',
      },
    },
  },
);

const PERIODS: Period[] = ['Madrugada', 'Mañana', 'Tarde', 'Noche'];

/** Grilla de horarios agrupada por mañana / tarde / noche. Ocupado = tachado + texto, nunca solo color. */
export function SlotGrid({
  options,
  timezone,
  selected,
  onSelect,
}: {
  options: TimeOption[];
  timezone: string;
  selected: string | null;
  onSelect: (o: TimeOption) => void;
}) {
  return (
    <div aria-live="polite">
      {PERIODS.map((period) => {
        const list = options.filter((o) => o.period === period);
        if (list.length === 0) return null;
        const prices = new Set(list.map((o) => o.minPrice));
        return (
          <section key={period} aria-label={period}>
            <SectionLabel>
              {period}
              {prices.size === 1 ? ` · ${formatPrice(list[0].minPrice)}` : ''}
            </SectionLabel>
            <div className="grid grid-cols-3 gap-2">
              {list.map((o) => {
                const taken = o.free.length === 0;
                const isSel = o.startsAt === selected;
                const time = formatTime(o.startsAt, timezone);
                return (
                  <button
                    key={o.startsAt}
                    type="button"
                    disabled={taken}
                    aria-pressed={isSel}
                    aria-label={
                      taken
                        ? `${time}, ocupado`
                        : `${time}, ${o.free.length} ${o.free.length === 1 ? 'cancha libre' : 'canchas libres'}`
                    }
                    onClick={() => onSelect(o)}
                    className={slotVariants({ state: taken ? 'taken' : isSel ? 'selected' : 'free' })}
                  >
                    {time}
                    <small
                      className={`font-sans text-xs font-medium no-underline ${isSel ? 'text-primary-foreground/90' : 'text-muted-foreground'}`}
                    >
                      {taken
                        ? 'Ocupado'
                        : prices.size > 1
                          ? formatPrice(o.minPrice)
                          : `${o.free.length} ${o.free.length === 1 ? 'libre' : 'libres'}`}
                    </small>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
