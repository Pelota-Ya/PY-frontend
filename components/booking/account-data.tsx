import { Card } from '@/components/ui-pasto';

/** Los datos de la cuenta con los que se reserva, en lugar de los campos. */
export function AccountData({ name, phone, onEdit }: { name: string; phone: string; onEdit: () => void }) {
  return (
    <Card className="px-4 py-1">
      <dl>
        {[
          ['A nombre de', name],
          ['Celular', phone],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-dashed border-border py-2.5">
            <dt className="shrink-0 text-muted-foreground">{k}</dt>
            <dd className="min-w-0 text-right font-bold break-words">{v}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-2"
        onClick={onEdit}
      >
        Cambiar mis datos
      </button>
    </Card>
  );
}
