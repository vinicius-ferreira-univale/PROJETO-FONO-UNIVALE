import { useNavigate, useSearchParams } from 'react-router';
import { Abas, Button, FiltroPeriodo, Icone, Page, PageHeader } from '../../components/ui';
import { cn } from '../../lib/cn';
import { AcademicoRelatorio } from './AcademicoRelatorio';
import { AgrupadoRelatorio } from './AgrupadoRelatorio';
import { AtendimentosRelatorio } from './AtendimentosRelatorio';
import { CancelamentosRelatorio } from './CancelamentosRelatorio';
import { DocumentosRelatorio } from './DocumentosRelatorio';
import { GRUPOS, RELATORIOS, relatorioPorId } from './catalogo';
import { ExtensionistasRelatorio } from './ExtensionistasRelatorio';
import { FaltasRelatorio } from './FaltasRelatorio';
import { PacientesRelatorio } from './PacientesRelatorio';
import { PainelPeriodoRelatorio } from './PainelPeriodoRelatorio';
import { colunasLembradas, lembrarColunas } from './colunas';
import { semestreAtual } from './periodo';
import { RelatorioTabela } from './RelatorioTabela';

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
  // Tabela (o mesmo que sai na impressão) é o padrão; "Gráficos e detalhes" mostra as telas com gráficos e links.
  const verGraficos = params.get('ver') === 'graficos';
  // Colunas escolhidas: da URL; sem nada na URL, as que ficaram guardadas no navegador para este relatório.
  const colunas = params.has('colunas') ? params.get('colunas') : colunasLembradas(relatorio);

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    if (chave === 'relatorio') { novos.delete('situacao'); novos.delete('dias'); novos.delete('colunas'); }
    setParams(novos, { replace: true });
  }

  // Impressão/PDF: a mesma folha para todos os relatórios, com o período e os filtros da tela.
  function imprimir() {
    const p = new URLSearchParams({ relatorio, inicio: periodo.inicio, fim: periodo.fim });
    if (situacao) p.set('situacao', situacao);
    if (relatorio === 'pacientes-sem-atendimento') p.set('dias', String(dias));
    if (colunas) p.set('colunas', colunas);
    navegar(`/imprimir/relatorios?${p}`);
  }

  const botaoVisao = (graficos, texto) => (
    <button
      type="button"
      role="radio"
      aria-checked={verGraficos === graficos}
      onClick={() => mudar('ver', graficos ? 'graficos' : '')}
      className={cn(
        'rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors',
        verGraficos === graficos ? 'bg-primaria text-primaria-texto shadow-cartao' : 'text-texto-suave hover:text-primaria',
      )}
    >
      {texto}
    </button>
  );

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
      <div className="mb-4 inline-flex gap-1 rounded-xl border border-borda bg-superficie p-1" role="radiogroup" aria-label="Como ver o relatório">
        {botaoVisao(false, 'Tabela (como sai na impressão)')}
        {botaoVisao(true, 'Gráficos e detalhes')}
      </div>
      {!verGraficos && (
        <RelatorioTabela
          relatorio={atual}
          {...comum}
          situacao={situacao}
          onSituacao={(v) => mudar('situacao', v)}
          dias={dias}
          onDias={(d) => mudar('dias', String(d))}
          colunas={colunas}
          onColunas={(texto) => {
            lembrarColunas(relatorio, texto);
            const novos = new URLSearchParams(params);
            novos.set('colunas', texto);
            setParams(novos, { replace: true });
          }}
        />
      )}
      {verGraficos && relatorio === 'visao-painel' && <PainelPeriodoRelatorio {...comum} />}
      {verGraficos && relatorio === 'atendimentos' && <AtendimentosRelatorio {...comum} situacao={situacao} onSituacao={(v) => mudar('situacao', v)} />}
      {verGraficos && relatorio === 'por-clinica' && <AgrupadoRelatorio {...comum} tipos={['clinica']} chaveVisao="relatorio-por-clinica" />}
      {verGraficos && relatorio === 'por-professor' && <AgrupadoRelatorio {...comum} tipos={['professor']} chaveVisao="relatorio-por-professor" />}
      {verGraficos && relatorio === 'dia-horario' && (
        <AgrupadoRelatorio {...comum} tipos={['dia', 'horario']} chaveVisao="relatorio-dia-horario" titulos={{ dia: 'Por dia da semana', horario: 'Por horário' }} />
      )}
      {verGraficos && relatorio === 'cancelamentos' && <CancelamentosRelatorio {...comum} />}
      {verGraficos && relatorio.startsWith('pacientes-') && (
        <PacientesRelatorio key={relatorio} modo={relatorio.replace('pacientes-', '')} {...comum} dias={dias} onDias={(d) => mudar('dias', String(d))} />
      )}
      {verGraficos && relatorio === 'faltas' && <FaltasRelatorio {...comum} />}
      {verGraficos && relatorio === 'extensionistas' && <ExtensionistasRelatorio {...comum} />}
      {verGraficos && relatorio.startsWith('documentos-') && <DocumentosRelatorio key={relatorio} modo={relatorio.slice(11)} {...comum} />}
      {verGraficos && relatorio.startsWith('academico-') && <AcademicoRelatorio key={relatorio} modo={relatorio.replace('academico-', '')} {...comum} />}
    </Page>
  );
}
