import { Link } from 'react-router';
import { Badge, Card, CardHeader, EmptyState } from '../../components/ui';
import { SITUACAO_ATENDIMENTO, SITUACAO_DOCUMENTO, TIPO_DOCUMENTO } from '../../lib/dominio';
import { data, dataHora } from '../../lib/format';
import { GRUPOS, linkDoItem, textoDoPerfil } from './grupos';

/** Selo e data de cada linha, conforme o grupo. */
function detalhes(grupo, item) {
  if (grupo === 'sem_evolucao') {
    const s = SITUACAO_ATENDIMENTO[item.situacao];
    return { selo: <Badge tom={s?.tom}>{s?.rotulo}</Badge>, quando: dataHora(item.data_hora_agendada) };
  }
  if (grupo === 'ptd_pendente') {
    const s = SITUACAO_DOCUMENTO[item.situacao_ptd];
    return { selo: <Badge tom={s?.tom || 'perigo'}>{s ? `PTD ${s.rotulo.toLowerCase()}` : 'Sem PTD'}</Badge>, quando: dataHora(item.data_hora_agendada) };
  }
  const t = TIPO_DOCUMENTO[item.documento];
  const quando = item.documento === 'EVOLUCAO' || item.documento === 'PTD'
    ? `Atendimento ${dataHora(item.data_referencia)}`
    : item.data_referencia ? `Avaliação ${data(item.data_referencia)}` : `Alterado ${dataHora(item.data_hora_alteracao)}`;
  return { selo: <Badge tom={t?.tom}>{t?.rotulo}</Badge>, quando };
}

/** Uma lista do painel: cabeçalho com total e linhas clicáveis que abrem o documento/atendimento. */
export function GrupoPendencias({ grupo, perfil, lista, limite, id }) {
  const g = GRUPOS[grupo];
  const total = lista?.total ?? 0;
  return (
    <Card id={id} className="scroll-mt-20">
      <CardHeader
        titulo={textoDoPerfil(g.titulo, perfil)}
        descricao={textoDoPerfil(g.descricao, perfil)}
        acoes={<Badge tom={total ? 'alerta' : 'sucesso'}>{total}</Badge>}
      />
      {total === 0 ? (
        <EmptyState titulo={g.vazio} className="py-6" />
      ) : (
        <ul className="divide-y divide-borda">
          {lista.itens.map((item) => {
            const { selo, quando } = detalhes(grupo, item);
            return (
              <li key={`${item.documento || 'A'}-${item.id || item.id_atendimento}`}>
                <Link to={linkDoItem(grupo, item)} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-[15px] hover:bg-fundo">
                  {selo}
                  <span className="min-w-0 flex-1 truncate font-medium">{item.paciente}</span>
                  <span className="text-sm text-texto-suave">{quando}</span>
                </Link>
              </li>
            );
          })}
          {total > lista.itens.length && (
            <li className="px-4 py-3 text-sm text-texto-suave">Mostrando os {limite} mais antigos de {total}.</li>
          )}
        </ul>
      )}
    </Card>
  );
}
