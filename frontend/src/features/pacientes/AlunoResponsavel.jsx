import { useState } from 'react';
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Input, LoadingState, Modal, Textarea, useToast } from '../../components/ui';
import { cn } from '../../lib/cn';
import { data, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useSessao } from '../auth/sessao';
import { useAlunosOpcoes, useTrocarAlunoResponsavel } from './api';

function TrocarAluno({ paciente, atual, onFechar }) {
  const [busca, setBusca] = useState('');
  const buscaAtrasada = useAtrasado(busca.trim());
  const [escolhido, setEscolhido] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState(null);
  const alunos = useAlunosOpcoes(buscaAtrasada);
  const trocar = useTrocarAlunoResponsavel(paciente.id_paciente);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};
  const opcoes = (alunos.data || []).filter((a) => a.id_aluno !== atual?.id_aluno);

  async function salvar() {
    setErro(null);
    try {
      const r = await trocar.mutateAsync({ id_aluno: escolhido.id_aluno, motivo });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={atual ? 'Trocar aluno responsável' : 'Definir aluno responsável'}
      descricao={paciente.nome_completo}
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button onClick={salvar} disabled={!escolhido} carregando={trocar.isPending}>Confirmar</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        {atual && <p className="text-sm text-texto-suave">Atual: <strong className="text-texto">{atual.aluno}</strong> desde {data(atual.data_inicio)}.</p>}
        <Field rotulo="Buscar aluno" ajuda="Nome ou RA.">
          <Input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </Field>
        {alunos.isPending ? <LoadingState className="py-3" /> : (
          <ul className="flex max-h-56 flex-col gap-1 overflow-y-auto">
            {opcoes.length === 0 && <li className="py-2 text-sm text-texto-suave">Nenhum aluno ativo encontrado.</li>}
            {opcoes.map((a) => (
              <li key={a.id_aluno}>
                <button
                  type="button"
                  onClick={() => setEscolhido(a)}
                  className={cn('w-full rounded-lg border px-3 py-2 text-left', escolhido?.id_aluno === a.id_aluno ? 'border-primaria bg-primaria-suave' : 'border-borda hover:bg-superficie-2')}
                >
                  <span className="font-medium">{a.nome_completo}</span>
                  <span className="ml-2 text-sm text-texto-suave">RA {a.ra}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {atual && (
          <Field rotulo="Motivo da troca" obrigatorio erro={porCampo.motivo} ajuda="Ex.: aluno formou, redistribuição de pacientes.">
            <Textarea rows={2} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          </Field>
        )}
      </div>
    </Modal>
  );
}

/** Seção "Aluno responsável" da ficha: atual, troca (com motivo) e histórico. */
export function AlunoResponsavel({ paciente }) {
  const { pode } = useSessao();
  const [trocando, setTrocando] = useState(false);
  const historico = paciente.alunos_historico || [];
  const atual = historico.find((h) => h.responsavel_atual);
  const anteriores = historico.filter((h) => !h.responsavel_atual);

  return (
    <Card>
      <CardHeader
        titulo="Aluno responsável"
        acoes={pode('ALUNO_RESPONSAVEL_TROCAR') && (
          <Button tamanho="sm" variante="secundaria" onClick={() => setTrocando(true)}>{atual ? 'Trocar' : 'Definir'}</Button>
        )}
      />
      <CardBody className="flex flex-col gap-3">
        {atual ? (
          <div>
            <p className="font-medium">{atual.aluno}</p>
            <p className="text-sm text-texto-suave">RA {atual.ra} · desde {data(atual.data_inicio)}</p>
          </div>
        ) : (
          <p className="text-texto-suave">Nenhum aluno responsável definido.</p>
        )}

        {anteriores.length > 0 && (
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-primaria">
              Histórico ({anteriores.length})
            </summary>
            <ol className="mt-1 flex flex-col gap-2 border-l-2 border-borda pl-3">
              {anteriores.map((h) => (
                <li key={h.id_paciente_aluno} className="text-sm">
                  <p className="font-medium">{h.aluno} <Badge className="ml-1">{data(h.data_inicio)} a {data(h.data_fim)}</Badge></p>
                  <p className="text-texto-suave">Motivo: {texto(h.motivo_alteracao)}</p>
                </li>
              ))}
            </ol>
          </details>
        )}
      </CardBody>
      {trocando && <TrocarAluno paciente={paciente} atual={atual} onFechar={() => setTrocando(false)} />}
    </Card>
  );
}
