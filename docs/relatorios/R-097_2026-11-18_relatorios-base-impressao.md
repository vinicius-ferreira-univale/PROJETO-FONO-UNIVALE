# R-097 — Relatórios: catálogo, impressão/PDF e Atendimentos do período; confirmação no modelo de texto

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 13.1 (nova fase) + 12.16b |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.1)` (ver git log) |
| Status | Concluído — aguardando validação do dono e do catálogo |

## Pedido
- O dono validou a 12.16.
- O dono informou a migração 006 como executada.
- Quer confirmação antes de o botão de modelo apagar o texto ("pode ter um texto grande antes").
- Antes da 12.15b: "Relatórios precisam estar completos para todo tipo de listagem, estatística e BI do sistema, não apenas paciente e extensionistas, e devem permitir a geração de PDF e impressão."

## O que foi feito
**Banco**
- Migração 006 movida para `APPROVED/`, com cabeçalho e índice atualizados. A chave estrangeira final foi rodada à parte (R-093).

**Evolução (12.16b)**
- Clicar num modelo com **texto escrito à mão** abre a pergunta "Trocar o texto por …?".
- Campo vazio, ou com o texto de outro modelo: troca direto, sem perguntar.

**Relatórios (13.1)**
- **Backend:** `GET /api/relatorios/atendimentos`:
  - mesma lista da agenda, com escopo;
  - período de até 400 dias;
  - filtros de situação e clínica.
- **`features/relatorios/catalogo.js` (novo):** um lugar só que descreve cada relatório (aba, dados, números do resumo, colunas da folha). Relatório novo entra aqui e já ganha impressão.
- **Relatórios → Atendimentos** (nova, primeira aba):
  - números do período por situação, com percentual; clicar num número filtra a lista;
  - busca, situação, período, Lista/Cartões;
  - clicar abre o atendimento.
- **Botão "Imprimir / PDF"** no topo de Relatórios → folha `/imprimir/relatorios`, a mesma para todos os relatórios:
  - cabeçalho oficial (Fono/UNIVALE) e nome do relatório;
  - período e filtros; "Gerado por … em …";
  - números do resumo em caixas; tabelas numeradas, com o cabeçalho repetido em cada página;
  - aviso LGPD no rodapé;
  - PDF: na janela de impressão, escolher **"Salvar como PDF"** (sem biblioteca nova).
- **Faltas** e **Extensionistas** (com Substituições) também saem na folha.
- `lib/format.js`: `agoraISO()`, o horário de Brasília para o "gerado em".

**Docs**
- `docs/roadmap.md`: **Fase 13** (13.1 a 13.6) e a linha 12.16b.
- `docs/decisoes.md`: ADR-28.
- `docs/modulos/m12-relatorios.md`: API, tela, impressão e o **catálogo proposto**.
- `docs/modulos/m06-evolucao.md`: regra da confirmação.

## Catálogo proposto (o dono valida antes das próximas etapas)
| Etapa | Relatórios |
|---|---|
| 13.2 Atendimentos | por clínica; por professor; por dia da semana e horário (ocupação); remarcações e cancelamentos com motivo |
| 13.3 Pacientes | por situação, com aluno responsável; novos no período; sem atendimento há X dias; faixa etária |
| 13.4 Acadêmico | pacientes por aluno (carga); matrículas por grupo e período; alunos sem paciente |
| 13.5 Documentos | pendências por aluno e professor; tempo até a aprovação; anamneses por tipo e inativadas; evoluções atrasadas |
| 13.6 BI | painel do período com gráficos (imprimível); comparação entre períodos; exportação CSV/Excel |

## Ação necessária do dono
- [ ] Relatórios → Atendimentos:
  - [ ] trocar o período para o semestre inteiro;
  - [ ] clicar no número "Faltou";
  - [ ] clicar em **Imprimir / PDF** e salvar como PDF.
- [ ] Imprimir também Faltas e Extensionistas.
- [ ] Na evolução, escrever um texto e clicar num modelo: deve pedir confirmação.
- [ ] **Validar o catálogo:**
  - [ ] tirar, acrescentar ou reordenar relatórios e etapas;
  - [ ] dizer se quer exportação CSV/Excel.

## Verificação realizada
- `node --check` e `require` das rotas de relatórios: OK.
- `npm run conferir -w backend`: OK.
- `npm run build -w frontend`: OK.
- **Não** visto no navegador.
