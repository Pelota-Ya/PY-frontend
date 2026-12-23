'use client';

import { Images } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import { useOverlayHistory } from '@/hooks/use-overlay-history';
import { openGalleryLabel } from '@/lib/gallery';
import type { ClubPhoto } from '@/lib/types/public';

// La galería se baja recién al tocar: el link del club no carga ese código si nadie mira las fotos.
const PhotoGallery = dynamic(() => import('./photo-gallery').then((m) => m.PhotoGallery), { ssr: false });

/**
 * Toda la cabecera se puede tocar para ver las fotos del complejo. Abajo a la derecha, la pastilla con el ícono y
 * cuántas hay dice que se puede. Va debajo del nombre del club (que no intercepta los toques).
 */
export function GalleryTrigger({ photos, clubName }: { photos: ClubPhoto[]; clubName: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const gallery = useOverlayHistory();
  const wasOpen = useRef(false);
  // Al cerrar, el foco vuelve a la cabecera (con teclado o lector de pantalla no se pierde el lugar). Recién después
  // de que se fue el <dialog>: mientras está abierto, el resto de la página no acepta el foco.
  useEffect(() => {
    if (wasOpen.current && !gallery.open) button.current?.focus();
    wasOpen.current = gallery.open;
  }, [gallery.open]);
  if (!photos.length) return null;
  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={gallery.show}
        aria-label={openGalleryLabel(clubName, photos.length)}
        aria-haspopup="dialog"
        className="group absolute inset-0 z-[1] cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:ring-inset"
      >
        <span className="absolute right-3 bottom-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-black/55 px-3 text-sm font-semibold text-white backdrop-blur-sm transition duration-150 group-hover:bg-black/70 group-active:scale-[0.97]">
          <Images aria-hidden className="size-[18px]" />
          {photos.length}
        </span>
      </button>
      {gallery.open && <PhotoGallery photos={photos} clubName={clubName} onClose={gallery.hide} />}
    </>
  );
}
