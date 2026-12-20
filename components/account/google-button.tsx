'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

interface GoogleId {
  initialize(options: { client_id: string; callback: (r: { credential: string }) => void }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

/** Sin Client ID configurado el botón no aparece y queda solo el email. */
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';

/** Botón oficial de Google (Google Identity Services): lo dibuja Google adentro del div. */
export function GoogleButton({ onCredential }: { onCredential: (credential: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    callback.current = onCredential;
  });

  function render() {
    const id = window.google?.accounts.id;
    if (!id || !box.current) return;
    id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (r) => callback.current(r.credential) });
    id.renderButton(box.current, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      locale: 'es-419',
      width: Math.min(box.current.clientWidth, 400), // 400 es el máximo que acepta Google
    });
  }

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" onReady={render} onError={() => setFailed(true)} />
      {failed ? (
        <p role="alert" className="text-sm text-muted-foreground">
          No pudimos cargar el botón de Google. Probá con tu email.
        </p>
      ) : (
        <div ref={box} className="flex min-h-11 justify-center" />
      )}
    </>
  );
}
