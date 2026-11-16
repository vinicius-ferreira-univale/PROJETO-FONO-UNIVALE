# Frontend — telas do APP FONO

React 19 + Vite + Tailwind 3 (PWA a partir da etapa 3.6). Convenções completas: [HARNESS.md](../HARNESS.md#convenções-de-código).

## Rodar
```bash
npm install          # na raiz do projeto (workspaces)
npm run dev:back     # API em http://localhost:3001
npm run dev:front    # telas em http://localhost:5173 (/api vai para a API pelo proxy do Vite)
npm run build:front  # build de produção em frontend/dist
```

## Estrutura
```
src/
  main.jsx               entrada: React + roteador
  rotas.jsx              todas as rotas
  index.css              Tailwind + tokens de cor (claro/escuro)
  lib/cn.js              junta classes do Tailwind
  lib/tema.js            useTema(): alterna claro/escuro
  components/ui/         componentes base (etapas 3.2–3.3)
  features/<modulo>/     páginas, componentes e api.js de cada módulo
```

## Cores e tema
Só os nomes do tema, nunca cores fixas nem `dark:` nas telas:

| Uso | Classes |
|---|---|
| Fundo da página / cartões / áreas destacadas | `bg-fundo`, `bg-superficie`, `bg-superficie-2` |
| Texto / texto secundário | `text-texto`, `text-texto-suave` |
| Bordas | `border-borda` |
| Ação principal | `bg-primaria text-primaria-texto hover:bg-primaria-forte`, `bg-primaria-suave` |
| Estados | `sucesso`, `alerta`, `perigo`, `info` (+ `-suave` para fundos) |

Os valores ficam em `src/index.css` (`:root` claro e `.dark` escuro). Para ajustar a paleta, edite só ali.

## Impressões oficiais (RNF09)
- Componentes em `src/components/impressao/Impressao.jsx`: `LayoutImpressao` (rotas `/imprimir/*`, com login e sem menu), `Folha` (A4 retrato ou `orientacao="paisagem"`), `CabecalhoClinica`, `CampoLinha`, `Assinaturas`, `BotaoImprimir`.
- O papel é sempre branco: as cores `papel`, `tinta`, `tinta-suave` e `marca-*` são fixas no `tailwind.config.js`, sem tema.
- A única folha de estilo fora do Tailwind é o bloco `@media print` do `index.css` (tamanho A4 e página "paisagem").
- **Logos:** coloque `logo-fono.png` e `logo-univale.png` em `public/impressao/`. Sem os arquivos, o cabeçalho sai só com o nome da clínica.
- Para conferir: `/vitrine/impressao` (só em desenvolvimento).

## PWA (instalar como aplicativo)
- Configuração em `vite.config.js` (`VitePWA`): nome, cores e ícones do manifest.
- O service worker guarda só a "casca" do app (HTML/JS/CSS/ícones). **Respostas da API nunca ficam em cache** (dados de saúde, LGPD).
- A instalação só aparece no build de produção servido por HTTPS ou `localhost`: `npm run build:front` e `npx vite preview` (dentro de `frontend/`).
- **Versão nova:** `registerType: 'prompt'`. Aparece a faixa "Há uma nova versão… [Depois] [Atualizar]" (`components/layout/AvisosApp.jsx`), e a página só recarrega quando a pessoa toca em Atualizar, para não perder um texto sendo digitado. O app confere se há versão nova a cada hora.
- **Sem internet:** faixa amarela "Sem internet…". A casca do app abre offline, mas nenhum dado da API fica guardado no aparelho (LGPD).
- Ícones em `public/` gerados por `python frontend/scripts/gerar_icones.py` (troque a cor `FUNDO` no script para refazer).
