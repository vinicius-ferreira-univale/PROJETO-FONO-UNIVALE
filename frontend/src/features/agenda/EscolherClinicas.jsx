import { LoadingState } from '../../components/ui';
import { cn } from '../../lib/cn';
import { useClinicasOpcoes } from './api';

/** Seleção de várias clínicas (botões que ligam/desligam). */
export function EscolherClinicas({ valor, onMudar, erro }) {
  const clinicas = useClinicasOpcoes();
  if (clinicas.isPending) return <LoadingState className="py-3" />;

  function alternar(id) {
    onMudar(valor.includes(id) ? valor.filter((v) => v !== id) : [...valor, id]);
  }

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Clínicas<span className="ml-0.5 text-perigo" aria-hidden="true">*</span></legend>
      <div className="flex flex-wrap gap-2">
        {(clinicas.data || []).map((c) => {
          const marcada = valor.includes(c.id_clinica);
          return (
            <button
              key={c.id_clinica}
              type="button"
              aria-pressed={marcada}
              onClick={() => alternar(c.id_clinica)}
              className={cn(
                'min-h-11 rounded-full border px-4 text-sm',
                marcada ? 'border-primaria bg-primaria-suave font-medium text-primaria' : 'border-borda hover:bg-superficie-2',
              )}
            >
              {marcada && '✓ '}{c.clinica}
            </button>
          );
        })}
      </div>
      {erro && <p className="mt-1.5 text-sm text-perigo">{erro}</p>}
    </fieldset>
  );
}
