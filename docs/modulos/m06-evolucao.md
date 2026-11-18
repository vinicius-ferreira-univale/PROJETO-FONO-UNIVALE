# M06 — Evolução

> Código:
> - backend: `backend/src/modules/evolucoes/`;
> - frontend: `frontend/src/features/evolucoes/`.
>
> Etapas **7.3–7.4** e impressão **9.2** do [roadmap](../roadmap.md). Fonte: `folha_evolucao.pdf` ([legado/formularios/](../legado/formularios/)), Q10. Fluxo de aprovação: [documentos clínicos](transversal-documentos-clinicos.md). Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
O relato de cada atendimento. Depois de aprovada, a evolução é copiada (texto puro) e colada no **Vivver**. É obrigatória até para falta e cancelamento.

## Como funciona
1. Na tela do atendimento, a equipe abre a evolução. Os **botões de modelo de texto** (cadastrados em [M13](m13-sistema.md)) **substituem todo o texto** da evolução pelo texto do modelo (ex.: "FALTOU", "CANCELADO"); não somam um ao outro (dono, 18/11).
2. Aluno salva → AGUARDANDO_APROVACAO; professor aprova (fluxo comum).
3. A cada alteração, o texto anterior vai para `EVOLUCOES_HISTORICOS` (mesma transação).
4. **Copiar evolução** copia o texto puro para colar no Vivver.
5. O resultado do PTD do dia pode ser reaproveitado como texto (RF29, [M07](m07-ptd.md)).

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF20 | Registrar a evolução de cada atendimento (obrigatória, inclusive cancelado e falta). | A |
| RF21 | Botões de modelo de texto na tela da evolução, gerados dinamicamente a partir do cadastro de modelos. | A |
| RF22 | Botão **Copiar evolução** (texto puro, pronto para colar no Vivver). | A |
| RF23 | Guardar a versão anterior a cada alteração (quem, quando, texto). | A |
| RF24 | Marcar quais participantes escreveram a evolução. | M |
| RF25 | Imprimir a folha de evolução do paciente (texto corrido em ordem cronológica + página final com participantes, datas e horários, no formato de folha assinável). | M |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN31 | Uma evolução por atendimento. | Banco: `uk_evolucoes_atendimento` |
| RN32 | A evolução é **obrigatória** para todo atendimento, inclusive CANCELADO e FALTOU (registra só que não houve atendimento, usando o modelo de texto). | **API** + painel de pendências (C6c) |
| RN33 | A cada alteração, o texto anterior vai para `EVOLUCOES_HISTORICOS`, com quem alterou e quando. | **API** (na mesma transação) |
| RN34 | **Copiar evolução** copia o texto puro, sem formatação. | **Tela** |
| RN26–RN30 | Fluxo de aprovação comum. | [documentos clínicos](transversal-documentos-clinicos.md) |

## Folha de evolução (formulário oficial)
Campos do papel: **PACIENTE**, **Nº PRONT.**, e linhas com **DATA/HORA** e **EVOLUÇÃO**.
- Cada linha é a evolução de um atendimento: paciente e prontuário vêm do cadastro, data/hora do atendimento, texto de `EVOLUCOES.texto`.
- Impressão: lista cronológica (consulta C4) + página final de participantes (C4b) no formato de folha assinável.
- Não há campos além do texto.

## Dados
`EVOLUCOES`, `EVOLUCOES_HISTORICOS`, `ATENDIMENTOS_PARTICIPANTES.autor_evolucao` (RF24), `MODELOS_TEXTO`.

## Integração Vivver
Sem integração técnica. Como PWA instalada, o usuário mantém o APP FONO e o Vivver lado a lado. Link opcional no menu pela chave `vivver_url` em `CONFIGURACOES`.

## API (etapa 7.3)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/atendimentos/:id/evolucao` | `DOCUMENTO_LER` (escopo) | `{ evolucao \| null, versoes, equipe }`; abrir grava VIEW |
| `PUT /api/atendimentos/:id/evolucao` `{ texto, acao, autores? }` | `DOCUMENTO_EDITAR` (aprovar: `DOCUMENTO_APROVAR` + professor) | Cria/altera; `acao` = `SALVAR_RASCUNHO` \| `ENVIAR` \| `APROVAR`; texto alterado → versão anterior no histórico (mesma transação); `autores` = participantes que escreveram (RF24) |

A evolução pode ser escrita em qualquer situação do atendimento (inclusive antes de marcar como realizado).

## Impressão (etapa 9.2)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/pacientes/:id/evolucoes/folha` | `DOCUMENTO_LER` (escopo) | `{ paciente, evolucoes, participantes, nao_aprovadas }`: evoluções **aprovadas** em ordem cronológica (C4) e quem participou de cada atendimento (C4b). Cada evolução incluída grava `VIEW` |

Tela `/imprimir/pacientes/:id/evolucoes` (botão **Folha de evolução** na ficha):
- folha retrato no modelo `folha_evolucao.pdf`: logos, "PACIENTE / Nº PRONT." e a tabela DATA/HORA × EVOLUÇÃO, com o cabeçalho da tabela repetido em cada página;
- página final **PARTICIPANTES DOS ATENDIMENTOS**: data/hora, nome, participação, RA/CRFa e uma coluna em branco para assinatura (`*` = autor da evolução).

Rascunhos e evoluções aguardando aprovação ficam fora da folha, com aviso na tela ([P18](../pendencias.md)).

## Critérios de aceite
- [ ] Os botões de modelo de texto aparecem na ordem cadastrada e, ao clicar, trocam todo o texto pelo do modelo (sem concatenar).
- [ ] O aluno salva e a evolução fica AGUARDANDO_APROVACAO; o professor aprova; o aluno altera e ela volta para AGUARDANDO_APROVACAO.
- [ ] Cada alteração gera uma linha em `EVOLUCOES_HISTORICOS` com o texto anterior.
- [ ] **Copiar evolução** copia o texto puro.
- [ ] Atendimento FALTOU/CANCELADO sem evolução aparece no painel de pendências.
- [x] A folha de evolução impressa sai em ordem cronológica com a página de participantes.

## Perguntas em aberto
- [ ] [P6](../pendencias.md) — REMARCADO exige evolução?

- Botão de modelo com **texto escrito à mão** na evolução: pede confirmação antes de trocar (dono, 18/11). Com o campo vazio, ou só com o texto de outro modelo, troca direto.
