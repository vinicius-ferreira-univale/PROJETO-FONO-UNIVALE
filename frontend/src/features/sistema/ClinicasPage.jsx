import { useState } from 'react';
import {
  AcoesLinha, Alert, Badge, Button, Card, Cartoes, Checkbox, Confirmar, Detalhes, EmptyState, Field, Icone, Input, LoadingState, Modal,
  Page, PageHeader, Tabela, useToast,
} from '../../components/ui';
import { SITUACAO_CADASTRO } from '../../lib/dominio';
import { plural } from '../../lib/format';
import { useClinicas, useSalvarClinica } from './api';

function FormClinica({ clinica, onFechar }) {
  const [nome, setNome] = useState(clinica?.clinica || '');
  const [ativa, setAtiva] = useState(clinica ? clinica.situacao === 'ATIVO' : true);
  const [erro, setErro] = useState(null);
  const salvar = useSalvarClinica();
  const toast = useToast();

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    const dados = { clinica: nome };
    if (clinica) dados.situacao = ativa ? 'ATIVO' : 'INATIVO';
    try {
      const r = await salvar.mutateAsync({ id: clinica?.id_clinica, dados });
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
      titulo={clinica ? 'Editar clínica' : 'Nova clínica'}
      tamanho="sm"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-clinica" carregando={salvar.isPending}>Salvar</Button></>)}
    >
      <form id="form-clinica" onSubmit={enviar} className="flex flex-col gap-4">
        {erro && !erro.porCampo?.clinica && <Alert tom="perigo">{erro.message}</Alert>}
        <Field rotulo="Nome da clínica" obrigatorio erro={erro?.porCampo?.clinica} ajuda="Ex.: Voz, Linguagem Infantil, Motricidade Orofacial.">
          <Input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={50} autoFocus />
        </Field>
        {clinica && (
          <Checkbox rotulo="Ativa (aparece ao agendar)" checked={ativa} onChange={(e) => setAtiva(e.target.checked)} />
        )}
      </form>
    </Modal>
  );
}

/** Liga/desliga a clínica (lixeira = inativar, ADR-19). */
function MudarSituacao({ clinica, onFechar }) {
  const salvar = useSalvarClinica();
  const toast = useToast();
  const inativar = clinica.situacao === 'ATIVO';
  async function confirmar() {
    try {
      const r = await salvar.mutateAsync({ id: clinica.id_clinica, dados: { situacao: inativar ? 'INATIVO' : 'ATIVO' } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Confirmar
      titulo={inativar ? `Inativar a clínica ${clinica.clinica}?` : `Reativar a clínica ${clinica.clinica}?`}
      mensagem={inativar
        ? 'Ela deixa de aparecer ao agendar. Os atendimentos antigos continuam com ela, e você pode reativar quando quiser.'
        : 'Ela volta a aparecer ao agendar.'}
      rotuloConfirmar={inativar ? 'Inativar' : 'Reativar'}
      perigo={inativar}
      carregando={salvar.isPending}
      onConfirmar={confirmar}
      onFechar={onFechar}
    />
  );
}

/** Cadastro de clínicas (RF49). Inativar tira a clínica da agenda; atendimentos antigos continuam com ela. */
export default function ClinicasPage() {
  const consulta = useClinicas();
  const [janela, setJanela] = useState(null); // { tipo: 'nova' | 'ver' | 'editar' | 'situacao', clinica? }
  const lista = consulta.data || [];
  const fechar = () => setJanela(null);

  const acoes = (c) => (
    <AcoesLinha
      nome={c.clinica}
      onVer={() => setJanela({ tipo: 'ver', clinica: c })}
      onEditar={() => setJanela({ tipo: 'editar', clinica: c })}
      onInativar={c.situacao === 'ATIVO' ? () => setJanela({ tipo: 'situacao', clinica: c }) : undefined}
      onReativar={c.situacao !== 'ATIVO' ? () => setJanela({ tipo: 'situacao', clinica: c }) : undefined}
    />
  );
  const situacao = (c) => <Badge tom={SITUACAO_CADASTRO[c.situacao]?.tom}>{SITUACAO_CADASTRO[c.situacao]?.rotulo}</Badge>;
  const colunas = [
    { titulo: 'Clínica', render: (c) => <span className="font-medium">{c.clinica}</span> },
    { titulo: 'Atendimentos', render: (c) => c.atendimentos, direita: true },
    { titulo: 'Situação', render: situacao },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-36' },
  ];

  return (
    <Page>
      <PageHeader
        titulo="Clínicas"
        descricao="As clínicas (exames) que podem ser escolhidas ao agendar um atendimento."
        acoes={<Button onClick={() => setJanela({ tipo: 'nova' })}><Icone nome="adicionar" /> Nova clínica</Button>}
      />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhuma clínica cadastrada" /></Card>}
      {lista.length > 0 && (
        <>
          <div className="hidden md:block">
            <Tabela colunas={colunas} linhas={lista} chave="id_clinica" onLinha={(c) => setJanela({ tipo: 'ver', clinica: c })} />
          </div>
          <div className="md:hidden">
            <Cartoes
              linhas={lista}
              chave="id_clinica"
              onLinha={(c) => setJanela({ tipo: 'ver', clinica: c })}
              acoes={acoes}
              render={(c) => (
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-medium">{c.clinica}</span>
                    <span className="mt-0.5 block text-sm text-texto-suave">{plural(c.atendimentos, 'atendimento')}</span>
                  </span>
                  {situacao(c)}
                </span>
              )}
            />
          </div>
        </>
      )}
      {janela?.tipo === 'ver' && (
        <Modal
          aberto
          onFechar={fechar}
          titulo={janela.clinica.clinica}
          tamanho="sm"
          rodape={(<><Button variante="secundaria" onClick={fechar}>Fechar</Button><Button onClick={() => setJanela({ tipo: 'editar', clinica: janela.clinica })}><Icone nome="editar" /> Editar</Button></>)}
        >
          <Detalhes itens={[
            { rotulo: 'Clínica', valor: janela.clinica.clinica },
            { rotulo: 'Situação', valor: situacao(janela.clinica) },
            { rotulo: 'Atendimentos', valor: plural(janela.clinica.atendimentos, 'atendimento') },
          ]}
          />
        </Modal>
      )}
      {(janela?.tipo === 'nova' || janela?.tipo === 'editar') && <FormClinica clinica={janela.clinica || null} onFechar={fechar} />}
      {janela?.tipo === 'situacao' && <MudarSituacao clinica={janela.clinica} onFechar={fechar} />}
    </Page>
  );
}
