import { ButtonLink } from '@/components/ui-pasto';

/** Landing mínima. El jugador casi siempre entra directo al link de su club (canchaya.com.ar/<club>). */
export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col justify-between bg-primary px-6 pt-[max(4rem,env(safe-area-inset-top))] pb-10 text-primary-foreground">
      <div>
        <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold">Cancha Ya</p>
        <h1 className="mt-10 text-5xl leading-none font-bold">Reservá tu cancha en segundos.</h1>
        <p className="mt-4 text-lg opacity-85">Sin registrarte. Elegís el día, el horario y listo.</p>
      </div>
      <div className="flex flex-col gap-3">
        <ButtonLink variant="accent" href="/los-aromos">
          Ver un club de ejemplo
        </ButtonLink>
        <p className="text-center text-sm opacity-80">¿Tenés un club? Escribinos para sumarlo.</p>
      </div>
    </main>
  );
}
