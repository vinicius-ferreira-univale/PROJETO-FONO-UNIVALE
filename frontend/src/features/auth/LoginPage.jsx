import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Alert, Button, Card, CardBody, Field, Input, LoadingState } from '../../components/ui';
import { cn } from '../../lib/cn';
import { FundoLogin, estiloLogin } from '../sistema/FundoLogin';
import { Logomarca, linkChamado, telefoneSuporte, useIdentidade, useNomes } from '../sistema/identidade';
import { useSessao } from './sessao';

export default function LoginPage() {
  const { status, entrar } = useSessao();
  const identidade = useIdentidade().data || {};
  const nomes = useNomes();
  const visual = estiloLogin(identidade);
  const suave = visual.textoClaro ? 'text-white/85 drop-shadow' : 'text-texto-suave';
  const navegar = useNavigate();
  const local = useLocation();
  const voltarPara = local.state?.voltarPara || '/';

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  if (status === 'carregando') return <LoadingState className="min-h-tela" texto="Abrindo…" />;
  if (status === 'logado') return <Navigate to={voltarPara} replace />;

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await entrar(email, senha);
      navegar(voltarPara, { replace: true });
    } catch (e) {
      setErro(e);
      setEnviando(false);
    }
  }

  const porCampo = erro?.porCampo || {};

  return (
    <main className="relative flex min-h-tela items-center justify-center overflow-hidden px-4 py-10">
      <FundoLogin cfg={identidade} className="fixed" />
      <div className="relative w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-5">
            <Logomarca tipo="instituicao" className="h-14 max-w-[9rem]" />
            <Logomarca
              tipo="curso"
              className="h-14 max-w-[9rem]"
              reserva={<span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primaria text-xl font-bold text-primaria-texto">F</span>}
            />
          </div>
          <h1 className={cn('mt-3 text-2xl font-semibold', visual.textoClaro && 'text-white drop-shadow')}>{nomes.aplicacao}</h1>
          <p className={cn('text-sm', suave)}>{nomes.clinica}</p>
        </div>

        <Card className={visual.classeCartao}>
          <CardBody>
            <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
              {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}

              <Field rotulo="E-mail" erro={porCampo.email}>
                <Input
                  type="email"
                  autoComplete="username"
                  inputMode="email"
                  autoCapitalize="none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                />
              </Field>

              <Field rotulo="Senha" erro={porCampo.senha}>
                <Input
                  type={verSenha ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
              </Field>
              <label className="-mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-texto-suave">
                <input type="checkbox" checked={verSenha} onChange={(e) => setVerSenha(e.target.checked)} className="h-4 w-4" />
                Mostrar senha
              </label>

              <Button type="submit" bloco carregando={enviando}>Entrar</Button>
            </form>
          </CardBody>
        </Card>

        <p className={cn('mt-4 text-center text-sm', suave)}>Esqueceu a senha? Procure a coordenação da clínica.</p>

        {(identidade.suporte_email || identidade.suporte_telefone) && (
          <p className={cn('mt-3 text-center text-sm', suave)}>
            Problema para entrar? Suporte técnico
            {identidade.suporte_responsavel && ` (${identidade.suporte_responsavel})`}:{' '}
            {identidade.suporte_email && <a href={linkChamado(identidade.suporte_email, null)} className={cn('font-medium hover:underline', visual.textoClaro ? 'text-white' : 'text-primaria')}>{identidade.suporte_email}</a>}
            {identidade.suporte_email && identidade.suporte_telefone && ' · '}
            {identidade.suporte_telefone && <span className="tabular-nums">{telefoneSuporte(identidade.suporte_telefone)}</span>}
          </p>
        )}
        <p className={cn('mt-6 text-center text-xs', suave)}>Desenvolvido pelo curso de Sistemas de Informação da UNIVALE · projeto de extensão</p>
      </div>
    </main>
  );
}
