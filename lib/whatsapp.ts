/** Link de WhatsApp a ese número con el mensaje ya escrito. null si el número no está o está incompleto. */
export function whatsappUrl(phone: string | undefined, text: string): string | null {
  const digits = phone?.replace(/\D/g, '') ?? '';
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * WhatsApp del equipo de Pelota Ya, para que un club nos escriba para sumarse.
 * Se carga al deployar (ver PENDIENTES.md): sin número no hay link, queda el texto.
 * Referencia literal: Next reemplaza NEXT_PUBLIC_* al compilar solo si aparece así.
 */
export const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP;
