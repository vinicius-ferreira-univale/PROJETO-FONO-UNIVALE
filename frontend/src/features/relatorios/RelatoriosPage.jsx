import { useNavigate, useSearchParams } from 'react-router';
import { Abas, Button, FiltroPeriodo, Icone, Page, PageHeader } from '../../components/ui';
import { cn } from '../../lib/cn';
import { AcademicoRelatorio } from './AcademicoRelatorio';
import { AgrupadoRelatorio } from './AgrupadoRelatorio';
import { AtendimentosRelatorio } from './AtendimentosRelatorio';
import { CancelamentosRelatorio } from './CancelamentosRelatorio';
import { GRUPOS, RELATORIOS, relatorioPorId } from './catalogo';
import { ExtensionistasRelatorio } from './ExtensionistasRelatorio';
import { FaltasRelatorio } from './FaltasRelatorio';
import { PacientesRelatorio } from './PacientesRelatorio';
import { PainelPeriodoRelatorio } from './PainelPeriodoRelatorio';
import { semestreAtual } from './periodo';

/**
 * Relatórios (Fase 13): abas por grupo (Atendimentos, Pacientes, Acadêmico) e, dentro de cada uma, etiquetas com os
 * relatórios. Relatório, período e situação ficam na URL (/relatorios?relatorio=por-clinica&inicio=…&fim=…).
 */
export default function RelatoriosPage() {
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const padrao = semestreAtual();
  const atual = relatorioPorId(params.get('relatorio'));
  const relatorio = atual.id;
  const periodo = { inicio: params.get('inicio') || padrao.inicio, fim: params.get('fim') || padrao.fim };
  const periodoValido = Boolean(periodo.inicio && periodo.fim && periodo.inicio <= periodo.fim);
  const situacao = params.get('situacao') || '';
  const dias = Number(params.get('dias')) || 90;
  const doGrupo = RELATORIOS.filter((r) => r.grupo === atual.grupo);

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    if (chave === 'relatorio') { novos.delete('situacao'); novos.delete('dias'); }
    setParams(novos, { replace: true });
  }

  // Impressão/PDF: a mesma folha para todos os relatórios, com o período e os filtros da tela.
  function imprimir() {
    const p = new URLSearchParams({ relatorio, inicio: periodo.inicio, fim: periodo.fim });
    if (situacao) p.set('situacao', situacao);
    if (relatorio === 'pacientes-sem-atendimento') p.set('dias', String(dias));
    navegar(`/imprimir/relatorios?${p}`);
  }

  const filtroPeriodo = <FiltroPeriodo inicio={periodo.inicio} fim={periodo.fim} onMudar={mudar} />;
  const comum = { periodo, periodoValido, filtroPeriodo };

  return (
    <Page>
      <PageHeader
        titulo="Relatórios"
        descricao={atual.titulo}
        acoes={<Button variante="secundaria" onClick={imprimir} disabled={!periodoValido}><Icone nome="documentos" /> Imprimir / PDF</Button>}
      />
      <Abas
        abas={GRUPOS}
        ativa={atual.grupo}
        onMudar={(g) => mudar('relatorio', RELATORIOS.find((r) => r.grupo === g).id)}
        rotulo="Grupo de relatórios"
      />
      {doGrupo.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Relatório">
          {doGrupo.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={r.id === relatorio}
              onClick={() => mudar('relatorio', r.id)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                r.id === relatorio ? 'border-primaria bg-primaria-suave text-primaria' : 'border-borda bg-superficie text-texto-suave hover:border-primaria hover:text-primaria',
              )}
            >
              {r.rotulo}
            </button>
          ))}
        </div>
      )}
      {relatorio === 'visao-painel' && <PainelPeriodoRelatorio {...comum} />}
      {relatorio === 'atendimentos' && <AtendimentosRelatorio {...comum} situacao={situacao} onSituacao={(v) => mudar('situacao', v)} />}
      {relatorio === 'por-clinica' && <AgrupadoRelatorio {...comum} tipos={['clinica']} chaveVisao="relatorio-por-clinica" />}
      {relatorio === 'por-professor' && <AgrupadoRelatorio {...comum} tipos={['professor']} chaveVisao="relatorio-por-professor" />}
      {relatorio === 'dia-horario' && (
        <AgrupadoRelatorio {...comum} tipos={['dia', 'horario']} chaveVisao="relatorio-dia-horario" titulos={{ dia: 'Por dia da semana', horario: 'Por horário' }} />
      )}
      {relatorio === 'cancelamentos' && <CancelamentosRelatorio {...comum} />}
      {relatorio.startsWith('pacientes-') && (
        <PacientesRelatorio key={relatorio} modo={relatorio.replace('pacientes-', '')} {...comum} dias={dias} onDias={(d) => mudar('dias', String(d))} />
      )}
      {relatorio === 'faltas' && <FaltasRelatorio {...comum} />}
      {relatorio === 'extensionistas' && <ExtensionistasRelatorio {...comum} />}
      {relatorio.startsWith('documentos-') && <DocumentosRelatorio key={relatorio} modo={relatorio.slice(11)} {...comum} />}
      {relatorio.startsWith('academico-') && <AcademicoRelatorio key={relatorio} modo={relatorio.replace('academico-', '')} {...comum} />}
    </Page>
  );
}
