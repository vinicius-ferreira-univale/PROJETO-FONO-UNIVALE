import { useState } from 'react';
import {
  Alert, Badge, Button, Card, CardHeader, EmptyState, Field, Icone, Modal, Select, Textarea, useToast,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import { TIPO_PARTICIPACAO } from '../../lib/dominio';
import { texto } from '../../lib/format';
import { EscolherAluno, EscolherProfessor } from '../pacientes/Seletores';
import { useAcoesEquipe } from './api';

// RF16: aluno executa ou acompanha; professor supervisiona (responsável, só um) ou acompanha.
const PARTICIPACOES = {
  aluno: ['EXECUTOU', 'ACOMPANHOU'],
  professor: ['SUPERVISIONOU', 'ACOMPANHOU'],
};
const opcoesParticipacao = (tipo) => PARTICIPACOES[tipo].map((v) => ({ valor: v, rotulo: TIPO_PARTICIPACAO[v].rotulo }));

function IncluirParticipante({ atendimento, onFechar }) {
  const temResponsavel = atendimento.equipe.some((p) => p.tipo_participacao === 'SUPERVISIONOU');
  const [tipo, setTipo] = useState(temResponsavel ? 'aluno' : 'professor');
  const [escolhido, setEscolhido] = useState(null);
  const [escolhendo, setEscolhendo] = useState(false);
  const [participacao, setParticipacao] = useState(temResponsavel ? 'EXECUTOU' : 'SUPERVISIONOU');
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState(null);
  const { incluir } = useAcoesEquipe(atendimento.id_atendimento);
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  const chave = tipo === 'aluno' ? 'id_aluno' : 'id_professor';
  const naEquipe = new Set(atendimento.equipe.map((p) => p[chave]).filter(Boolean));

  function trocarTipo(novo) {
    setTipo(novo);
    setEscolhido(null);
    setParticipacao(novo === 'aluno' ? 'EXECUTOU' : (temResponsavel ? 'ACOMPANHOU' : 'SUPERVISIONOU'));
  }

  async function salvar() {
    setErro(null);
    try {
      const r = await incluir.mutateAsync({ [chave]: escolhido[chave], tipo_participacao: participacao, observacao });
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
      titulo="Incluir na equipe"
      descricao={atendimento.paciente}
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button onClick={salvar} disabled={!escolhido} carregando={incluir.isPending}>Incluir</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Quem incluir">
          {[['professor', 'Professor'], ['aluno', 'Aluno']].map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              role="radio"
              aria-checked={tipo === valor}
              onClick={() => trocarTipo(valor)}
              className={cn('h-11 rounded-lg border text-[15px] font-medium', tipo === valor ? 'border-primaria bg-primaria-suave text-primaria' : 'border-borda hover:bg-superficie-2')}
            >
              {rotulo}
            </button>
          ))}
        </div>
        <Field rotulo={tipo === 'aluno' ? 'Aluno' : 'Professor'} obrigatorio>
          {escolhido ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-primaria bg-primaria-suave px-3 py-2.5">
              <span className="min-w-0">
                <span className="block truncate font-medium">{escolhido.nome_completo}</span>
                <span className="block text-sm text-texto-suave">{tipo === 'aluno' ? `RA ${escolhido.ra}` : texto(escolhido.registro_crfa)}</span>
              </span>
              <Button variante="secundaria" tamanho="sm" onClick={() => setEscolhendo(true)}>Trocar</Button>
            </div>
          ) : (
            <Button variante="secundaria" onClick={() => setEscolhendo(true)} className="self-start">
              <Icone nome={tipo === 'aluno' ? 'aluno' : 'professor'} /> {tipo === 'aluno' ? 'Escolher aluno' : 'Escolher professor'}
            </Button>
          )}
        </Field>
        <Field rotulo="Participação" obrigatorio erro={porCampo.tipo_participacao}>
          <Select value={participacao} onChange={(e) => setParticipacao(e.target.value)} opcoes={opcoesParticipacao(tipo)} />
        </Field>
        {tipo === 'professor' && participacao === 'SUPERVISIONOU' && temResponsavel && (
          <Alert tom="alerta">Este atendimento já tem professor responsável. Para trocar, mude a participação do atual para "Acompanhou" antes.</Alert>
        )}
        <Field rotulo="Observação" ajuda="Opcional. Ex.: substituiu a colega que faltou." erro={porCampo.observacao}>
          <Textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
        </Field>
      </div>
      {escolhendo && tipo === 'aluno' && (
        <EscolherAluno bloqueado={(a) => naEquipe.has(a.id_aluno)} rotuloBloqueado="Na equipe" onEscolher={(a) => { setEscolhido(a); setEscolhendo(false); }} onFechar={() => setEscolhendo(false)} />
      )}
      {escolhendo && tipo === 'professor' && (
        <EscolherProfessor bloqueado={(p) => naEquipe.has(p.id_professor)} rotuloBloqueado="Na equipe" onEscolher={(p) => { setEscolhido(p); setEscolhendo(false); }} onFechar={() => setEscolhendo(false)} />
      )}
    </Modal>
  );
}

