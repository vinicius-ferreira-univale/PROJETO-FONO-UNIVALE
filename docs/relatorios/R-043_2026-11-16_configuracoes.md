# R-043 — Configurações (pasta raiz do Drive, link do Vivver)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.1 — configurações do sistema (RF47) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- **Backend** (`backend/src/modules/sistema/configuracoes.*`):
  - catálogo das chaves conhecidas, cada uma com rótulo, descrição e regra do valor. Uma chave fora do catálogo é recusada;
  - `GET /api/configuracoes` e `PUT /api/configuracoes/:chave` (permissão `CONFIGURACAO_GERENCIAR`). O `PUT` grava quem alterou e quando, e registra na auditoria (`INSERT` na primeira vez, `UPDATE` depois);
  - `GET /api/configuracoes/publicas` (qualquer usuário logado): só o `vivver_url`.
- **Pasta raiz do Drive:** aceita o **link inteiro** copiado do Drive (`…/folders/<código>?usp=sharing`) e guarda só o código. Assim ninguém precisa saber o que é o "ID".
- **Tela** `Sistema → Configurações`: um cartão por chave, com "Alterado por Fulano em dd/mm/aaaa hh:mm".
- **Evolução:** botão **Abrir Vivver** ao lado de **Copiar evolução**, que só aparece quando o endereço está configurado.

## Decisões tomadas
- As chaves ficam num catálogo no código, sem tela para criar chave nova: cada chave tem um uso no sistema, e chave sem uso não serve para nada.
- O link do Vivver é visível a todos os usuários logados, porque é usado por quem copia a evolução. A pasta do Drive só aparece para quem gerencia.
- Nenhuma mudança de banco: a tabela `CONFIGURACOES` já existia com `uk_configuracoes_chave`.

## Ação necessária do dono
- [ ] Na tela Configurações, colar o link da pasta raiz do Drive institucional. O seed de desenvolvimento traz um valor fictício.
- [ ] Informar o endereço do Vivver que a clínica usa.
- [ ] Validar a etapa 8.1.

## Verificação realizada
- Catálogo testado: link do Drive → código; texto curto recusado; `ftp://` e texto sem `https://` recusados no Vivver.
- `require` do app OK; `npm run conferir` OK (76 trechos SQL); `npm run build` do front OK.
