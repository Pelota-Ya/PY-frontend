import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalContact, legalLink, LegalPage, LegalSection } from '@/components/legal/legal-page';

export const metadata: Metadata = {
  title: 'Términos de uso · Pelota Ya',
  description: 'Las reglas para reservar turnos en los clubes que usan Pelota Ya.',
};

export default function TermsPage() {
  return (
    <LegalPage title="Términos de uso" updated="28 de diciembre de 2026">
      <LegalSection title="Qué es Pelota Ya">
        <p>
          Pelota Ya es el sistema que usan los clubes para tomar turnos por internet. La cancha es del club: él define
          horarios, precios y reglas, y es quien te presta el servicio. Al reservar o crear una cuenta aceptás estos
          términos.
        </p>
      </LegalSection>

      <LegalSection title="Tu reserva">
        <ul>
          <li>Reservar por la web no tiene costo extra y no hace falta crear una cuenta.</li>
          <li>Usá tu nombre y un celular tuyo: es la forma que tiene el club de avisarte si pasa algo.</li>
          <li>
            Algunos clubes confirman a mano algunas reservas. En ese caso el turno queda pendiente hasta que el club lo
            acepte, y se cancela solo si no lo hizo 2 horas antes de empezar.
          </li>
          <li>Pedir un turno fijo no lo asegura: lo confirma el club.</li>
          <li>El turno se paga directamente al club. Pelota Ya no cobra ni recibe ese dinero.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Si no podés ir">
        <ul>
          <li>
            Cancelá desde el link de tu turno. Cada club decide hasta cuántas horas antes se puede: lo ves antes de
            confirmar. Pasado ese plazo, hablá con el club.
          </li>
          <li>
            Si faltás sin avisar, el club puede anotarlo. Con dos faltas en 90 días, tu número puede quedar sin reservar
            por la web en ese club hasta que pase el tiempo o el club lo desbloquee.
          </li>
          <li>El club también puede cancelar un turno o bloquear un número. Si te pasa, consultalo con el club.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Uso correcto">
        <p>
          No reserves con datos de otra persona sin su permiso, no hagas reservas falsas ni uses programas para tomar
          turnos. Podemos limitar o bloquear a quien lo haga. Si tenés cuenta, cuidá tu contraseña.
        </p>
      </LegalSection>

      <LegalSection title="De qué responde cada uno">
        <p>
          El club responde por la cancha, el precio, la atención y lo que pase en sus instalaciones. Nosotros, por el
          funcionamiento de Pelota Ya. Trabajamos para que ande siempre, pero puede haber cortes: si la web no responde,
          comunicate con el club. Nada de esto limita los derechos que te da la ley como consumidor.
        </p>
      </LegalSection>

      <LegalSection title="Tus datos">
        <p>
          Qué guardamos, quién lo ve y cómo pedir que se borre está en la{' '}
          <Link href="/privacidad" className={legalLink}>
            política de privacidad
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="Cambios y consultas">
        <p>
          Si cambiamos estos términos, actualizamos esta página y la fecha de arriba. Se aplican las leyes de la
          República Argentina. ¿Tenés una duda?
        </p>
        <LegalContact message="Hola, tengo una consulta sobre los términos de Pelota Ya." />
      </LegalSection>
    </LegalPage>
  );
}
