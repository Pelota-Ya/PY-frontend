import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalContact, legalLink, LegalPage, LegalSection } from '@/components/legal/legal-page';

export const metadata: Metadata = {
  title: 'Política de privacidad · Pelota Ya',
  description: 'Qué datos guarda Pelota Ya cuando reservás, para qué se usan, quién los ve y cómo pedir que se borren.',
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidad" updated="28 de diciembre de 2026">
      <LegalSection title="En resumen">
        <ul>
          <li>Te pedimos nombre y celular para que el club sepa de quién es el turno y pueda avisarte si pasa algo.</li>
          <li>Los ven el club donde reservás y el equipo de Pelota Ya. Los otros clubes, no.</li>
          <li>No vendemos tus datos ni los usamos para publicidad.</li>
          <li>Podés pedir verlos, corregirlos o borrarlos, gratis.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Qué datos guardamos">
        <p>
          <strong>Cuando reservás:</strong> tu nombre, tu celular y el turno (club, cancha, día, hora, precio y si lo
          cancelaste). También si pediste que sea un turno fijo. El nombre y el celular son obligatorios para reservar
          por la web: sin ellos el club no sabría de quién es el turno.
        </p>
        <p>
          <strong>Lo que anota el club:</strong> si viniste o faltaste, si te marcó como cliente de confianza o te
          bloqueó, y cuánto y cómo pagaste (efectivo o transferencia). El club también puede cargar tu nombre y tu
          celular cuando pedís un turno por teléfono o en el mostrador.
        </p>
        <p>
          <strong>Si creás una cuenta (es opcional):</strong> tu email, tu nombre y, si lo cargás, tu celular. Si entrás
          con Google, un identificador de tu cuenta de Google. Si usás contraseña, la guardamos cifrada de forma que
          nadie puede leerla. La cuenta junta los turnos que reservaste con ella en todos los clubes. También anotamos
          los intentos de entrar que fallaron, para que nadie pruebe contraseñas.
        </p>
        <p>
          <strong>Si manejás un club:</strong> tu nombre, email, celular y contraseña (también cifrada), cuándo usaste
          el panel, los intentos de entrar que fallaron y un registro de las acciones importantes con la dirección IP y,
          a veces, el navegador desde donde se hicieron.
        </p>
        <p>
          <strong>Tu conexión:</strong> usamos tu dirección IP para frenar abusos y se la pasamos a Cloudflare para
          comprobar que sos una persona. No la guardamos junto a tus reservas.
        </p>
      </LegalSection>

      <LegalSection title="Para qué los usamos">
        <ul>
          <li>Tomar tu reserva, mostrártela y que el club pueda contactarte por ese turno.</li>
          <li>Que el club organice su agenda, sus cobros y sus turnos fijos.</li>
          <li>
            Cuidar los horarios: si faltás dos veces en 90 días a un club, tu número puede quedar sin reservar por la
            web en ese club. Lo hace el sistema solo, y el club lo puede desbloquear.
          </li>
          <li>Evitar reservas falsas y abusos, y ayudarte si tenés un problema.</li>
          <li>Entender dónde se traba la gente al reservar, para mejorar la web.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Quién los ve">
        <ul>
          <li>
            <strong>El club donde reservás:</strong> sus dueños y encargados ven tu nombre, tu celular y tus turnos en
            ese club. No ven los que tenés en otros.
          </li>
          <li>
            <strong>El equipo de Pelota Ya:</strong> solo quienes administran el sistema y dan soporte.
          </li>
          <li>
            <strong>Las empresas que hacen funcionar la web:</strong> Vercel, Render y Supabase (alojamiento y base de
            datos), Cloudflare (seguridad) y Google, cuando abrís la pantalla para entrar a tu cuenta.
          </li>
        </ul>
        <p>
          La base de datos está en Estados Unidos, un país que la autoridad argentina no incluye entre los que tienen un
          nivel de protección adecuado. Algunas de esas empresas también pueden procesar datos en otros países. Al
          reservar o crear una cuenta aceptás que tus datos se guarden y procesen fuera de Argentina.
        </p>
        <p>También los entregamos si un juez o una autoridad nos lo exige por ley.</p>
        <p>
          El link de tu turno permite verlo y cancelarlo sin entrar a ninguna cuenta: compartilo solo con quien quieras
          que pueda hacerlo.
        </p>
      </LegalSection>

      <LegalSection title="Qué queda en tu celular o computadora">
        <ul>
          <li>
            Tu nombre y tu celular, para no pedírtelos de nuevo. En un dispositivo compartido, tocá «No soy…» (con tu
            nombre) al reservar para borrarlos.
          </li>
          <li>
            Si entrás a tu cuenta, tus próximos turnos y una cookie que mantiene la sesión abierta hasta que la cierres
            o pase más de un año sin uso.
          </li>
          <li>
            Hasta que cierres la pestaña, el link del turno que acabás de reservar y el número al azar de tu visita.
          </li>
          <li>La provincia que elegiste en el inicio. Si no elegís, la estimamos por tu conexión y no la guardamos.</li>
        </ul>
        <p>No usamos cookies de publicidad.</p>
      </LegalSection>

      <LegalSection title="Cómo medimos el uso de la web">
        <p>
          Registramos por qué pantallas pasa cada visita, qué día de la semana y horario busca, cuánto tarda, si es
          desde un celular o una computadora y si aparece un error. Usamos un número al azar que no se une a tu nombre,
          tu celular ni tu reserva. Se borra a los 90 días.
        </p>
      </LegalSection>

      <LegalSection title="Cuánto tiempo los guardamos">
        <p>Tus datos y el historial de turnos no se borran solos: los guardamos hasta que pidas borrarlos.</p>
      </LegalSection>

      <LegalSection title="Cómo verlos, corregirlos o borrarlos">
        <p>
          Si tenés cuenta, corregí tu nombre y tu celular en{' '}
          <Link href="/cuenta" className={legalLink}>
            Tu cuenta
          </Link>
          . Para lo demás, hacenos el pedido. Antes de responder vamos a comprobar que los datos son tuyos, por ejemplo
          con el celular con el que reservaste o el email de tu cuenta.
        </p>
        <LegalContact message="Hola, quiero hacer un pedido sobre mis datos personales en Pelota Ya." />
        <p>
          Te decimos qué datos tenemos dentro de los 10 días corridos, y los corregimos o borramos dentro de los 5 días
          hábiles. Es gratis; el pedido para verlos, una vez cada seis meses. Si la ley nos obliga a conservar algún
          dato, te lo decimos.
        </p>
        <p>
          La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene
          la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos
          por incumplimiento de las normas vigentes en materia de protección de datos personales.
        </p>
      </LegalSection>

      <LegalSection title="Quién es responsable">
        <p>
          El equipo de Pelota Ya, de Argentina, es responsable de los datos que se guardan en esta web. Cada club
          responde por el uso que hace de los datos de sus clientes.
        </p>
        <p>Si cambiamos algo importante de esta política, actualizamos esta página y la fecha de arriba.</p>
      </LegalSection>
    </LegalPage>
  );
}
