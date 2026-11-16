import { useState } from 'react';
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Page, PageHeader, useToast } from '../../components/ui';
import { api } from '../../lib/api';
import { PERFIL, rotulo } from '../../lib/dominio';
import { useSessao } from './sessao';

const VAZIO = { senha_atual: '', senha_nova: '', confirmacao: '' };

export default function MinhaContaPage() {
  const { usuario } = useSessao();
  const toast = useToast();
  const [dados, setDados] = useState(VAZIO);
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const porCampo = { ...(erro?.porCampo || {}) };
  if (dados.confirmacao && dados.senha_nova !== dados.confirmacao) porCampo.confirmacao = 'As senhas não são iguais.';

  const campo = (nome) => ({
    type: 'password',
    value: dados[nome],
    onChange: (e) => setDados((d) => ({ ...d, [nome]: e.target.value })),
  });

  async function enviar(evento) {
    evento.preventDefault();
    if (dados.senha_nova !== dados.confirmacao) return;
    setErro(null);
    setEnviando(true);
    try {
      const r = await api.post('/auth/senha', { senha_atual: dados.senha_atual, senha_nova: dados.senha_nova });
      toast.sucesso(r.message);
      setDados(VAZIO);
    } catch (e) {
      setErro(e);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Page>
      <PageHeader titulo="Minha conta" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader titulo="Dados de acesso" />
          <CardBody>
            <dl className="flex flex-col gap-3">
              <div><dt className="text-xs uppercase text-texto-suave">Nome</dt><dd>{usuario.nome}</dd></div>
              <div><dt className="text-xs uppercase text-texto-suave">E-mail de login</dt><dd>{usuario.email}</dd></div>
              <div><dt className="text-xs uppercase text-texto-suave">Perfil</dt><dd>{usuario.perfis.map((p) => rotulo(PERFIL, p)).join(' + ')}</dd></div>
            </dl>
            <p className="mt-4 text-sm text-texto-suave">Para corrigir nome ou e-mail, procure a coordenação da clínica.</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader titulo="Trocar senha" descricao="Pelo menos 8 caracteres, com letra e número." />
          <CardBody>
            <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
              {erro && !Object.keys(erro.porCampo || {}).length && <Alert tom="perigo">{erro.message}</Alert>}
              <Field rotulo="Senha atual" erro={porCampo.senha_atual}><Input autoComplete="current-password" {...campo('senha_atual')} /></Field>
              <Field rotulo="Nova senha" erro={porCampo.senha_nova}><Input autoComplete="new-password" {...campo('senha_nova')} /></Field>
              <Field rotulo="Repita a nova senha" erro={porCampo.confirmacao}><Input autoComplete="new-password" {...campo('confirmacao')} /></Field>
              <Button type="submit" carregando={enviando} className="self-start">Trocar senha</Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </Page>
  );
}
