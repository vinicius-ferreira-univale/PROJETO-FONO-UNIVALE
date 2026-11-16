import { useEffect, useRef, useState } from 'react';
import {
  Alert, BadgeSituacao, Button, Card, CardBody, CardHeader, Checkbox, LoadingState, Textarea, useToast,
} from '../../components/ui';
import { copiarTexto } from '../../lib/copiar';
import { TIPO_PARTICIPACAO, rotulo } from '../../lib/dominio';
import { dataHora, nomeCurto } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useConfiguracoesPublicas, useModelosTexto } from '../sistema/api';
import { useEvolucao, useSalvarEvolucao } from './api';
import { aoInserirNaEvolucao } from './eventos';

/** Evolução do atendimento: modelos de texto, aprovação, cópia para o Vivver, autores e versões. */
export function EvolucaoEditor({ idAtendimento }) {
  const { usuario, pode } = useSessao();
  const consulta = useEvolucao(idAtendimento);
  const podeEditar = pode('DOCUMENTO_EDITAR') || pode('DOCUMENTO_APROVAR');
  const modelos = useModelosTexto(false, podeEditar);
  const vivverUrl = useConfiguracoesPublicas().data?.vivver_url;
  const salvar = useSalvarEvolucao(idAtendimento);
  const toast = useToast();
  const campo = useRef(null);
  const [texto, setTexto] = useState('');
  const [autores, setAutores] = useState([]);
  const [erro, setErro] = useState(null);

  const evolucao = consulta.data?.evolucao;
  const equipe = consulta.data?.equipe || [];
  const versoes = consulta.data?.versoes || [];

  // Carrega o texto salvo quando a evolução chega (ou muda depois de salvar).
  useEffect(() => {
    if (!consulta.data) return;
    setTexto(evolucao?.texto || '');
    setAutores(equipe.filter((p) => p.autor_evolucao).map((p) => p.id_atendimento_participante));
  }, [consulta.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Texto vindo de outra parte da tela (ex.: resultado do PTD): entra onde está o cursor (ou no fim).
  useEffect(() => aoInserirNaEvolucao((trecho) => {
    const el = campo.current;
    setTexto((atual) => {
      const pos = el && document.activeElement === el ? el.selectionStart : atual.length;
      const antes = atual.slice(0, pos);
      const separador = antes && !/\s$/.test(antes) ? '\n' : '';
      return `${antes}${separador}${trecho}${atual.slice(pos)}`;
    });
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }), []);

  if (consulta.isPending) return <Card><LoadingState /></Card>;
  if (consulta.isError) return <Alert tom="perigo" titulo="Não foi possível carregar a evolução">{consulta.error.message}</Alert>;

  const podeAprovar = pode('DOCUMENTO_APROVAR') && usuario.perfil === 'PROFESSOR';
  const situacao = evolucao?.situacao;
  const emRascunho = !evolucao || situacao === 'RASCUNHO';
  const alterado = texto !== (evolucao?.texto || '');

  /** Insere o texto do modelo onde está o cursor (ou no fim). */
  function inserirModelo(modelo) {
    const el = campo.current;
    const inicio = el?.selectionStart ?? texto.length;
    const fim = el?.selectionEnd ?? texto.length;
    const antes = texto.slice(0, inicio);
    const separador = antes && !/\s$/.test(antes) ? ' ' : '';
    const novo = `${antes}${separador}${modelo.texto}${texto.slice(fim)}`;
    setTexto(novo);
    requestAnimationFrame(() => {
      const pos = inicio + separador.length + modelo.texto.length;
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  }

  async function executar(acao) {
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ texto, acao, autores: equipe.length ? autores : undefined });
      toast.sucesso(r.message);
    } catch (e) {
      setErro(e);
    }
  }

  async function copiar() {
    const ok = await copiarTexto(texto);
    if (ok) toast.sucesso('Evolução copiada. Cole no Vivver.');
    else toast.erro('Não foi possível copiar. Selecione o texto e copie manualmente.');
  }

  return (
    <Card>
      <CardHeader
        titulo="Evolução"
        descricao={evolucao
          ? [
            `Criada por ${nomeCurto(evolucao.criado_por)} em ${dataHora(evolucao.data_hora_criacao)}`,
            evolucao.alterado_por && `alterada por ${nomeCurto(evolucao.alterado_por)} em ${dataHora(evolucao.data_hora_ultima_alteracao)}`,
            evolucao.aprovado_por && `aprovada por ${nomeCurto(evolucao.aprovado_por)} em ${dataHora(evolucao.data_hora_aprovacao)}`,
          ].filter(Boolean).join(' · ')
          : 'Obrigatória para todo atendimento, inclusive falta e cancelamento.'}
        acoes={situacao && <BadgeSituacao situacao={situacao} />}
      />
      <CardBody className="flex flex-col gap-3">
        {erro && <Alert tom="perigo">{erro.porCampo?.texto || erro.message}</Alert>}

        {podeEditar && (modelos.data || []).length > 0 && (
          <div className="flex flex-wrap gap-2" aria-label="Modelos de texto">
            {modelos.data.map((m) => (
              <button
                key={m.id_modelo_texto}
                type="button"
                onClick={() => inserirModelo(m)}
                className="min-h-9 rounded-lg border border-primaria/40 bg-primaria-suave px-3 text-sm font-medium text-primaria hover:bg-primaria/15"
              >
                {m.nome_botao}
              </button>
            ))}
          </div>
        )}

        <Textarea
          ref={campo}
          rows={8}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          readOnly={!podeEditar}
          placeholder={podeEditar ? 'Relato do atendimento…' : 'Ainda sem evolução.'}
          aria-label="Texto da evolução"
        />

        {podeEditar && equipe.length > 0 && (
          <fieldset>
            <legend className="mb-1 text-sm font-medium">Quem escreveu</legend>
            <div className="flex flex-wrap gap-x-4">
              {equipe.map((p) => (
                <Checkbox
                  key={p.id_atendimento_participante}
                  rotulo={`${nomeCurto(p.nome)} (${rotulo(TIPO_PARTICIPACAO, p.tipo_participacao).toLowerCase()})`}
                  checked={autores.includes(p.id_atendimento_participante)}
                  onChange={(e) => setAutores((lista) => (e.target.checked
                    ? [...lista, p.id_atendimento_participante]
                    : lista.filter((x) => x !== p.id_atendimento_participante)))}
                />
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variante="secundaria" onClick={copiar} disabled={!texto}>Copiar evolução</Button>
            {vivverUrl && (
              <Button variante="fantasma" onClick={() => window.open(vivverUrl, '_blank', 'noopener,noreferrer')}>Abrir Vivver</Button>
            )}
          </div>
          {podeEditar && (
            <div className="flex flex-col gap-2 sm:flex-row">
              {emRascunho && (
                <Button variante="secundaria" onClick={() => executar('SALVAR_RASCUNHO')} carregando={salvar.isPending && salvar.variables?.acao === 'SALVAR_RASCUNHO'} disabled={!texto.trim()}>
                  Salvar rascunho
                </Button>
              )}
              {(!podeAprovar || alterado || emRascunho) && (
                <Button
                  variante={podeAprovar ? 'secundaria' : 'primaria'}
                  onClick={() => executar('ENVIAR')}
                  carregando={salvar.isPending && salvar.variables?.acao === 'ENVIAR'}
                  disabled={!texto.trim() || (!alterado && situacao === 'AGUARDANDO_APROVACAO')}
                >
                  {podeAprovar ? 'Salvar sem aprovar' : 'Enviar para aprovação'}
                </Button>
              )}
              {podeAprovar && (
                <Button onClick={() => executar('APROVAR')} carregando={salvar.isPending && salvar.variables?.acao === 'APROVAR'} disabled={!texto.trim() || (!alterado && situacao === 'APROVADO')}>
                  {situacao === 'APROVADO' ? 'Salvar e manter aprovada' : 'Aprovar'}
                </Button>
              )}
            </div>
          )}
        </div>

        {versoes.length > 0 && (
          <details>
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-primaria">Versões anteriores ({versoes.length})</summary>
            <ol className="mt-1 flex flex-col gap-3 border-l-2 border-borda pl-3">
              {versoes.map((v) => (
                <li key={v.id_evolucao_historico} className="text-sm">
                  <p className="text-texto-suave">Alterada por {nomeCurto(v.alterado_por)} em {dataHora(v.data_hora_alteracao)}. Antes:</p>
                  <p className="mt-1 whitespace-pre-wrap">{v.texto_anterior}</p>
                </li>
              ))}
            </ol>
          </details>
        )}
      </CardBody>
    </Card>
  );
}
