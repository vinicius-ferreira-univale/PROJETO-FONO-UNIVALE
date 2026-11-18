import { Button } from './Button';
import { Icone } from './Icone';
import { Modal } from './Modal';
import { cn } from '../../lib/cn';

// Padrão das listas (Fase 12, ADR-19): ícones Ver / Editar / Inativar (lixeira) em cada registro.
// "Excluir" = INATIVAR com confirmação: o registro sai das listas de escolha, mas o histórico fica (LGPD) e dá para reativar.
// Documento clínico e paciente nunca são apagados: essas listas não recebem a lixeira.

function BotaoAcao({ icone, rotulo, onClick, perigo }) {
  return (
    <button
      type="button"
      title={rotulo}
      aria-label={rotulo}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onKeyDown={(e) => e.stopPropagation()}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg text-texto-suave transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria',
        perigo ? 'hover:bg-perigo-suave hover:text-perigo' : 'hover:bg-primaria-suave hover:text-primaria',
      )}
    >
      <Icone nome={icone} className="h-[18px] w-[18px]" />
    </button>
  );
}

/**
 * Ícones de ação de um registro. Passe só as ações que valem para ele.
 * <AcoesLinha nome="Clínica Voz" onVer={…} onEditar={…} onInativar={ativo ? … : undefined} onReativar={!ativo ? … : undefined} />
 */
export function AcoesLinha({ nome, onVer, onEditar, onInativar, onReativar, className }) {
  const sufixo = nome ? `: ${nome}` : '';
  return (
    <span className={cn('inline-flex items-center justify-end gap-0.5', className)}>
      {onVer && <BotaoAcao icone="visualizar" rotulo={`Visualizar${sufixo}`} onClick={onVer} />}
      {onEditar && <BotaoAcao icone="editar" rotulo={`Editar${sufixo}`} onClick={onEditar} />}
      {onInativar && <BotaoAcao icone="excluir" rotulo={`Inativar${sufixo}`} onClick={onInativar} perigo />}
      {onReativar && <BotaoAcao icone="reativar" rotulo={`Reativar${sufixo}`} onClick={onReativar} />}
    </span>
  );
}

/**
 * Janela de confirmação (ex.: inativar). A ação só acontece em "Confirmar".
 * <Confirmar titulo="Inativar clínica?" mensagem="…" rotuloConfirmar="Inativar" perigo carregando={…} onConfirmar={…} onFechar={…} />
 */
export function Confirmar({ titulo, mensagem, rotuloConfirmar = 'Confirmar', perigo = false, carregando, onConfirmar, onFechar }) {
  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={titulo}
      tamanho="sm"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Voltar</Button>
          <Button variante={perigo ? 'perigo' : 'primaria'} onClick={onConfirmar} carregando={carregando}>{rotuloConfirmar}</Button>
        </>
      )}
    >
      <div className="flex gap-3">
        <span className={cn('inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full', perigo ? 'bg-perigo-suave text-perigo' : 'bg-primaria-suave text-primaria')}>
          <Icone nome={perigo ? 'excluir' : 'reativar'} />
        </span>
        <div className="text-[15px] text-texto-suave">{mensagem}</div>
      </div>
    </Modal>
  );
}

/** Dados de um registro, só leitura (janela "Visualizar"). itens: [{ rotulo, valor, largo? }] */
export function Detalhes({ itens }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {itens.map((i) => (
        <div key={i.rotulo} className={cn('min-w-0', i.largo && 'sm:col-span-2')}>
          <dt className="text-xs font-medium uppercase tracking-wide text-texto-suave">{i.rotulo}</dt>
          <dd className="mt-1 whitespace-pre-line break-words text-[15px]">{i.valor ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
