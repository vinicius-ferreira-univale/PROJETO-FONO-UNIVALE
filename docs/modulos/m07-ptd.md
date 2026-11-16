# M07 — PTD (Planejamento Terapêutico Diário)

> Código:
> - backend: `backend/src/modules/ptds/`;
> - frontend: `frontend/src/features/ptds/`.
>
> Etapas **7.5–7.6** e impressão **9.3** do [roadmap](../roadmap.md). Fonte: `modelo_ptd.pdf` ([legado/formularios/](../legado/formularios/)), Q11, ADR-07. Fluxo base: [documentos clínicos](transversal-documentos-clinicos.md). Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
O plano de **um atendimento**: o aluno planeja antes, o professor aprova; depois da sessão o aluno registra o resultado e o professor aprova de novo.

## Como funciona (duas aprovações)

```mermaid
stateDiagram-v2
    [*] --> RASCUNHO: aluno planeja (antes do atendimento)
    RASCUNHO --> AGUARDANDO_APROVACAO: enviar planejamento
    AGUARDANDO_APROVACAO --> APROVADO: professor aprova o planejamento (resultado vazio)
    APROVADO --> AGUARDANDO_APROVACAO: após o atendimento, aluno preenche RESULTADO
    AGUARDANDO_APROVACAO --> CONCLUIDO: professor aprova (resultado preenchido)
    CONCLUIDO --> AGUARDANDO_APROVACAO: aluno altera
```

- O banco recusa APROVADO **com** resultado e CONCLUIDO **sem** resultado (`chk_ptds_fases`).
- A fase é deduzida pelo resultado: vazio = planejamento; preenchido = resultado.
- O atendimento nunca é bloqueado por causa do PTD.
- O texto do RESULTADO pode ser copiado para a evolução do dia (RF29).

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF26 | Preencher o PTD de um atendimento (diagnóstico, alterações, objetivos, estratégias, referências) com **Salvar rascunho** e **Enviar para aprovação**. | A |
| RF27 | Professor corrige e aprova o planejamento; depois do atendimento o aluno preenche o resultado e o professor aprova de novo (concluído). | A |
| RF28 | Não bloquear o atendimento sem PTD aprovado: sinalizar como pendente. | A |
| RF29 | Reaproveitar o resultado do PTD como texto da evolução do dia. | M |
| RF30 | Imprimir o PTD no layout do modelo oficial. | M |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN35 | Um PTD por atendimento. | Banco: `uk_ptds_atendimento` |
| RN36 | Duas aprovações: **planejamento** (APROVADO, sem resultado) e **resultado** (CONCLUIDO). | Banco: `chk_ptds_fases` |
| RN37 | O PTD não bloqueia o atendimento: se não estiver aprovado, o atendimento acontece e o PTD aparece como pendente. | **API** (não bloquear) + C6b |

## Formulário oficial

**Cabeçalho**

| Campo | Origem |
|---|---|
| Paciente, idade | `PESSOAS` (idade calculada pela data de nascimento) |
| Data da avaliação | PTG do paciente (`PTGS.data_avaliacao`) |
| Diagnóstico fonoaudiológico | `PTDS.diagnostico_fonoaudiologico` |
| Estagiários | Equipe do atendimento (EXECUTOU/ACOMPANHOU) |
| Supervisor | Professor SUPERVISIONOU do atendimento |

**Grade** (uma linha por atendimento): DATA · ALTERAÇÃO(ÕES) · OBJETIVO ESPECÍFICO · ESTRATÉGIA · RESULTADO, mais **Referências**.

- Os itens são **numerados e se cruzam** entre colunas (ex.: estratégia "1 e 2. Fotobiomodulação" atende às alterações 1 e 2). Por isso cada coluna é um campo `TEXT`, como no papel.
- Interface: editor com numeração automática por coluna.
- RESULTADO só é editável depois que o planejamento foi aprovado.
- Assinaturas na impressão: quem criou e quem aprovou.

## Notificação
Criar um PTD gera `PTD_CRIADO` ([M11](m11-notificacoes.md)).

## API (etapa 7.5)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/atendimentos/:id/ptd` | `DOCUMENTO_LER` (escopo) | `{ ptd \| null, equipe, data_avaliacao_ptg, resultado_liberado }`; abrir grava VIEW |
| `PUT /api/atendimentos/:id/ptd` `{ diagnostico_fonoaudiologico, alteracao, objetivo_especifico, estrategia, resultado, referencia, acao }` | `DOCUMENTO_EDITAR` (aprovar: professor) | Campo ausente mantém o valor; resultado só depois do planejamento aprovado; resultado vazio → APROVADO, preenchido → CONCLUIDO; criar gera `PTD_CRIADO` |

## Impressão (etapa 9.3)
Botão **Imprimir** no cartão do PTD → `/imprimir/atendimentos/:id/ptd`. É uma folha paisagem no modelo `modelo_ptd.pdf`:
- cabeçalho: Paciente, Idade (na data do atendimento), Data Avaliação (do PTG), Diagnóstico Fonoaudiológico, Estagiários (alunos da equipe) e Supervisor;
- tabela DATA (dd/mm) · ALTERAÇÃO(ÕES) · OBJETIVO ESPECÍFICO · ESTRATÉGIA · RESULTADO, com o texto quebrando de página e o cabeçalho repetido;
- "Referências:" e as assinaturas: quem criou o PTD (aluno) e quem aprovou (ou, sem aprovação, o professor supervisor).

PTD ainda não aprovado: a tela avisa, mas o aviso não sai no papel. Sem mudança na API: a tela usa o PTD, o atendimento e a ficha do paciente.

## Critérios de aceite
- [ ] Rascunho → enviar → professor aprova (APROVADO, sem resultado).
- [ ] O campo RESULTADO só fica editável depois do planejamento aprovado.
- [ ] Preencher o resultado volta para AGUARDANDO_APROVACAO; a aprovação leva a CONCLUIDO.
- [ ] O atendimento é registrado mesmo com o PTD em rascunho, e o PTD aparece como pendente.
- [ ] Criar um PTD gera notificação geral.
- [x] A impressão segue `modelo_ptd.pdf`.

## Perguntas em aberto
- [ ] [P13](../pendencias.md) — transições depois de CONCLUIDO.
