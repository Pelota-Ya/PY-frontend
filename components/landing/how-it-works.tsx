import { SUPPORT_WHATSAPP, whatsappUrl } from '@/lib/whatsapp';

const STEPS = [
  {
    title: 'Cargamos tus canchas, horarios y precios',
    text: 'Fútbol, pádel, tenis, vóley: cada cancha con su deporte.',
  },
  { title: 'Pegás tu link en WhatsApp e Instagram', text: 'pelotaya.com.ar/tu-club, en la respuesta automática.' },
  { title: 'Te avisamos cada reserva', text: 'Agenda del día, turnos fijos y bloqueos desde el celular.' },
];

/** Para el que tiene un club (el cliente que paga): cómo funciona y el WhatsApp del equipo. */
export function HowItWorks() {
  const join = whatsappUrl(SUPPORT_WHATSAPP, 'Hola, tengo un club y quiero sumarlo a Pelota Ya.');
  return (
    <section id="como-funciona" aria-labelledby="como-funciona-titulo" className="scroll-mt-4 bg-foreground text-white">
      <div className="mx-auto max-w-[1120px] px-5 py-12 lg:px-10 lg:py-16">
        <p className="text-[13px] font-bold tracking-[0.08em] text-accent uppercase">¿Tenés un club?</p>
        <h2
          id="como-funciona-titulo"
          className="mt-2 max-w-[640px] font-[family-name:var(--font-display)] text-[32px] leading-none font-bold lg:text-5xl"
        >
          Que tus jugadores reserven solos, a cualquier hora
        </h2>
        <ol className="mt-8 grid gap-5 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-3.5">
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-accent font-[family-name:var(--font-display)] text-xl font-extrabold text-accent-foreground"
              >
                {i + 1}
              </span>
              <div>
                <p className="font-bold">{s.title}</p>
                <p className="mt-0.5 text-sm text-white/75">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        {join ? (
          <a
            href={join}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex h-[54px] w-full items-center justify-center rounded-[var(--radius)] bg-accent px-8 text-[17px] font-bold text-accent-foreground sm:w-auto"
          >
            Sumá tu club
          </a>
        ) : (
          <p className="mt-8 text-white/75">Escribinos para sumar tu club.</p>
        )}
      </div>
    </section>
  );
}
