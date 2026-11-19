// Mensagem pelo WhatsApp (13.12): clique no número → escolhe o motivo → o texto vem pronto (editável) → abre o
// WhatsApp (wa.me) com a mensagem. Só textos administrativos (agenda, contato); nada clínico (LGPD, HARNESS).
// Os textos de cada motivo são configuráveis (Configurações → Mensagens de WhatsApp).
import { useState } from 'react';
import { Alert, Button, Field, Icone, Modal, Select, Textarea } from '../../components/ui';
import { cn } from '../../lib/cn';
import { somarDias } from '../../lib/datas';
import { data, dataHora, diaSemana, hojeISO, hora, nomeCurto, telefone } from '../../lib/format';
import { useAgenda } from '../agenda/api';
import { useConfiguracoesPublicas } from './api';
import { linkWhatsApp, useNomes } from './identidade';

/** Motivos, na ordem dos botões. `consulta`: precisa de um atendimento (AGENDADO ou FALTOU). */
export const MOTIVOS = [
  {
    id: 'lembrete',
    rotulo: 'Lembrete de consulta',
    consulta: 'AGENDADO',
    padrao: 'Olá, {nome}! Aqui é da {nome_clinica}. Lembramos da consulta de {paciente} na {dia}, {data}, às {hora} ({clinica}). Por favor, confirme a presença respondendo esta mensagem. Obrigado!',
  },
  {
    id: 'confirmacao',
    rotulo: 'Confirmação de agendamento',
    consulta: 'AGENDADO',
    padrao: 'Olá, {nome}! Aqui é da {nome_clinica}. A consulta de {paciente} está agendada para {dia}, {data}, às {hora} ({clinica}). Qualquer dúvida, responda esta mensagem.',
  },
  {
    id: 'remarcacao',
    rotulo: 'Remarcação',
    consulta: 'AGENDADO',
    padrao: 'Olá, {nome}! Aqui é da {nome_clinica}. Precisamos remarcar a consulta de {paciente} marcada para {dia}, {data}, às {hora}. Qual o melhor dia e horário para você?',
  },
  {
    id: 'falta',
    rotulo: 'Falta na consulta',
    consulta: 'FALTOU',
    padrao: 'Olá, {nome}! Aqui é da {nome_clinica}. Sentimos a falta de {paciente} na consulta de {dia}, {data}, às {hora}. Está tudo bem? Responda esta mensagem para reagendarmos.',
  },
  {
    id: 'contato',
    rotulo: 'Contato geral',
    consulta: null,
    padrao: 'Olá, {nome}! Aqui é da {nome_clinica}. ',
  },
];

/** Troca os marcadores pelo valor; marcador sem valor some (com o espaço/parênteses vazios em volta). */
export function montarMensagem(modelo, valores) {
  return modelo
    .replace(/\{(\w+)\}/g, (_, chave) => valores[chave] ?? '')
    .replace(/\(\s*\)/g, '')
    .replace(/ {2,}/g, ' ')
    .replace(/ ([,.!?])/g, '$1');
}

const valoresConsulta = (a) => (a ? {
  dia: diaSemana(a.data_hora_agendada),
  data: data(a.data_hora_agendada),
  hora: hora(a.data_hora_agendada),
  clinica: a.clinicas || (a.lista_clinicas || []).map((c) => c.clinica).join(', '),
} : {});

/** Consultas do paciente para escolher (20 dias para trás, 40 para frente — a agenda aceita até 62 dias). */
function useConsultasPaciente(idPaciente, ativo) {
  const hoje = hojeISO();
  const consulta = useAgenda(ativo && idPaciente ? { id_paciente: idPaciente, inicio: somarDias(hoje, -20), fim: somarDias(hoje, 40) } : null);
  return ativo && idPaciente ? (consulta.data || []) : [];
}

