import { addDays, dayParts } from '@/lib/format';
import { press } from '@/components/ui-pasto';
import { cn } from '@/lib/utils';

/** Tira horizontal de días (desde hoy hasta la ventana de reserva del club). */
export function DayStrip({
  today,
  days,
  selected,
  onSelect,
}: {
  today: string;
  days: number;
  selected: string;
  onSelect: (date: string) => void;
}) {
  const dates = Array.from({ length: days + 1 }, (_, i) => addDays(today, i));
  return (
    <div role="radiogroup" aria-label="Día" className="flex gap-2 overflow-x-auto px-5 pb-1">
      {dates.map((date) => {
        const { weekday, day } = dayParts(date);
        const on = date === selected;
        return (
          <button
            key={date}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={date === today ? `Hoy, ${weekday} ${day}` : `${weekday} ${day}`}
            onClick={() => onSelect(date)}
            className={cn(
              'flex h-[68px] w-[52px] shrink-0 flex-col items-center justify-center rounded-[var(--radius)] border-[1.5px] font-semibold',
              press,
              on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card',
            )}
          >
            <span className={cn('text-[11px] uppercase', on ? 'text-primary-foreground/90' : 'text-muted-foreground')}>
              {date === today ? 'hoy' : weekday}
            </span>
            <span className="font-[family-name:var(--font-display)] text-[22px] leading-none font-bold">{day}</span>
          </button>
        );
      })}
    </div>
  );
}
