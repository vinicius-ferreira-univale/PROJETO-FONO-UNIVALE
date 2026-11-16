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
