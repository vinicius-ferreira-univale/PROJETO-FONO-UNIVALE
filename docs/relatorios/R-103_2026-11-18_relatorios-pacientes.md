# R-103 — Relatórios de pacientes: por situação, novos, sem atendimento e faixa etária

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 13.3 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Continuação da Fase 13 ("relatórios completos, com PDF e impressão"), com o dono ausente e autorizando seguir.

## O que foi feito
**Backend**
- `GET /api/relatorios/pacientes?inicio&fim` (`RELATORIO_VER`, escopo). Uma consulta traz cada paciente com:
  - situação, nascimento e data do cadastro;
  - aluno responsável atual;
  - último atendimento **realizado** e próximo **agendado**;
  - quantos foram realizados no período.
- Sem conteúdo clínico, então não grava VIEW.

**Frontend** (`features/relatorios/`)
- `pacientes.js` (novo): idade em anos, faixas etárias, contagem por situação, novos no período e sem atendimento há X dias.
- `PacientesRelatorio.jsx` (novo), com quatro modos:
  - **Por situação:** números por situação (clicar filtra) e lista com aluno responsável, último e próximo atendimento e realizados no período;
  - **Novos no período:** quem foi cadastrado entre as datas escolhidas;
  - **Sem atendimento:** ativos sem atendimento realizado há mais de 30, 60, 90 ou 180 dias, ou nunca atendidos, com os mais antigos primeiro. O "nunca" aparece destacado;
  - **Faixa etária:** barras com total e ativos por faixa.
- Clicar no paciente abre a ficha.
- `catalogo.js`: 4 relatórios novos no grupo **Pacientes**, antes de Faltas.
- Impressão:
  - os prazos de "sem atendimento" vão para a folha (`dias` no endereço);
  - a folha recebe também o período e os filtros, e o cálculo dos relatórios usa os dois.

## Decisões (propostas, ajustáveis com a clínica)
- **Faixas:** 0–2, 3–5, 6–11, 12–17, 18–59 e 60+.
- **"Sem atendimento"** conta só atendimentos realizados (falta não conta) e só pacientes ativos.

## Ação necessária do dono
- [ ] Relatórios → Pacientes → abrir as 4 etiquetas.
- [ ] Em "Sem atendimento", trocar 90 por 30 dias e depois usar Imprimir / PDF.
- [ ] Confirmar com a clínica as faixas etárias.

## Verificação realizada
- `require` das rotas, `npm run conferir -w backend` e `npm run build -w frontend`: OK.
- **Não** visto no navegador.
