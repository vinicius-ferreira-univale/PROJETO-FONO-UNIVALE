import { Link } from 'react-router';

export default function NaoEncontradoPage() {
  return (
    <main className="mx-auto flex min-h-tela max-w-xl flex-col items-start justify-center gap-3 px-4">
      <p className="text-sm font-medium text-texto-suave">Erro 404</p>
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-texto-suave">O endereço não existe ou foi alterado.</p>
      <Link to="/" className="font-medium text-primaria hover:underline">Voltar ao início</Link>
    </main>
  );
}
