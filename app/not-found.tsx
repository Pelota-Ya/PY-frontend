import { ButtonLink } from '@/components/ui-pasto';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 p-6">
      <h1 className="text-4xl font-bold">No encontramos ese club</h1>
      <p className="text-muted-foreground">Revisá el link que te pasaron o pedíselo de nuevo al club.</p>
      <ButtonLink href="/">Ir a Pelota Ya</ButtonLink>
    </main>
  );
}
