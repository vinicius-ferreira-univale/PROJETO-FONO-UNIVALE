// Fundo da tela de entrada (13.11): cor do tema, cor sólida, modelo de cores ou imagem (com desfoque e camada),
// e o estilo do quadro de entrada (sólido, vidro, plástico, transparente). Configurado em Configurações → Tela de entrada.
import { cn } from '../../lib/cn';

// Classes escritas por inteiro para o Tailwind gerar (gradientes em tailwind.config.js).
const MODELOS = {
  univale: 'bg-login-univale',
  oceano: 'bg-login-oceano',
  aurora: 'bg-login-aurora',
  floresta: 'bg-login-floresta',
  por_do_sol: 'bg-login-por_do_sol',
  lavanda: 'bg-login-lavanda',
  grafite: 'bg-login-grafite',
};
const DESFOQUE = { nenhum: '', leve: 'scale-105 blur-sm', medio: 'scale-110 blur-md', forte: 'scale-110 blur-2xl' };
const CAMADA = {
  nenhuma: '',
  clara_leve: 'bg-white/30',
  clara_forte: 'bg-white/65',
  escura_leve: 'bg-black/30',
  escura_forte: 'bg-black/60',
};
const CARTAO = {
  solido: '',
  vidro: 'border-white/30 bg-superficie/55 shadow-flutuante backdrop-blur-xl',
  plastico: 'border-white/40 bg-superficie/35 shadow-elevado backdrop-blur-md backdrop-saturate-150',
  transparente: 'border-white/25 bg-transparent shadow-none',
};

/** Cor clara? (para escolher texto escuro ou claro sobre a cor sólida). */
function corClara(hex) {
  const n = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex.slice(1) : null;
  if (!n) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

/** Lê a configuração e devolve o que a tela precisa (com os padrões). */
export function estiloLogin(cfg = {}) {
  const tipo = cfg.login_fundo_tipo || 'padrao';
  const camada = cfg.login_fundo_camada || 'nenhuma';
  let textoClaro = false; // títulos sobre o fundo (fora do quadro) em branco
  if (tipo === 'modelo') textoClaro = true;
  if (tipo === 'cor') textoClaro = !corClara(cfg.login_fundo_cor);
  if (tipo === 'imagem') textoClaro = !camada.startsWith('clara');
  if (tipo !== 'padrao' && camada.startsWith('escura')) textoClaro = true;
  if (tipo !== 'padrao' && camada.startsWith('clara')) textoClaro = false;
  return {
    tipo,
    textoClaro,
    classeCartao: CARTAO[cfg.login_cartao_estilo] || '',
  };
}

/**
 * Camadas de fundo (ocupam o pai, que deve ser `relative`). `cfg` = configurações (identidade).
 * Cor e imagem vêm do banco: passam por variável CSS no `style` (única forma de usar um valor configurado;
 * exceção registrada na ADR-30) e a classe Tailwind lê a variável.
 */
export function FundoLogin({ cfg = {}, className }) {
  const { tipo } = estiloLogin(cfg);
  const camada = CAMADA[cfg.login_fundo_camada] || '';
  if (tipo === 'padrao') return null;
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      {tipo === 'cor' && cfg.login_fundo_cor && (
        <div className="absolute inset-0 bg-[color:var(--fundo-login-cor)]" style={{ '--fundo-login-cor': cfg.login_fundo_cor }} />
      )}
      {tipo === 'modelo' && <div className={cn('absolute inset-0', MODELOS[cfg.login_fundo_modelo] || MODELOS.univale)} />}
      {tipo === 'imagem' && cfg.login_fundo_imagem_url && (
        <div
          className={cn('absolute inset-0 bg-[image:var(--fundo-login-img)] bg-cover bg-center', DESFOQUE[cfg.login_fundo_desfoque])}
          style={{ '--fundo-login-img': `url("${cfg.login_fundo_imagem_url.replace(/"/g, '%22')}")` }}
        />
      )}
      {camada && <div className={cn('absolute inset-0', camada)} />}
    </div>
  );
}
