import { useTema } from '../../lib/tema';

// Tela provisória: mostra que o tema e os tokens funcionam. Vira o painel inicial na etapa 8.9.
export default function InicioPage() {
  const { tema, alternar } = useTema();

  return (
    <main className="mx-auto flex min-h-tela max-w-xl flex-col justify-center gap-6 px-4 py-10">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-primaria">Clínica-Escola de Fonoaudiologia · UNIVALE</p>
        <h1 className="mt-1 text-3xl font-semibold">APP FONO</h1>
        <p className="mt-2 text-texto-suave">Agenda, prontuário e documentos clínicos com aprovação do professor.</p>
      </div>

      <div className="rounded-xl border border-borda bg-superficie p-4">
        <p className="text-sm text-texto-suave">Tema atual: <strong className="text-texto">{tema}</strong></p>
        <button
          type="button"
          onClick={alternar}
          className="mt-3 rounded-lg bg-primaria px-4 py-2 font-medium text-primaria-texto hover:bg-primaria-forte"
        >
          Alternar tema
        </button>
      </div>
    </main>
  );
}
