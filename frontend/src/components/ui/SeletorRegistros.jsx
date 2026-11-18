import { cn } from '../../lib/cn';
import { Badge } from './Badge';
import { Button } from './Button';
import { LoadingState } from './Estados';
import { Input } from './Field';
import { Modal } from './Modal';

/**
 * Janela de escolha (12.15): lista todos os registros, com filtro por nome no topo.
 * Clicar num registro chama onEscolher(item) — quem chama fecha a janela e usa o item na tela anterior.
 * Padrão para todo "escolher X de um cadastro" (responsável do paciente, aluno responsável…).
 *
 * <SeletorRegistros titulo="Escolher responsável" busca={b} onBusca={setB} itens={lista} chave="id_responsavel"
 *   principal={(r) => r.nome_completo} detalhe={(r) => '…'} jaEscolhido={(r) => bool} onEscolher={…} onFechar={…} />
 */
export function SeletorRegistros({
  titulo, descricao, busca, onBusca, placeholder = 'Filtrar pelo nome…', itens = [], carregando, erro, chave,
  principal, detalhe, jaEscolhido, rotuloJaEscolhido = 'Já adicionado', aviso, vazio = 'Nenhum registro encontrado.',
  acaoExtra, onEscolher, onFechar,
}) {
  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={titulo}
      descricao={descricao}
      tamanho="lg"
      rodape={(
        <>
          {acaoExtra}
          <Button variante="secundaria" onClick={onFechar}>Fechar</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="relative">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <Input type="search" value={busca} onChange={(e) => onBusca(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-11 pl-9" autoFocus />
        </div>
        {carregando && itens.length === 0 && <LoadingState className="py-6" />}
        {erro && <p className="text-sm text-perigo">{erro}</p>}
        {!carregando && !erro && itens.length === 0 && <p className="py-6 text-center text-sm text-texto-suave">{vazio}</p>}
        {itens.length > 0 && (
          <ul className="flex max-h-[55dvh] flex-col gap-1.5 overflow-y-auto pr-1">
            {itens.map((item) => {
              const bloqueado = jaEscolhido?.(item);
              return (
                <li key={item[chave]}>
                  <button
                    type="button"
                    disabled={bloqueado}
                    onClick={() => onEscolher(item)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-lg border border-borda px-3 py-2.5 text-left transition-colors',
                      bloqueado ? 'cursor-not-allowed opacity-60' : 'hover:border-primaria hover:bg-primaria-suave',
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{principal(item)}</span>
                      {detalhe && <span className="block truncate text-sm text-texto-suave">{detalhe(item)}</span>}
                    </span>
                    {bloqueado && <Badge>{rotuloJaEscolhido}</Badge>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {aviso && <p className="text-xs text-texto-suave">{aviso}</p>}
      </div>
    </Modal>
  );
}
