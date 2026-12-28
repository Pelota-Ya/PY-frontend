/** Iniciales para el círculo de la cuenta: primer nombre y último apellido. Sin nombre, la primera letra del email. */
export function playerInitials({ name, email }: { name: string; email: string }): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0] || email];
  return letters
    .map((w) => Array.from(w)[0] ?? '')
    .join('')
    .toUpperCase();
}
