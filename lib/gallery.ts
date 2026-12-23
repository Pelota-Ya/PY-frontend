/** Qué foto se está viendo según cuánto se deslizó la tira (cada foto ocupa el ancho entero). */
export function slideIndex(scrollLeft: number, slideWidth: number, count: number): number {
  if (slideWidth <= 0 || count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(scrollLeft / slideWidth)));
}

/** Texto para el lector de pantalla del banner que abre la galería. */
export function openGalleryLabel(clubName: string, count: number): string {
  return count === 1 ? `Ver la foto de ${clubName}` : `Ver las ${count} fotos de ${clubName}`;
}
