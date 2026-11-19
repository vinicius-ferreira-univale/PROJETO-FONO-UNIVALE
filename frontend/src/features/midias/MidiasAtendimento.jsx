import { useState } from 'react';
import { Alert, Badge, Button, Card, CardBody, CardHeader, LoadingState } from '../../components/ui';
import { enviarResumivel, retomarEnvio } from '../../lib/envioResumivel';
import { tamanhoArquivo } from '../../lib/format';
import { useEnvioMidia, usePastaAtendimento } from './api';

const TAMANHO_MAXIMO = 2 * 1024 ** 3; // mesmo limite da API
const SITUACOES_COM_MIDIA = ['AGENDADO', 'REALIZADO', 'FALTOU'];
// Alguns celulares não informam o tipo de certos arquivos: deduz pela extensão.
const TIPO_POR_EXTENSAO = {
  m4a: 'audio/mp4', aac: 'audio/aac', mp3: 'audio/mpeg', ogg: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', amr: 'audio/amr',
  mov: 'video/quicktime', mp4: 'video/mp4', '3gp': 'video/3gpp', webm: 'video/webm',
  heic: 'image/heic', heif: 'image/heif', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
};

function tipoDoArquivo(arquivo) {
  if (arquivo.type) return arquivo.type;
  return TIPO_POR_EXTENSAO[arquivo.name.split('.').pop()?.toLowerCase()] || '';
}

const BOTOES = [
  { chave: 'foto', rotulo: 'Tirar foto', accept: 'image/*', capture: 'environment' },
  { chave: 'video', rotulo: 'Gravar vídeo', accept: 'video/*', capture: 'environment' },
  { chave: 'audio', rotulo: 'Gravar áudio', accept: 'audio/*', capture: 'user' },
  { chave: 'arquivo', rotulo: 'Escolher arquivos', accept: 'image/*,audio/*,video/*', multiple: true },
];

function LinhaEnvio({ envio, onRetomar, onRemover }) {
  const pct = envio.arquivo.size ? Math.round((envio.enviado / envio.arquivo.size) * 100) : 0;
  return (
    <li className="flex flex-col gap-1.5 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-f15">{envio.arquivo.name}</span>
        {envio.situacao === 'concluido' && <Badge tom="sucesso">Enviado</Badge>}
        {envio.situacao === 'enviando' && <span className="text-sm text-texto-suave">{pct}%</span>}
        {envio.situacao === 'erro' && <Badge tom="perigo">Não enviado</Badge>}
      </div>
      <p className="text-xs text-texto-suave">{tamanhoArquivo(envio.arquivo.size)}{envio.simulada && ' · modo simulado'}</p>
      {envio.situacao === 'enviando' && (
        <progress
          value={pct}
          max={100}
          aria-label={`Enviando ${envio.arquivo.name}`}
          className="h-2 w-full appearance-none overflow-hidden rounded-full bg-superficie-2 [&::-moz-progress-bar]:bg-primaria [&::-webkit-progress-bar]:bg-superficie-2 [&::-webkit-progress-value]:bg-primaria"
        />
      )}
      {envio.situacao === 'erro' && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-perigo">{envio.erro}</p>
          {envio.retomavel && <Button tamanho="sm" onClick={onRetomar}>Retomar</Button>}
          <Button tamanho="sm" variante="secundaria" onClick={onRemover}>Remover</Button>
        </div>
      )}
    </li>
  );
}

