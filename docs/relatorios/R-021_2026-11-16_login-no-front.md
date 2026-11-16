# R-021 — Login no front e menu por permissão

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 4.3 — tela de login, sessão, rotas protegidas, menu por permissão |
| Branch / commit | desenvolvimento / commit `feat(etapa-4.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 4.3.

## O que foi feito
Em `frontend/src/features/auth/`:
- `sessao.jsx` — `SessaoProvider` + `useSessao()` → `{ status, usuario, entrar, sair, pode(codigo) }`.
  - Token de acesso **só em memória**. Ao abrir ou recarregar, a sessão volta pelo cookie de renovação.
  - Token vencido é renovado sozinho (um pedido de renovação por vez).
  - Ao sair ou perder a sessão, limpa o cache de dados (nada do usuário anterior fica na tela).
- `LoginPage.jsx`:
  - e-mail e senha, com "Mostrar senha" e o teclado/autopreenchimento certos no celular;
  - erro da API em destaque;
  - depois de entrar, volta para a tela que a pessoa tentou abrir;
  - "Esqueceu a senha? Procure a coordenação."
- `RotaProtegida.jsx` — sem login → `/login`; enquanto restaura a sessão → "Abrindo…".
- `LayoutComSessao.jsx` — menu **filtrado pelas permissões** (grupo vazio some), nome e perfil do usuário e botão **Sair** no rodapé do menu (no computador e no "Mais" do celular).
- `rotas.jsx` — `/login` público; todas as outras telas exigem login; `/vitrine` continua só em dev.
- `main.jsx` — `SessaoProvider`.

## Ação necessária do dono
- [ ] Com `04_senhas_dev.sql` executado, `npm run dev:back` + `npm run dev:front`, abrir <http://localhost:5173>:
  - entrar como `aline@exemplo.edu` / `Fono@2026` (vê Sistema → Permissões);
  - como `patrick@aluno.exemplo.edu` (menu menor: sem Relatórios, Configurações etc.);
  - como `joana@exemplo.edu` (secretária);
  - recarregar a página (continua logado), Sair, senha errada 6 vezes (bloqueio de 15 min).
- [ ] Validar a etapa 4.3.

## Verificação realizada
- `npm run build:front` ok.
- Pelo proxy do Vite, com backend usando repositories falsos: `/login` 200; login devolve token e cookie; `renovar` **com** o cookie → 200 (sessão restaurada); **sem** cookie → 401.
- O comportamento visual (redirecionamentos, menu por perfil) não foi visto no navegador nesta sessão.
