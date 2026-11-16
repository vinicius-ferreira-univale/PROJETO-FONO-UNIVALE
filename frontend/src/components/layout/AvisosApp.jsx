import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '../ui/Button';

// Faixas fixas do PWA (RNF01): "nova versão disponível" e "sem internet". Não saem na impressão.

const UMA_HORA = 60 * 60 * 1000;

/** Nova versão: só atualiza quando a pessoa tocar em "Atualizar" (não perde uma evolução sendo digitada). */
function NovaVersao() {
  const { needRefresh: [temNova, setTemNova], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registro) {
      // Quem deixa o app aberto o dia todo também recebe a versão nova.
      if (registro) setInterval(() => registro.update(), UMA_HORA);
    },
  });
  if (!temNova) return null;
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-2 border-b border-primaria/30 bg-primaria-suave px-4 py-2 text-sm text-texto">
      <span>Há uma nova versão do APP FONO. Salve o que estiver escrevendo e atualize.</span>
      <span className="flex gap-2">
        <Button tamanho="sm" variante="fantasma" onClick={() => setTemNova(false)}>Depois</Button>
        <Button tamanho="sm" onClick={() => updateServiceWorker(true)}>Atualizar</Button>
      </span>
    </div>
  );
}

function useOnline() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const ligar = () => setOnline(true);
    const desligar = () => setOnline(false);
    window.addEventListener('online', ligar);
    window.addEventListener('offline', desligar);
    return () => {
      window.removeEventListener('online', ligar);
      window.removeEventListener('offline', desligar);
    };
  }, []);
  return online;
}

/** Sem internet: o app abre (a "casca" fica no aparelho), mas nenhum dado é guardado offline (LGPD). */
function SemInternet() {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="alert" className="border-b border-alerta/30 bg-alerta-suave px-4 py-2 text-sm text-texto">
      <strong>Sem internet.</strong> Você pode continuar escrevendo, mas só dá para salvar quando a conexão voltar. Não feche a tela.
    </div>
  );
}

export function AvisosApp() {
  return (
    <div className="print:hidden">
      <SemInternet />
      <NovaVersao />
    </div>
  );
}
