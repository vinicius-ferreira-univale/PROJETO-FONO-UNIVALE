# R-096 — Menu "Atendimentos" (lista) e seções que abrem e fecham na ficha do atendimento

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.16 (nova) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.16)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
1. Um item de menu abaixo de Agenda com os atendimentos, os mesmos da Agenda, mas numa lista para entrar na ficha da consulta. Hoje é preciso achar o dia e o paciente na Agenda.
2. Na ficha da consulta, tornar Equipe, Mídias, Evolução e PTD seções que abrem e fecham.

## O que foi feito
- **`features/agenda/AtendimentosPage.jsx` (novo), rota `/atendimentos`:**
  - lista no padrão das outras telas, os mais recentes primeiro;
  - **busca** por paciente, prontuário, professor ou clínica;
  - filtro de **situação** e **período De/Até** dentro do cartão de filtros (padrão: mês atual);
  - resumo "N atendimentos" e **Lista/Cartões**;
  - clicar abre a ficha do atendimento; "+ Novo atendimento" abre o agendamento.
  - Usa a mesma consulta da Agenda, então o aluno continua vendo só os seus pacientes.
  - Os filtros ficam no endereço da página: voltar da ficha mantém a busca.
- **Menu:** item **Atendimentos** logo abaixo de Agenda, com ícone de prancheta e a mesma permissão da Agenda.
- **`components/ui/Card.jsx`:**
  - novo modo **`retratil`**: o título vira o botão de abrir e fechar, com seta;
  - cada seção lembra no navegador se ficou aberta ou fechada (`chave`).
- **Ficha do atendimento:** **Equipe, Mídias, Evolução e PTD** abrem e fecham. Os botões do título (ex.: "Incluir" na Equipe) continuam funcionando com a seção fechada.
- Docs:
  - `m05-agenda-e-atendimentos.md`;
  - `HARNESS.md` (cartão retrátil);
  - roadmap 12.16.

## Ação necessária do dono
- [ ] Menu → **Atendimentos**:
  - buscar um paciente, filtrar por "Faltou", mudar o período;
  - alternar Lista/Cartões;
  - abrir uma consulta.
- [ ] Na ficha da consulta: fechar a Evolução, sair e voltar. Ela deve continuar fechada.
- [ ] Validar a etapa 12.16.

## Verificação realizada
- `npm run build -w frontend` OK.
- **Não** visto no navegador.
