# M08 — PTG (Planejamento Terapêutico Geral)

> Código:
> - backend: `backend/src/modules/ptgs/`;
> - frontend: `frontend/src/features/ptgs/`.
>
> Etapa **7.14** e impressão **9.4** do [roadmap](../roadmap.md). Fonte: `modelo_ptg.pdf` ([legado/formularios/](../legado/formularios/)). Fluxo: [documentos clínicos](transversal-documentos-clinicos.md). Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
O plano **geral** do paciente, elaborado a partir dos PTDs. Um por paciente, com aprovação do professor.

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF31 | Um PTG por paciente, com aprovação do professor. | M |
| RF32 | Sugerir no PTG alterações e objetivos já usados nos PTDs do paciente. | B |
| RF33 | Imprimir o PTG no layout do modelo oficial. | M |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN38 | Um PTG por paciente. | Banco: `uk_ptgs_paciente` |
| RN26–RN30 | Fluxo de aprovação comum. | [documentos clínicos](transversal-documentos-clinicos.md) |

## Formulário oficial
**Cabeçalho**: paciente, idade, **hipótese diagnóstica**, **data da avaliação**, estagiários (aluno responsável), supervisor (professor que aprovou).
**Grade**: ALTERAÇÃO · OBJETIVO ESPECÍFICO · ESTRATÉGIA (sem data e sem resultado). Colunas em `TEXT`, numeradas, como no PTD.

## Dados
`PTGS` (a `data_avaliacao` aparece também no cabeçalho do PTD).

## API (etapa 7.14)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/pacientes/:id/ptg` | `DOCUMENTO_LER` (escopo) | PTG do paciente (ou null); abrir grava VIEW |
| `PUT /api/pacientes/:id/ptg` `{ data_avaliacao, hipotese_diagnostica, alteracao, objetivo_especifico, estrategia, acao }` | `DOCUMENTO_EDITAR` (aprovar: professor) | Cria/altera (campo ausente mantém); fluxo de aprovação comum |

## Impressão (etapa 9.4)
Botão **Imprimir** no cartão do PTG (ficha do paciente) → `/imprimir/pacientes/:id/ptg`. É uma folha paisagem no modelo `modelo_ptg.pdf`:
- Paciente/Idade (na data da avaliação), Hipótese Diagnóstica/Data Avaliação, Estagiários (o aluno responsável atual; sem ele, quem escreveu)/Supervisor (quem aprovou);
- tabela ALTERAÇÃO · OBJETIVO ESPECÍFICO · ESTRATÉGIA e as assinaturas.

## Critérios de aceite
- [ ] Um segundo PTG para o mesmo paciente é recusado com mensagem clara.
- [ ] Aprovação pelo professor, como nos demais documentos.
- [x] A impressão segue `modelo_ptg.pdf`.
