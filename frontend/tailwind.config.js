// Tema por variáveis CSS (src/index.css): a classe `dark` no <html> troca os valores.
// As telas usam só estes nomes (bg-fundo, text-texto, bg-primaria…), nunca `dark:` nem cores fixas.
const cor = (nome) => `rgb(var(--cor-${nome}) / <alpha-value>)`;
const escala = (tamanho) => `calc(${tamanho} * var(--escala-fonte, 1))`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fundo: cor('fundo'),
        superficie: cor('superficie'),
        'superficie-2': cor('superficie-2'),
        borda: cor('borda'),
        texto: cor('texto'),
        'texto-suave': cor('texto-suave'),
        primaria: cor('primaria'),
        'primaria-forte': cor('primaria-forte'),
        'primaria-texto': cor('primaria-texto'),
        'primaria-suave': cor('primaria-suave'),
        menu: cor('menu'),
        'menu-texto': cor('menu-texto'),
        'menu-suave': cor('menu-suave'),
        'menu-hover': cor('menu-hover'),
        destaque: cor('destaque'),
        'destaque-suave': cor('destaque-suave'),
        sucesso: cor('sucesso'),
        'sucesso-suave': cor('sucesso-suave'),
        alerta: cor('alerta'),
        'alerta-suave': cor('alerta-suave'),
        perigo: cor('perigo'),
        'perigo-suave': cor('perigo-suave'),
        info: cor('info'),
        'info-suave': cor('info-suave'),
        // Impressão (RNF09): o papel é sempre branco, também no tema escuro. Cores da marca dos modelos oficiais.
        papel: '#ffffff',
        tinta: '#111111',
        'tinta-suave': '#555555',
        marca: { escuro: '#3f6b2b', azul: '#2f4f9a', claro: '#6aab3c' },
      },
      // Tamanho da letra (13.11): tudo multiplicado por --escala-fonte (botões A− / A+ do cabeçalho). Só a letra cresce;
      // margens, larguras e ícones ficam iguais (não é zoom). Impressão fixa a escala em 1 (index.css).
      fontSize: {
        xs: [escala('0.75rem'), { lineHeight: '1.35' }],
        sm: [escala('0.875rem'), { lineHeight: '1.45' }],
        base: [escala('1rem'), { lineHeight: '1.5' }],
        lg: [escala('1.125rem'), { lineHeight: '1.55' }],
        xl: [escala('1.25rem'), { lineHeight: '1.4' }],
        '2xl': [escala('1.5rem'), { lineHeight: '1.33' }],
        '3xl': [escala('1.875rem'), { lineHeight: '1.2' }],
        '4xl': [escala('2.25rem'), { lineHeight: '1.1' }],
        f10: escala('10px'),
        f11: escala('11px'),
        f12: escala('12px'),
        f13: escala('13px'),
        f14: escala('14px'),
        f15: escala('15px'),
        f16: escala('16px'),
        f20: escala('20px'),
      },
      fontFamily: {
        sans: ['Inter Variable', 'Inter', 'Segoe UI Variable Text', 'Segoe UI', 'system-ui', '-apple-system', 'Roboto', 'sans-serif'],
      },
      // Sombras suaves (Fase 12): cartões quase planos; menus e janelas flutuam.
      boxShadow: {
        cartao: '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        elevado: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        flutuante: '0 20px 25px -5px rgb(0 0 0 / 0.12), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
      },
      // Modelos de fundo da tela de entrada (13.11), escolhidos em Configurações → Tela de entrada.
      backgroundImage: {
        'login-univale': 'linear-gradient(135deg, #0b2e6b 0%, #1d4ed8 55%, #38bdf8 100%)',
        'login-oceano': 'linear-gradient(135deg, #1e3a8a 0%, #0891b2 55%, #0f766e 100%)',
        'login-aurora': 'linear-gradient(135deg, #4c1d95 0%, #0ea5e9 55%, #10b981 100%)',
        'login-floresta': 'linear-gradient(135deg, #14532d 0%, #15803d 55%, #84cc16 100%)',
        'login-por_do_sol': 'linear-gradient(135deg, #7c2d12 0%, #ea580c 55%, #facc15 100%)',
        'login-lavanda': 'linear-gradient(135deg, #5b21b6 0%, #8b5cf6 55%, #f0abfc 100%)',
        'login-grafite': 'linear-gradient(135deg, #0f172a 0%, #334155 55%, #64748b 100%)',
      },
      minHeight: { tela: '100dvh', a4: '297mm', 'a4-paisagem': '210mm' },
      width: { a4: '210mm', 'a4-paisagem': '297mm' },
      height: { tela: '100dvh' },
      padding: {
        'seguro-baixo': 'env(safe-area-inset-bottom)',
        'seguro-topo': 'env(safe-area-inset-top)',
      },
      keyframes: {
        'entrar-baixo': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        aparecer: { from: { opacity: '0' }, to: { opacity: '1' } },
        surgir: { from: { opacity: '0', transform: 'translateY(6px) scale(0.97)' }, to: { opacity: '1', transform: 'translateY(0) scale(1)' } },
      },
      animation: {
        'entrar-baixo': 'entrar-baixo 160ms ease-out',
        aparecer: 'aparecer 150ms ease-out',
        surgir: 'surgir 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
