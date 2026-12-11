import Image from 'next/image';
import { cn } from '@/lib/utils';

/** Logo largo «pelota ya» para fondo oscuro (pelota-ya-diseno/design-system/logo). El alto se da con `className`. */
export function Logo({ className }: { className?: string }) {
  // unoptimized: es un SVG, no hay nada que achicar.
  return (
    <Image
      src="/brand/logo-oscuro.svg"
      alt="Pelota Ya"
      width={906}
      height={209}
      priority
      unoptimized
      className={cn('h-7 w-auto', className)}
    />
  );
}
