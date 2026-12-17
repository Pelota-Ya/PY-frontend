'use client';

import type { ComponentProps } from 'react';
import { track } from '@/lib/track';
import type { VisitEventName } from '@/lib/types/visits';

/** Link a otra app (llamar, WhatsApp, mapa) que anota el toque. */
export function TrackLink({ slug, name, ...props }: ComponentProps<'a'> & { slug: string; name: VisitEventName }) {
  return <a {...props} onClick={() => track(slug, name)} />;
}
