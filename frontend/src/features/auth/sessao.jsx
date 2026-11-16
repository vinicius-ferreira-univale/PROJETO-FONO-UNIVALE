import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, configurarAutenticacao } from '../../lib/api';
import { clienteConsultas } from '../../lib/consultas';
import { pode as podeFazer } from '../../lib/permissoes';

// Sessão do usuário. O token de acesso fica SÓ em memória (some ao fechar a aba);
// ao abrir/recarregar, a sessão volta pelo cookie httpOnly de renovação (POST /auth/renovar).

const SessaoContexto = createContext(null);

let tokenAtual = null;
let renovando = null; // um pedido de renovação por vez

export function SessaoProvider({ children }) {
  const [estado, setEstado] = useState({ status: 'carregando', usuario: null });

  const aplicar = useCallback(({ token, usuario }) => {
    tokenAtual = token;
    setEstado({ status: 'logado', usuario });
  }, []);

  const limpar = useCallback(() => {
    tokenAtual = null;
    clienteConsultas.clear(); // nada de dado do usuário anterior no cache
    setEstado({ status: 'anonimo', usuario: null });
  }, []);

  const renovar = useCallback(() => {
    if (!renovando) {
      renovando = api.post('/auth/renovar')
        .then((r) => { aplicar(r.data); return true; })
        .catch(() => false)
        .finally(() => { renovando = null; });
    }
    return renovando;
  }, [aplicar]);

  useEffect(() => {
    configurarAutenticacao({ obterToken: () => tokenAtual, renovar, aoExpirar: limpar });
    renovar().then((ok) => { if (!ok) limpar(); });
  }, [renovar, limpar]);

  const entrar = useCallback(async (email, senha) => {
    const r = await api.post('/auth/entrar', { email, senha });
    aplicar(r.data);
    return r.data.usuario;
  }, [aplicar]);

  const sair = useCallback(async () => {
    try {
      await api.post('/auth/sair');
    } finally {
      limpar();
    }
  }, [limpar]);

  const valor = useMemo(() => ({
    ...estado,
    entrar,
    sair,
    pode: (codigo) => podeFazer(estado.usuario, codigo),
  }), [estado, entrar, sair]);

  return <SessaoContexto.Provider value={valor}>{children}</SessaoContexto.Provider>;
}

/** { status: 'carregando'|'anonimo'|'logado', usuario, entrar, sair, pode(codigo) } */
export function useSessao() {
  const contexto = useContext(SessaoContexto);
  if (!contexto) throw new Error('useSessao precisa estar dentro de <SessaoProvider>.');
  return contexto;
}
