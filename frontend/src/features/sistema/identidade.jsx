// Identidade da clínica (13.10): logomarcas, contato do suporte e créditos — configurados em Configurações e
// lidos sem login (GET /configuracoes/identidade), porque a tela de entrada também mostra.
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { cn } from '../../lib/cn';
import { telefone } from '../../lib/format';

export function useIdentidade() {
  return useQuery({
    queryKey: ['configuracoes', 'identidade'],
    queryFn: async () => (await api.get('/configuracoes/identidade')).data,
    staleTime: 30 * 60_000,
  });
}

export const NOME_APLICACAO_PADRAO = 'APP FONO';
export const NOME_CLINICA_PADRAO = 'Clínica-Escola de Fonoaudiologia · UNIVALE';

/** Nome do sistema e da clínica (Configurações → Identidade visual), com os padrões. Também atualiza a aba do navegador. */
export function useNomes() {
  const { data } = useIdentidade();
  const aplicacao = data?.nome_aplicacao || NOME_APLICACAO_PADRAO;
  const clinica = data?.nome_clinica || NOME_CLINICA_PADRAO;
  useEffect(() => { document.title = aplicacao; }, [aplicacao]);
  return { aplicacao, clinica };
}

const LOGOS = {
  instituicao: { chave: 'logo_instituicao_url', alt: 'UNIVALE', arquivo: 'logo-univale.png' },
  curso: { chave: 'logo_curso_url', alt: 'Clínica de Fonoaudiologia UNIVALE', arquivo: 'logo-fono.png' },
};

/**
 * Logomarca configurada (link externo). Sem link, tenta o arquivo local de frontend/public/impressao/;
 * se nada carregar, mostra `reserva` (ou nada).
 */
export function Logomarca({ tipo, className, reserva = null }) {
  const { data } = useIdentidade();
  const logo = LOGOS[tipo];
  const fontes = [data?.[logo.chave], `/impressao/${logo.arquivo}`].filter(Boolean);
  const [estado, setEstado] = useState({ chave: fontes.join(' '), falhas: 0 });
  // Lista de fontes mudou (o link configurado chegou ou foi trocado): recomeça pela primeira.
  if (estado.chave !== fontes.join(' ')) setEstado({ chave: fontes.join(' '), falhas: 0 });
  const falhas = estado.chave === fontes.join(' ') ? estado.falhas : 0;
  const setFalhas = (f) => setEstado((e) => ({ ...e, falhas: f(e.falhas) }));
  const fonte = fontes[falhas];
  if (!fonte) return reserva;
  return (
    <img
      key={fonte}
      src={fonte}
      alt={logo.alt}
      referrerPolicy="no-referrer"
      className={cn('object-contain', className)}
      onError={() => setFalhas((n) => n + 1)}
    />
  );
}

/** Linhas de um texto multilinha (créditos), sem linhas vazias. */
export const linhas = (texto) => (texto || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

/** wa.me exige DDI: números brasileiros (10–11 dígitos) ganham o 55. */
export function linkWhatsApp(numero) {
  if (!numero) return null;
  const n = numero.replace(/\D/g, '');
  return `https://wa.me/${n.length <= 11 ? `55${n}` : n}`;
}

/**
 * E-mail de chamado já preenchido: quem abriu, onde estava e o navegador.
 * Aviso no corpo: não colocar dados de pacientes (LGPD).
 */
export function linkChamado(email, usuario) {
  if (!email) return null;
  const assunto = '[APP FONO] Chamado de suporte';
  const corpo = [
    'Descreva o problema (o que fez, o que esperava e o que aconteceu):',
    '',
    '',
    '---',
    `Usuário: ${usuario?.nome || '(não entrou no sistema)'}${usuario?.perfil ? ` · ${usuario.perfil}` : ''}`,
    `Tela: ${window.location.pathname}`,
    `Navegador: ${navigator.userAgent}`,
    '',
    'Atenção: não escreva nome, CPF ou dados clínicos de pacientes neste e-mail (LGPD). Se precisar, informe só o nº do atendimento.',
  ].join('\n');
  return `mailto:${email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}

export const telefoneSuporte = (numero) => (numero ? telefone(numero) : null);