function JanelaWhatsApp({ numero, destinatario, paciente, idPaciente, atendimento, motivoInicial, onFechar }) {
  const nomes = useNomes();
  const config = useConfiguracoesPublicas().data || {};
  const lista = useConsultasPaciente(idPaciente, !atendimento);
  const hoje = hojeISO();
  const consultas = atendimento ? [atendimento] : lista;
  const opcoesConsulta = (situacao) => consultas
    .filter((a) => a.situacao === situacao && (situacao !== 'AGENDADO' || a.data_hora_agendada.slice(0, 10) >= hoje))
    .sort((x, y) => (situacao === 'AGENDADO' ? x.data_hora_agendada.localeCompare(y.data_hora_agendada) : y.data_hora_agendada.localeCompare(x.data_hora_agendada)));

  const inicial = MOTIVOS.find((m) => m.id === motivoInicial) || MOTIVOS.find((m) => !m.consulta || opcoesConsulta(m.consulta).length) || MOTIVOS[4];
  const [motivo, setMotivo] = useState(inicial.id);
  const [idEscolhido, setIdEscolhido] = useState(null);
  const [texto, setTexto] = useState(null); // null = ainda não editado: segue o modelo

  const m = MOTIVOS.find((x) => x.id === motivo);
  const disponiveis = m.consulta ? opcoesConsulta(m.consulta) : [];
  const escolhida = m.consulta ? (disponiveis.find((a) => a.id_atendimento === idEscolhido) || disponiveis[0]) : null;
  const modelo = config[`msg_whatsapp_${m.id}`] || m.padrao;
  const gerado = montarMensagem(modelo, {
    nome: nomeCurto(destinatario || paciente || ''),
    paciente: nomeCurto(paciente || destinatario || ''),
    nome_clinica: nomes.clinica,
    ...valoresConsulta(escolhida),
  });
  const mensagem = texto ?? gerado;
  const faltaConsulta = m.consulta && !escolhida;

  function trocarMotivo(id) { setMotivo(id); setIdEscolhido(null); setTexto(null); }
  function abrir() {
    window.open(`${linkWhatsApp(numero)}?text=${encodeURIComponent(mensagem.trim())}`, '_blank', 'noopener,noreferrer');
    onFechar();
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Mensagem pelo WhatsApp"
      descricao={`Para ${destinatario || paciente} · ${telefone(numero)}`}
      tamanho="lg"
      rodape={(
        <>
          <Button variante="secundaria" onClick={onFechar}>Cancelar</Button>
          <Button onClick={abrir} disabled={!mensagem.trim() || faltaConsulta}><Icone nome="whatsapp" /> Abrir no WhatsApp</Button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        <div>
          <p className="mb-2 text-sm font-medium">Motivo do contato</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Motivo do contato">
            {MOTIVOS.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={x.id === motivo}
                onClick={() => trocarMotivo(x.id)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                  x.id === motivo ? 'border-primaria bg-primaria text-primaria-texto' : 'border-borda bg-superficie text-texto-suave hover:border-primaria hover:text-primaria',
                )}
              >
                {x.rotulo}
              </button>
            ))}
          </div>
        </div>

        {m.consulta && (disponiveis.length > 1 ? (
          <Field rotulo="Consulta">
            <Select
              value={String(escolhida?.id_atendimento || '')}
              onChange={(e) => { setIdEscolhido(Number(e.target.value)); setTexto(null); }}
              opcoes={disponiveis.map((a) => ({ valor: String(a.id_atendimento), rotulo: `${diaSemana(a.data_hora_agendada)}, ${dataHora(a.data_hora_agendada)}${a.clinicas ? ` · ${a.clinicas}` : ''}` }))}
            />
          </Field>
        ) : escolhida ? (
          <p className="text-sm text-texto-suave">Consulta: <strong className="text-texto">{diaSemana(escolhida.data_hora_agendada)}, {dataHora(escolhida.data_hora_agendada)}</strong></p>
        ) : (
          <Alert tom="alerta">
            {m.consulta === 'AGENDADO' ? 'Nenhuma consulta agendada nos próximos 40 dias.' : 'Nenhuma falta nos últimos 20 dias.'}
            {' '}Escolha "Contato geral" para escrever livremente.
          </Alert>
        ))}

        <Field rotulo="Mensagem" ajuda={texto !== null ? 'Editada por você.' : 'Pode editar antes de abrir o WhatsApp.'}>
          <Textarea value={mensagem} onChange={(e) => setTexto(e.target.value)} rows={6} maxLength={1500} />
        </Field>
        {texto !== null && <Button variante="fantasma" tamanho="sm" className="self-start" onClick={() => setTexto(null)}>Voltar ao texto do modelo</Button>}

        <Alert tom="info">Não escreva informações clínicas (diagnóstico, evolução, exames) no WhatsApp (LGPD). Use só agenda e contato.</Alert>
      </div>
    </Modal>
  );
}

/**
 * Número de WhatsApp clicável: abre a escolha do motivo e a mensagem pronta.
 * paciente: nome do paciente · destinatario: quem recebe (responsável); sem ele, é o próprio paciente.
 * atendimento: consulta já conhecida (página da consulta); sem ele, busca as consultas do paciente (idPaciente).
 */
export function BotaoWhatsApp({ numero, destinatario, paciente, idPaciente, atendimento, motivoInicial, rotulo, className }) {
  const [aberto, setAberto] = useState(false);
  if (!numero) return rotulo === undefined ? <span className="text-texto-suave">—</span> : null;
  // A janela é um portal: sem parar a propagação, clique/Enter dentro dela chegaria à linha da tabela (que abre o registro).
  const parar = (e) => e.stopPropagation();
  return (
    <span onClick={parar} onKeyDown={parar} className="contents">
      <button
        type="button"
        onClick={() => setAberto(true)}
        className={cn('inline-flex items-center gap-1.5 rounded-lg font-medium text-sucesso hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria', className)}
        title="Enviar mensagem pelo WhatsApp"
      >
        <Icone nome="whatsapp" className="h-4 w-4 shrink-0" />
        <span className="tabular-nums">{rotulo ?? telefone(numero)}</span>
      </button>
      {aberto && (
        <JanelaWhatsApp
          numero={numero}
          destinatario={destinatario}
          paciente={paciente}
          idPaciente={idPaciente}
          atendimento={atendimento}
          motivoInicial={motivoInicial}
          onFechar={() => setAberto(false)}
        />
      )}
    </span>
  );
}
