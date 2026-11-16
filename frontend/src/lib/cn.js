import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Junta classes do Tailwind; em conflito (px-2 vs px-4), vale a última. */
export function cn(...entradas) {
  return twMerge(clsx(entradas));
}
