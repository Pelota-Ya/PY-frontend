'use client';

/* eslint-disable @next/next/no-img-element -- las fotos ya vienen achicadas en WebP desde el almacenamiento del club */
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { slideIndex } from '@/lib/gallery';
import type { ClubPhoto } from '@/lib/types/public';
import { cn } from '@/lib/utils';

const roundButton =
  'grid size-11 place-items-center rounded-full outline-none transition duration-150 active:scale-[0.95] focus-visible:ring-4 focus-visible:ring-white/40 [&_svg]:size-6';

/**
 * Fotos del complejo a pantalla completa, como la galería de WhatsApp: fondo negro, se pasa de foto deslizando
 * (scroll-snap nativo, sin librerías), "2 de 5" arriba y miniaturas abajo. En la compu, flechas y teclado.
 * Cierran la X, Esc y el "Atrás" del celular. Es un <dialog> modal: el foco queda adentro y la página no se toca.
 */
export function PhotoGallery({
  photos,
  clubName,
  onClose,
}: {
  photos: ClubPhoto[];
  clubName: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = photos.length;

  useEffect(() => {
    dialog.current?.showModal();
    // En iOS el <dialog> no frena el scroll de la página de atrás.
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = previous;
    };
  }, []);

  // La miniatura de la foto que se ve, siempre a la vista en la tira.
  useEffect(() => {
    thumbs.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [index]);

  const go = (i: number) => {
    const el = track.current;
    if (!el || i < 0 || i >= count) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  };

  return (
    <dialog
      ref={dialog}
      aria-label={`Fotos de ${clubName}`}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white backdrop:bg-black"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(index - 1);
        if (e.key === 'ArrowRight') go(index + 1);
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-2 px-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <button
            type="button"
            className={cn(roundButton, 'hover:bg-white/10')}
            onClick={onClose}
            aria-label="Cerrar las fotos"
          >
            <X aria-hidden />
          </button>
          <div className="min-w-0 text-center">
            <p className="truncate text-sm font-semibold">{clubName}</p>
            <p className="text-[13px] text-white/75" aria-live="polite">
              {index + 1} de {count}
            </p>
          </div>
          <span className="size-11 shrink-0" aria-hidden />
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={track}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onScroll={(e) => setIndex(slideIndex(e.currentTarget.scrollLeft, e.currentTarget.clientWidth, count))}
          >
            {photos.map((p, i) => (
              <div
                key={p.url}
                role="group"
                aria-roledescription="foto"
                aria-label={`${i + 1} de ${count}`}
                // La fila mide lo que la pantalla deja (minmax(0,1fr)): así la foto vertical se achica en vez de cortarse.
                className="grid h-full min-h-0 w-full shrink-0 snap-center grid-rows-[minmax(0,1fr)] px-0 md:px-16"
              >
                <img
                  src={p.url}
                  alt={`Foto ${i + 1} de ${clubName}`}
                  width={p.width}
                  height={p.height}
                  loading={Math.abs(i - index) <= 1 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  className="size-full object-contain select-none"
                />
              </div>
            ))}
          </div>
          {index > 0 && (
            <button
              type="button"
              className={cn(
                roundButton,
                'absolute top-1/2 left-3 hidden -translate-y-1/2 bg-white/15 hover:bg-white/25 md:grid',
              )}
              onClick={() => go(index - 1)}
              aria-label="Foto anterior"
            >
              <ChevronLeft aria-hidden />
            </button>
          )}
          {index < count - 1 && (
            <button
              type="button"
              className={cn(
                roundButton,
                'absolute top-1/2 right-3 hidden -translate-y-1/2 bg-white/15 hover:bg-white/25 md:grid',
              )}
              onClick={() => go(index + 1)}
              aria-label="Foto siguiente"
            >
              <ChevronRight aria-hidden />
            </button>
          )}
        </div>

        {count > 1 && (
          <div
            ref={thumbs}
            className="overflow-x-auto px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {/* w-max + mx-auto: centrada si entra; si no, se desliza sin cortar las primeras. */}
            <div className="mx-auto flex w-max gap-2 p-1">
              {photos.map((p, i) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Ver la foto ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  className={cn(
                    'size-12 shrink-0 overflow-hidden rounded-md outline-none transition duration-150 focus-visible:ring-4 focus-visible:ring-white/40',
                    i === index ? 'opacity-100 ring-2 ring-white' : 'opacity-55 hover:opacity-80',
                  )}
                >
                  <img src={p.url} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