/** Cartão "Mídias" do atendimento: abrir a pasta no Drive (RF40) e enviar foto/áudio/vídeo (RF38). */
export function MidiasAtendimento({ atendimento, podeEnviar }) {
  const consulta = usePastaAtendimento(atendimento.id_atendimento);
  const { abrir, confirmar } = useEnvioMidia(atendimento.id_atendimento);
  const [envios, setEnvios] = useState([]);
  const recebeMidia = SITUACOES_COM_MIDIA.includes(atendimento.situacao);

  const atualizar = (chave, mudancas) => setEnvios((lista) => lista.map((e) => (e.chave === chave ? { ...e, ...mudancas } : e)));

  async function concluir(envio, arquivoDrive, simulada) {
    await confirmar.mutateAsync({
      nome_arquivo: envio.arquivo.name, tipo_mime: envio.tipo, tamanho: envio.arquivo.size, drive_file_id: arquivoDrive?.id,
    });
    atualizar(envio.chave, { situacao: 'concluido', enviado: envio.arquivo.size, simulada });
  }

  function falhou(envio, erro) {
    atualizar(envio.chave, { situacao: 'erro', erro: erro.message, retomavel: Boolean(erro.retomavel && envio.url), enviado: erro.enviado ?? 0 });
  }

  const progresso = (chave) => (enviado) => atualizar(chave, { enviado });

  async function enviar(envio) {
    try {
      const { data } = await abrir.mutateAsync({ nome_arquivo: envio.arquivo.name, tipo_mime: envio.tipo, tamanho: envio.arquivo.size });
      if (!data.url_upload) { // trava do Drive desligada: só registra
        await concluir(envio, null, true);
        return;
      }
      envio.url = data.url_upload; // guardado para retomar
      atualizar(envio.chave, { url: data.url_upload });
      const arquivoDrive = await enviarResumivel(data.url_upload, envio.arquivo, { onProgresso: progresso(envio.chave) });
      await concluir(envio, arquivoDrive, false);
    } catch (erro) {
      falhou(envio, erro);
    }
  }

  async function retomar(envio) {
    atualizar(envio.chave, { situacao: 'enviando', erro: null });
    try {
      const arquivoDrive = await retomarEnvio(envio.url, envio.arquivo, { onProgresso: progresso(envio.chave) });
      await concluir(envio, arquivoDrive, false);
    } catch (erro) {
      falhou(envio, erro);
    }
  }

  function escolher(evento) {
    const novos = [...evento.target.files].map((arquivo, i) => {
      const tipo = tipoDoArquivo(arquivo);
      const base = { chave: `${Date.now()}-${i}-${arquivo.name}`, arquivo, tipo, enviado: 0, url: null };
      if (!/^(image|audio|video)\//.test(tipo)) return { ...base, situacao: 'erro', erro: 'Envie só foto, áudio ou vídeo.' };
      if (arquivo.size > TAMANHO_MAXIMO) return { ...base, situacao: 'erro', erro: 'Arquivo maior que 2 GB.' };
      if (!arquivo.size) return { ...base, situacao: 'erro', erro: 'Arquivo vazio.' };
      return { ...base, situacao: 'enviando' };
    });
    evento.target.value = ''; // permite escolher o mesmo arquivo de novo
    setEnvios((lista) => [...novos, ...lista]);
    // Um de cada vez: no celular, envios em paralelo disputam a mesma conexão.
    novos.filter((n) => n.situacao === 'enviando').reduce((fila, n) => fila.then(() => enviar(n)), Promise.resolve());
  }

  const pasta = consulta.data?.pasta;
  const simuladoGeral = consulta.data && !consulta.data.escrita_habilitada;

  return (
    <Card retratil chave="atendimento-midias" className="lg:col-span-2">
      <CardHeader
        titulo="Mídias"
        descricao="Fotos, áudios e vídeos vão direto para a pasta do atendimento no Drive da clínica."
        acoes={pasta && !pasta.simulada && (
          <a href={pasta.drive_folder_url} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center rounded-lg border border-borda px-3 text-sm font-medium hover:bg-superficie-2">
            Abrir pasta no Drive
          </a>
        )}
      />
      <CardBody className="flex flex-col gap-3">
        {consulta.isPending && <LoadingState className="py-2" />}
        {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
        {simuladoGeral && podeEnviar && (
          <Alert tom="alerta" titulo="Modo de teste">O envio ao Drive real está desligado: os envios são só registrados, nenhum arquivo sai do aparelho. Quem liga é o responsável técnico (menu Técnico).</Alert>
        )}
        {pasta ? (
          <p className="text-sm text-texto-suave">
            Pasta <span className="font-medium text-texto">{pasta.nome_pasta}</span>
            {pasta.simulada && <Badge tom="alerta" className="ml-2">simulada</Badge>}
          </p>
        ) : consulta.data && <p className="text-sm text-texto-suave">A pasta é criada no primeiro envio.</p>}

        {podeEnviar && recebeMidia && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {BOTOES.map((b) => (
              <label key={b.chave} className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-borda px-3 text-center text-sm font-medium hover:bg-superficie-2 focus-within:ring-2 focus-within:ring-primaria">
                {b.rotulo}
                <input
                  type="file"
                  accept={b.accept}
                  capture={b.capture}
                  multiple={b.multiple}
                  onChange={escolher}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        )}
        {podeEnviar && !recebeMidia && <p className="text-sm text-texto-suave">Atendimento {atendimento.situacao.toLowerCase()}: não recebe mídias.</p>}
      </CardBody>
      {envios.length > 0 && (
        <ul className="divide-y divide-borda border-t border-borda">
          {envios.map((e) => (
            <LinhaEnvio
              key={e.chave}
              envio={e}
              onRetomar={() => retomar(e)}
              onRemover={() => setEnvios((lista) => lista.filter((x) => x.chave !== e.chave))}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
