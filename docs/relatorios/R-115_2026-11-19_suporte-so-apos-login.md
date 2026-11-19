# R-115 — Contato do suporte e créditos só depois de entrar

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.12b (ajuste da 13.10) |
| Branch / commit | desenvolvimento / commit `fix(etapa-13.12b)` (ver git log) |
| Status | Concluído |

## Pedido
"Não precisa dos meus dados na tela inicial sem login. Deixa somente internamente, após logar."

## O que foi feito
- **Tela de entrada:**
  - saiu a linha "Problema para entrar? Suporte técnico (nome): e-mail · telefone";
  - o aviso ficou "Esqueceu a senha ou não consegue entrar? Procure a coordenação da clínica.".
- **Rota sem login (`GET /configuracoes/identidade`):**
  - suporte (`suporte_*`) e créditos (`creditos_*`) **deixaram de ser `aberta`**: não saem mais para quem não entrou;
  - sem login ficam só nomes, logomarcas e o visual da tela de entrada.
- **"Sobre e suporte"** (depois do login) passou a ler suporte e créditos das configurações públicas (`/configuracoes/publicas`, exige login). Continua mostrando tudo.

## Ação necessária do dono
- [ ] Sair e conferir que a tela de entrada não mostra mais seus dados.
- [ ] Entrar e conferir "Sobre e suporte".

## Verificação realizada
- `node`: chaves abertas = nomes, logos e `login_*` (11).
- `npm run conferir -w backend` OK; `npm run build -w frontend` sem erros.
