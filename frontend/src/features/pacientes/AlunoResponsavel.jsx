import { useState } from 'react';
import {
  Alert, Badge, Button, Card, CardBody, CardHeader, Field, Icone, Modal, SeletorRegistros, Textarea, useToast,
} from '../../components/ui';
import { data, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useSessao } from '../auth/sessao';
import { useAlunosOpcoes, useTrocarAlunoResponsavel } from './api';

/** Janela de listagem dos alunos ativos (filtro por nome ou RA); clicar escolhe e fecha. */
function EscolherAluno({ atual, onEscolher, onFechar }) {
  const [busca, setBusca] = useState('');
  const termo = useAtrasado(busca.trim());
  const alunos = useAlunosOpcoes(termo);
  const itens = alunos.data || [];
  return (
    <SeletorRegistros
      titulo="Escolher aluno"
      descricao="Clique no aluno para escolhê-lo."
      busca={busca}
      onBusca={setBusca}
      placeholder="Filtrar por nome ou RA…"
      itens={itens}
      carregando={alunos.isFetching}
      erro={alunos.isError ? alunos.error.message : null}
      chave="id_aluno"
      principal={(a) => a.nome_completo}
      detalhe={(a) => `RA ${a.ra}`}
      jaEscolhido={(a) => a.id_aluno === atual?.id_aluno}
      rotuloJaEscolhido="Atual"
      vazio="Nenhum aluno ativo encontrado."
      aviso={itens.length >= 20 ? 'Mostrando os 20 primeiros. Digite parte do nome ou o RA para achar os outros.' : undefined}
      onEscolher={onEscolher}
      onFechar={onFechar}
    />
  );
}

function TrocarAluno({ paciente, atual, onFechar }) {
  const [escolhendo, setEscolhendo] = useState(true);
  const [escolhido, setEscolhido] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState(null);
  const trocar = useTrocarAlunoResponsavel(paciente.id_paciente);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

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
    <>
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
          {escolhido ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-primaria bg-primaria-suave px-3 py-2.5">
              <span className="min-w-0">
                <span className="block truncate font-medium">{escolhido.nome_completo}</span>
                <span className="block text-sm text-texto-suave">RA {escolhido.ra}</span>
              </span>
              <Button variante="secundaria" tamanho="sm" onClick={() => setEscolhendo(true)}>Trocar</Button>
            </div>
          ) : (
            <Button variante="secundaria" onClick={() => setEscolhendo(true)} className="self-start">
              <Icone nome="aluno" /> Escolher aluno
            </Button>
          )}
          {atual && (
            <Field rotulo="Motivo da troca" obrigatorio erro={porCampo.motivo} ajuda="Ex.: aluno formou, redistribuição de pacientes.">
              <Textarea rows={2} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            </Field>
          )}
        </div>
      </Modal>
      {escolhendo && (
        <EscolherAluno
          atual={atual}
          onEscolher={(a) => { setEscolhido(a); setEscolhendo(false); }}
          onFechar={() => setEscolhendo(false)}
        />
      )}
    </>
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
