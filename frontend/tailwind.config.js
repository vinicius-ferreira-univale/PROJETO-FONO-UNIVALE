// Tema por variáveis CSS (src/index.css): a classe `dark` no <html> troca os valores.
// As telas usam só estes nomes (bg-fundo, text-texto, bg-primaria…), nunca `dark:` nem cores fixas.
const cor = (nome) => `rgb(var(--cor-${nome}) / <alpha-value>)`;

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
      fontFamily: {
        sans: ['Inter Variable', 'Inter', 'Segoe UI Variable Text', 'Segoe UI', 'system-ui', '-apple-system', 'Roboto', 'sans-serif'],
      },
      // Sombras suaves (Fase 12): cartões quase planos; menus e janelas flutuam.
      boxShadow: {
        cartao: '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        elevado: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        flutuante: '0 20px 25px -5px rgb(0 0 0 / 0.12), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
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
