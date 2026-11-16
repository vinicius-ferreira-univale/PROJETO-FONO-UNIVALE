# Documentos clínicos — fluxo comum (evolução, PTD, PTG, anamnese)

> Código:
> - backend: `backend/src/modules/documentos/` (núcleo comum) — usado por evolucoes, ptds, ptgs, anamneses;
> - frontend: `frontend/src/components/ui/BadgeSituacao` + `frontend/src/features/documentos/`.
>
> Etapa **7.1** do [roadmap](../roadmap.md). Fonte: notas da reunião 28/10/2026, respostas Q1–Q18 ([legado/reuniao/](../legado/reuniao/)), ADR-06. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Os quatro tipos de documento clínico seguem **a mesma regra da clínica**: o aluno preenche, o professor preenche, corrige e aprova.
Este documento define essa regra uma vez; cada módulo (M06–M09) só descreve o que é próprio dele.

## Como funciona (estados)

```mermaid
stateDiagram-v2
    [*] --> RASCUNHO: aluno ou professor cria
    RASCUNHO --> RASCUNHO: salvar rascunho
    RASCUNHO --> AGUARDANDO_APROVACAO: aluno envia
    RASCUNHO --> APROVADO: professor preenche e aprova
    AGUARDANDO_APROVACAO --> AGUARDANDO_APROVACAO: aluno altera
    AGUARDANDO_APROVACAO --> APROVADO: professor aprova (pode corrigir antes)
    APROVADO --> AGUARDANDO_APROVACAO: aluno altera
    APROVADO --> APROVADO: professor altera
```

O PTD tem uma segunda aprovação (CONCLUIDO) — ver [m07-ptd.md](m07-ptd.md).

- Toda gravação atualiza `id_pessoa_ultima_alteracao` e `data_hora_ultima_alteracao`.
- Ao aprovar: `id_professor_aprovacao` e `data_hora_aprovacao` (obrigatórios pelo banco).
- Abrir qualquer documento grava `VIEW` em `LOGS_AUDITORIA` ([auditoria](transversal-auditoria-lgpd.md)).

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN26 | **Aluno** preenche e altera; ao salvar como final, o documento vai para **AGUARDANDO_APROVACAO**. Se o aluno alterar um documento já aprovado, ele volta para AGUARDANDO_APROVACAO. | **API** |
| RN27 | **Professor** preenche, altera e aprova. | **API** (permissão `DOCUMENTO_APROVAR`) |
| RN28 | Só um professor pode constar como aprovador, e não há aprovação sem aprovador e data. | Banco: FK para `PROFESSORES` + `chk_*_aprovacao` |
| RN29 | Cada documento registra quem criou, quem alterou por último e quando. | **API** preenche `id_pessoa_ultima_alteracao` e `data_hora_ultima_alteracao` |
| RN30 | Status: RASCUNHO → AGUARDANDO_APROVACAO → APROVADO (PTD tem também CONCLUIDO). | Banco: `chk_*_situacao` |
| RN25 | Documentos clínicos não são apagados (sem rota DELETE). | Banco: ON DELETE RESTRICT |

## Dados
Colunas de controle iguais em `EVOLUCOES`, `PTDS`, `PTGS`, `ANAMNESES`: `situacao`, `id_pessoa_criacao`, `data_hora_criacao`,
`id_pessoa_ultima_alteracao`, `data_hora_ultima_alteracao`, `id_professor_aprovacao`, `data_hora_aprovacao`.
Detalhe em [dicionário de dados](../../database/dicionario-de-dados.md).

## Permissões
`DOCUMENTO_LER`, `DOCUMENTO_EDITAR`, `DOCUMENTO_APROVAR` (todas com escopo) — ver [m01](m01-acesso-e-permissoes.md#catálogo-de-permissões).

## Implementação (etapa 7.1)
`backend/src/modules/documentos/documentos.service.js` — usado por evolução, PTD, PTG e anamnese:
- `transicao({ usuario, atual, acao, fases? })` → `{ situacao, id_professor_aprovacao, data_hora_aprovacao, evento }`. Ações pedidas pela tela:
  `SALVAR_RASCUNHO` (ainda não está pronto), `ENVIAR` (aluno manda para aprovação; professor grava sem aprovar), `APROVAR` (só professor).
- `autoria(usuario, criando)`, `registrar(...)` (auditoria + aviso `DOCUMENTO_AGUARDANDO_APROVACAO`/`DOCUMENTO_APROVADO`) e `registrarLeitura` (VIEW).

| Quem | Situação antes | Ação | Fica |
|---|---|---|---|
| Aluno | novo / RASCUNHO | SALVAR_RASCUNHO | RASCUNHO |
| Aluno | qualquer | ENVIAR (ou alterar) | AGUARDANDO_APROVACAO |
| Professor | qualquer | APROVAR | APROVADO (PTD com resultado: CONCLUIDO) |
| Professor | APROVADO/CONCLUIDO | ENVIAR (alterar) | continua aprovado (reaprovado por ele) |
| Professor | RASCUNHO/AGUARDANDO | ENVIAR | AGUARDANDO_APROVACAO |

## Perguntas em aberto
- [ ] [P13](../pendencias.md) — transições do PTD depois de CONCLUIDO (professor altera? volta para qual estado?).
