import { useState } from 'react';
import { Alert, Badge, Card, CardHeader, LoadingState, Page, PageHeader, useToast } from '../../components/ui';
import { cn } from '../../lib/cn';
import { ESCOPO, PERFIL } from '../../lib/dominio';
import { dataHora } from '../../lib/format';
import { usePermissoesPerfis, useDefinirPermissao } from './api';

const MODULOS = {
  PACIENTES: 'Pacientes',
  ATENDIMENTOS: 'Agenda e atendimentos',
  DOCUMENTOS: 'Documentos clínicos',
  CADASTROS: 'Cadastros',
  ACADEMICO: 'Acadêmico',
  AVISOS: 'Avisos',
  RELATORIOS: 'Relatórios',
  SISTEMA: 'Sistema',
};

const AJUDA_PERFIL = {
  COORDENADOR: 'A coordenação já tem tudo o que o perfil Professor tem; aqui ficam só as permissões a mais.',
  ALUNO: 'Para o aluno, "só os vinculados" = pacientes de quem é ou foi responsável, ou de cujo atendimento participou.',
};

/** Botões Não / Todos / Vinculados de uma permissão num perfil. Cada toque já salva. */
function Escolha({ permissao, valor, herdada, ocupado, onEscolher }) {
  const opcoes = [[null, 'Não'], ['TODOS', permissao.usa_escopo ? ESCOPO.TODOS.rotulo : 'Sim']];
  if (permissao.usa_escopo) opcoes.push(['VINCULADOS', ESCOPO.VINCULADOS.rotulo]);
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={permissao.descricao}>
      {opcoes.map(([v, rotulo]) => (
        <button
          key={rotulo}
          type="button"
          role="radio"
          aria-checked={valor === v}
          disabled={ocupado}
          onClick={() => valor !== v && onEscolher(v)}
          className={cn(
            'min-h-9 rounded-lg border px-3 text-sm font-medium disabled:opacity-60',
            valor === v
              ? (v ? 'border-primaria bg-primaria-suave text-primaria' : 'border-borda bg-superficie-2 text-texto')
              : 'border-borda text-texto-suave hover:bg-superficie-2',
          )}
        >
          {rotulo}
        </button>
      ))}
      {herdada && valor === null && <Badge tom="neutro" className="self-center">Já tem pelo perfil Professor</Badge>}
    </div>
  );
}

/** RF04: grade perfil × permissão (só para PERMISSAO_GERENCIAR). */
export default function PermissoesPage() {
  const consulta = usePermissoesPerfis();
  const definir = useDefinirPermissao();
  const toast = useToast();
  const [codigoPerfil, setCodigoPerfil] = useState('PROFESSOR');
  const [salvando, setSalvando] = useState(null);

  if (consulta.isPending) return <Page><LoadingState /></Page>;
  if (consulta.isError) {
    return (
      <Page>
        <PageHeader titulo="Permissões" />
        <Alert tom="perigo" titulo="Não foi possível carregar as permissões">{consulta.error.message}</Alert>
      </Page>
    );
  }

  const { perfis, permissoes, concessoes } = consulta.data;
  const perfil = perfis.find((p) => p.codigo === codigoPerfil) || perfis[0];
  const professor = perfis.find((p) => p.codigo === 'PROFESSOR');
  const daPerfil = (idPerfil) => new Map(concessoes.filter((c) => c.id_perfil === idPerfil).map((c) => [c.id_permissao, c]));
  const atuais = daPerfil(perfil.id_perfil);
  const doProfessor = perfil.codigo === 'COORDENADOR' && professor ? daPerfil(professor.id_perfil) : new Map();
  // Agrupa por módulo, na ordem em que a API devolve (sem Object.groupBy: celulares mais antigos não têm).
  const grupos = [...permissoes.reduce((mapa, p) => mapa.set(p.modulo, [...(mapa.get(p.modulo) || []), p]), new Map())];

  async function escolher(permissao, escopo) {
    setSalvando(permissao.id_permissao);
    try {
      const r = await definir.mutateAsync({ idPerfil: perfil.id_perfil, idPermissao: permissao.id_permissao, escopo });
      toast.sucesso(r.message);
    } catch (e) {
      toast.erro(e.message);
    } finally {
      setSalvando(null);
    }
  }

  return (
    <Page>
      <PageHeader titulo="Permissões" descricao="O que cada perfil pode fazer no sistema." />

      <Alert tom="info" className="mb-4">
        Cada mudança já fica salva e registrada na auditoria. Quem está com o sistema aberto passa a ver a mudança ao entrar de novo.
      </Alert>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Perfil">
        {perfis.map((p) => (
          <button
            key={p.id_perfil}
            type="button"
            role="tab"
            aria-selected={p.id_perfil === perfil.id_perfil}
            onClick={() => setCodigoPerfil(p.codigo)}
            className={cn(
              'h-11 rounded-lg border text-[15px] font-medium',
              p.id_perfil === perfil.id_perfil ? 'border-primaria bg-primaria-suave text-primaria' : 'border-borda hover:bg-superficie-2',
            )}
          >
            {PERFIL[p.codigo]?.rotulo ?? p.codigo}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-texto-suave">
        {perfil.descricao}. {AJUDA_PERFIL[perfil.codigo] || ''}
      </p>

      <div className="flex flex-col gap-4">
        {grupos.map(([modulo, itens]) => (
          <Card key={modulo}>
            <CardHeader titulo={MODULOS[modulo] ?? modulo} />
            <ul className="divide-y divide-borda">
              {itens.map((pm) => {
                const atual = atuais.get(pm.id_permissao);
                return (
                  <li key={pm.id_permissao} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <p className="text-[15px]">{pm.descricao}</p>
                      <p className="text-xs text-texto-suave">
                        {pm.codigo}
                        {atual?.alterado_por && ` · alterada por ${atual.alterado_por} em ${dataHora(atual.data_hora_alteracao)}`}
                      </p>
                    </div>
                    <Escolha
                      permissao={pm}
                      valor={atual?.escopo ?? null}
                      herdada={doProfessor.has(pm.id_permissao)}
                      ocupado={salvando === pm.id_permissao}
                      onEscolher={(escopo) => escolher(pm, escopo)}
                    />
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </Page>
  );
}