function AlterarParticipante({ atendimento, participante, onFechar }) {
  const tipo = participante.id_aluno ? 'aluno' : 'professor';
  const [participacao, setParticipacao] = useState(participante.tipo_participacao);
  const [observacao, setObservacao] = useState(participante.observacao || '');
  const { alterar, remover } = useAcoesEquipe(atendimento.id_atendimento);
  const toast = useToast();
  const [erro, setErro] = useState(null);

  async function executar(acao) {
    setErro(null);
    try {
      const r = await acao();
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }
  const salvar = () => executar(() => alterar.mutateAsync({ idParticipante: participante.id_atendimento_participante, dados: { tipo_participacao: participacao, observacao } }));
  const tirar = () => executar(() => remover.mutateAsync(participante.id_atendimento_participante));

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={participante.nome}
      descricao={tipo === 'aluno' ? `Aluno · RA ${participante.ra}` : `Professor · ${texto(participante.registro_crfa)}`}
      rodape={(
        <>
          <Button variante="secundaria" className="mr-auto text-perigo" onClick={tirar} carregando={remover.isPending}>Remover da equipe</Button>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button onClick={salvar} carregando={alterar.isPending}>Salvar</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        {erro && <Alert tom="perigo">{erro.message}</Alert>}
        {participante.autor_evolucao ? <p className="text-sm text-texto-suave">Está como autor(a) da evolução deste atendimento.</p> : null}
        <Field rotulo="Participação" obrigatorio>
          <Select value={participacao} onChange={(e) => setParticipacao(e.target.value)} opcoes={opcoesParticipacao(tipo)} />
        </Field>
        <Field rotulo="Observação" ajuda="Opcional.">
          <Textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

/** Card "Equipe" da tela do atendimento. Quem tem EQUIPE_GERENCIAR inclui, altera e remove (AGENDADO ou REALIZADO). */
export function EquipeAtendimento({ atendimento, podeGerenciar }) {
  const [janela, setJanela] = useState(null);
  const editavel = podeGerenciar && ['AGENDADO', 'REALIZADO'].includes(atendimento.situacao);
  const semResponsavel = !atendimento.equipe.some((p) => p.tipo_participacao === 'SUPERVISIONOU');
  const fechar = () => setJanela(null);

  return (
    <Card retratil chave="atendimento-equipe" className="lg:col-span-2">
      <CardHeader
        titulo="Equipe"
        descricao={editavel ? 'Toque em uma pessoa para mudar a participação ou remover.' : undefined}
        acoes={editavel && <Button tamanho="sm" variante="secundaria" onClick={() => setJanela({ tipo: 'incluir' })}>Incluir</Button>}
      />
      {atendimento.situacao === 'AGENDADO' && semResponsavel && (
        <p className="px-4 pb-2 text-sm text-alerta">Sem professor responsável: inclua um (supervisionou) para poder marcar como realizado.</p>
      )}
      {atendimento.equipe.length === 0 ? (
        <EmptyState titulo="Equipe ainda não definida" />
      ) : (
        <ul className="divide-y divide-borda">
          {atendimento.equipe.map((p) => {
            const info = TIPO_PARTICIPACAO[p.tipo_participacao];
            const conteudo = (
              <>
                <span className="min-w-0">
                  <span className="block truncate text-[15px]">{p.nome}</span>
                  <span className="block text-sm text-texto-suave">
                    {p.ra ? `Aluno · RA ${p.ra}` : `Professor · ${texto(p.registro_crfa)}`}
                    {p.observacao ? ` · ${p.observacao}` : ''}
                  </span>
                </span>
                <Badge tom={info?.tom}>{info?.rotulo ?? p.tipo_participacao}</Badge>
              </>
            );
            return (
              <li key={p.id_atendimento_participante}>
                {editavel ? (
                  <button
                    type="button"
                    onClick={() => setJanela({ tipo: 'alterar', participante: p })}
                    className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-superficie-2"
                  >
                    {conteudo}
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2 px-4 py-2.5">{conteudo}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {janela?.tipo === 'incluir' && <IncluirParticipante atendimento={atendimento} onFechar={fechar} />}
      {janela?.tipo === 'alterar' && <AlterarParticipante atendimento={atendimento} participante={janela.participante} onFechar={fechar} />}
    </Card>
  );
}
