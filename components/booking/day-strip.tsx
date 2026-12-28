'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dayPages, pageMonths, pageOf } from '@/lib/day-pages';
import { dayParts } from '@/lib/format';
import { press } from '@/components/ui-pasto';
import { cn } from '@/lib/utils';

/** Tira de días (desde hoy hasta la ventana de reserva del club), de a una semana con flechas. */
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
  const pages = dayPages(today, days);
  const [page, setPage] = useState(() => pageOf(pages, selected));
  const current = pages[Math.min(page, pages.length - 1)];
  // Si la fecha elegida cambia desde afuera (ej. "Ver el miércoles 24/12") y no está a la vista, la tira salta a su semana.
  const [shownFor, setShownFor] = useState(selected);
  if (shownFor !== selected) {
    setShownFor(selected);
    if (!current.includes(selected)) setPage(pageOf(pages, selected));
  }

  const hasPages = pages.length > 1;

  return (
    <div className="px-5">
      {hasPages && (
        <div className="mb-1 flex items-center justify-between">
          <p aria-live="polite" className="text-[13px] font-bold tracking-[0.08em] text-muted-foreground uppercase">
            {pageMonths(current)}
          </p>
          <div className="-mr-2.5 flex">
            <PageArrow label="Semana anterior" disabled={page === 0} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="size-5" aria-hidden />
            </PageArrow>
            <PageArrow
              label="Semana siguiente"
              disabled={page === pages.length - 1}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="size-5" aria-hidden />
            </PageArrow>
          </div>
        </div>
      )}
      <div role="radiogroup" aria-label="Día" className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {current.map((date) => {
          const { weekday, weekdayLong, day } = dayParts(date);
          const on = date === selected;
          return (
            <button
              key={date}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={date === today ? `Hoy, ${weekdayLong} ${day}` : `${weekdayLong} ${day}`}
              onClick={() => onSelect(date)}
              className={cn(
                'flex h-[68px] min-w-0 flex-col items-center justify-center rounded-[var(--radius)] border-[1.5px] font-semibold',
                press,
                on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card',
              )}
            >
              <span className={cn('text-[11px] uppercase', on ? 'text-primary-foreground' : 'text-muted-foreground')}>
                {date === today ? 'hoy' : weekday}
              </span>
              <span className="font-[family-name:var(--font-display)] text-[22px] leading-none font-bold">{day}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PageArrow({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn('grid size-11 place-items-center rounded-full text-foreground disabled:opacity-30', press)}
    >
      {children}
    </button>
  );
}
