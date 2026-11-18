# R-095 — Botão de modelo de texto substitui o texto da evolução

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | Evolução (ajuste pedido pelo dono) |
| Branch / commit | desenvolvimento / commit `fix(evolucao)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
"Ao clicar em cada botão criado com o texto de autocompletar, deve-se apagar a área de texto abaixo, não concatenando o texto de cada botão."

## O que foi feito
- `frontend/src/features/evolucoes/EvolucaoEditor.jsx`:
  - clicar num botão de modelo (CANCELADO, FALTOU, ABERTURA…) **troca todo o texto** da evolução pelo texto do modelo;
  - o cursor fica no fim, para completar;
  - antes, o texto era inserido onde estava o cursor e somava com o anterior.
- `docs/modulos/m06-evolucao.md`: regra e critério de aceite atualizados.

## Ação necessária do dono
- [ ] Na evolução de um atendimento, clicar em "FALTOU" e depois em "CANCELADO": deve ficar só o texto de "CANCELADO".
- [ ] Atenção: o clique apaga o que já tinha sido escrito. A evolução salva só muda ao clicar em salvar.

## Verificação realizada
- `npm run build -w frontend` OK.
