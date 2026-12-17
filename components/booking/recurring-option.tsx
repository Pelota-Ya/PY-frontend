import { formatTime } from '@/lib/format';
import { weekdayPlural } from '@/lib/recurring-request';

/** "Quiero este horario todas las semanas": el pedido le llega al club, que lo aprueba o no. */
export function RecurringOption({
  checked,
  onChange,
  time,
  timezone,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  time: string;
  timezone: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[var(--radius)] border-[1.5px] bg-card p-3.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold">
          Quiero este horario todas las semanas ({weekdayPlural(time, timezone)} a las {formatTime(time, timezone)})
        </span>
        <span className="text-[13px] text-muted-foreground">
          Este turno lo reservás igual. El club te avisa por WhatsApp si te lo deja fijo.
        </span>
      </span>
    </label>
  );
}
