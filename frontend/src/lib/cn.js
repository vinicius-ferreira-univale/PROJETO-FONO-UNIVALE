import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Tamanhos de letra próprios (tailwind.config.js, 13.11): sem isto, "text-f15" seria tratado como cor e
// apagaria (ou seria apagado por) "text-texto-suave" ao juntar classes.
const juntar = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['f10', 'f11', 'f12', 'f13', 'f14', 'f15', 'f16', 'f20'] }],
    },
  },
});

/** Junta classes do Tailwind; em conflito (px-2 vs px-4), vale a última. */
export function cn(...entradas) {
  return juntar(clsx(entradas));
}
