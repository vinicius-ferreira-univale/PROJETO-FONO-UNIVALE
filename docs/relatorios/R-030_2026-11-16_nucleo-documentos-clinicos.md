# R-030 — Núcleo dos documentos clínicos

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.1 — transições comuns, aprovação, avisos, VIEW |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 7.1: a regra "aluno preenche, professor aprova" (RN26–RN30) escrita **uma vez**, para evolução, PTD, PTG e anamnese.

## O que foi feito
- `backend/src/modules/documentos/documentos.service.js`:
  - `transicao(...)` (função pura): nova situação + aprovador e data, como o banco exige (`chk_*_aprovacao`), + qual aviso gerar;
  - só professor aprova (mesmo que alguém configure "aluno aprova", a API recusa com mensagem clara; o banco também recusa);
  - PTD: opção `fases` (resultado vazio → APROVADO; preenchido → CONCLUIDO), respeitando `chk_ptds_fases`;
  - `autoria` (quem criou / alterou por último), `registrar` (auditoria + aviso), `registrarLeitura` (VIEW).
- `docs/modulos/transversal-documentos-clinicos.md` — tabela das transições implementadas.

## Decisões tomadas
- Professor que altera um documento já aprovado **reaprova** (vira o aprovador, com data nova); aluno que altera faz voltar para aprovação.
- Professor que grava sem clicar em "Aprovar" deixa como "aguardando aprovação".
- PTD depois de CONCLUIDO segue o diagrama atual (aluno altera → volta para aprovação). **A P13 pode mudar isso.**

## Ação necessária do dono
- [ ] Conferir a tabela de transições em `docs/modulos/transversal-documentos-clinicos.md` (é a regra da clínica, em formato de tabela).
- [ ] Validar a etapa 7.1.

## Verificação realizada
- 18 casos testados (aluno, professor, aluno com permissão de aprovar configurada por engano, PTD nas duas fases): todos de acordo com o diagrama e com as regras do banco.
- Usado de verdade a partir da evolução (7.3).
