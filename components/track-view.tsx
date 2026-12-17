'use client';

import { useEffect } from 'react';
import { track } from '@/lib/track';
import type { ConfirmErrorReason, VisitEventName } from '@/lib/types/visits';

interface TrackViewProps {
  slug: string;
  name: VisitEventName;
  detail?: ConfirmErrorReason;
}

/** Anota que se mostró una pantalla (o un aviso). No dibuja nada. */
export function TrackView({ slug, name, detail }: TrackViewProps) {
  useEffect(() => track(slug, name, detail), [slug, name, detail]);
  return null;
}
