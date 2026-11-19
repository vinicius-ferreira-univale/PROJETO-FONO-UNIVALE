import { useState } from 'react';
import { Alert, Button, Checkbox, Field, Input, Modal, Select, useToast } from '../../components/ui';
import { PERFIL } from '../../lib/dominio';
import { useSessao } from '../auth/sessao';
import { useSalvarMembro } from './api';

const TIPOS = ['PROFESSOR', 'ALUNO', 'FUNCIONARIO'];
const COMUNS = ['nome_completo', 'cpf', 'data_nascimento', 'email', 'telefone', 'whatsapp', 'email_login'];
const PROPRIOS = { PROFESSOR: ['registro_crfa'], ALUNO: ['ra'], FUNCIONARIO: ['cargo'] };

function inicial(membro, tipoInicial) {
  const base = Object.fromEntries([...COMUNS, 'registro_crfa', 'ra', 'cargo'].map((k) => [k, membro?.[k] ?? '']));
  return { ...base, tipo: membro?.tipo || tipoInicial || 'ALUNO', senha: '', coordenador: Boolean(membro?.coordenador) };
}

/** Cadastro/edição de professor, aluno ou funcionário (com login). A senha inicial só aparece no cadastro novo. */
export function MembroForm({ membro, tipoInicial, onFechar }) {
  const { pode } = useSessao();
  const [dados, setDados] = useState(() => inicial(membro, tipoInicial));
  const [erro, setErro] = useState(null);
  const salvar = useSalvarMembro();
  const toast = useToast();
  const porCampo = erro?.porCampo || {};
  const tipo = dados.tipo;
  const podeCoordenador = tipo === 'PROFESSOR' && pode('PERMISSAO_GERENCIAR');
  const campo = (nome) => ({ value: dados[nome], onChange: (e) => setDados((d) => ({ ...d, [nome]: e.target.value })) });

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    const corpo = Object.fromEntries([...COMUNS, ...PROPRIOS[tipo]].map((k) => [k, dados[k]]));
    if (!membro) corpo.senha = dados.senha;
    if (podeCoordenador) corpo.coordenador = dados.coordenador;
    try {
      const r = await salvar.mutateAsync({ tipo, id: membro?.id, dados: corpo });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={membro ? `Editar ${PERFIL[tipo].rotulo.toLowerCase()}` : 'Novo cadastro da equipe'}
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-membro" carregando={salvar.isPending}>Salvar</Button></>)}
    >
      <form id="form-membro" onSubmit={enviar} className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        {!membro && (
          <Field rotulo="Tipo" obrigatorio>
            <Select opcoes={TIPOS.map((t) => ({ valor: t, rotulo: PERFIL[t].rotulo }))} {...campo('tipo')} />
          </Field>
        )}
        <Field rotulo="Nome completo" obrigatorio erro={porCampo.nome_completo}><Input {...campo('nome_completo')} maxLength={100} /></Field>
        {tipo === 'ALUNO' && <Field rotulo="RA" erro={porCampo.ra} ajuda="Opcional. Pode ser preenchido depois."><Input {...campo('ra')} maxLength={30} inputMode="numeric" /></Field>}
        {tipo === 'PROFESSOR' && <Field rotulo="Registro CRFa" erro={porCampo.registro_crfa} ajuda="Ex.: CRFa 6-00001"><Input {...campo('registro_crfa')} maxLength={20} /></Field>}
        {tipo === 'FUNCIONARIO' && <Field rotulo="Cargo" obrigatorio erro={porCampo.cargo} ajuda="Ex.: Secretária"><Input {...campo('cargo')} maxLength={50} /></Field>}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field rotulo="CPF" erro={porCampo.cpf}><Input {...campo('cpf')} inputMode="numeric" maxLength={14} /></Field>
          <Field rotulo="Nascimento" erro={porCampo.data_nascimento}><Input type="date" {...campo('data_nascimento')} /></Field>
          <Field rotulo="Telefone" erro={porCampo.telefone}><Input {...campo('telefone')} inputMode="tel" maxLength={15} /></Field>
          <Field rotulo="WhatsApp" erro={porCampo.whatsapp}><Input {...campo('whatsapp')} inputMode="tel" maxLength={15} /></Field>
        </div>
        <Field rotulo="E-mail de contato" erro={porCampo.email}><Input type="email" {...campo('email')} maxLength={100} /></Field>
        <Field rotulo="E-mail de login" obrigatorio erro={porCampo.email_login} ajuda="Usado para entrar no sistema. Não pode repetir em outro cadastro.">
          <Input type="email" {...campo('email_login')} maxLength={100} autoComplete="off" />
        </Field>
        {!membro && (
          <Field rotulo="Senha inicial" obrigatorio erro={porCampo.senha} ajuda="Pelo menos 8 caracteres. Peça para a pessoa trocar em Minha conta.">
            <Input type="text" {...campo('senha')} autoComplete="new-password" />
          </Field>
        )}
        {podeCoordenador && (
          <Checkbox rotulo="Coordenador(a) da clínica" checked={dados.coordenador} onChange={(e) => setDados((d) => ({ ...d, coordenador: e.target.checked }))} />
        )}
      </form>
    </Modal>
  );
}
