import { cache } from 'react';
import { clubsService } from './public.service';

/** El club para el server: el layout, la metadata y la página lo piden una sola vez por visita. */
export const getClub = cache((slug: string) => clubsService.get(slug));
