# M13 — Sistema (clínicas, modelos de texto, configurações)

> Código:
> - backend: `backend/src/modules/sistema/` (clinicas, modelosTexto, configuracoes);
> - frontend: `frontend/src/features/sistema/`.
>
> Etapas **6.1** (clínicas), **7.2** (modelos de texto) e **8.1** (configurações) do [roadmap](../roadmap.md) — antecipadas porque agenda e evolução dependem delas. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Cadastros de apoio que mudam pouco: as clínicas ("exames"), os textos-padrão que viram botões na evolução e as chaves de configuração (pasta raiz do Drive, link do Vivver).

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF47 | Tela de configurações (pasta raiz do Drive e outras chaves). | A |
| RF48 | Cadastro de modelos de texto (nome do botão, texto, ordem, ativo). | A |
| RF49 | Cadastro de clínicas. | A |

## Regras
- Clínica = "exame" (ADR-05): Voz, Linguagem Infantil, Motricidade Orofacial… Inativar em vez de apagar.
- Modelo de texto inativo some da tela da evolução; a ordem cadastrada é a ordem dos botões.
- Alterar configuração grava quem alterou e quando (+ auditoria).

## Dados
`CLINICAS`, `MODELOS_TEXTO`, `CONFIGURACOES` (chaves conhecidas: `drive_pasta_raiz_id`, `vivver_url`).

## Permissões
`MODELO_TEXTO_GERENCIAR` (professor e aluno), `CONFIGURACAO_GERENCIAR` (professor). Clínicas: definir código ([B-01](../backlog.md)).

## API (modelos de texto — etapa 7.2)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/modelos-texto` | `DOCUMENTO_EDITAR` ou `MODELO_TEXTO_GERENCIAR` | Botões ativos, na ordem (`?todos=1` inclui inativos para quem gerencia) |
| `POST /api/modelos-texto` · `PUT /api/modelos-texto/:id` | `MODELO_TEXTO_GERENCIAR` | Cria/edita (nome do botão, texto, ordem; inativar pelo PUT). Sem exclusão |
| `GET /api/clinicas/opcoes` | login | Clínicas ativas (o cadastro é a 6.1) |

## Critérios de aceite
- [ ] Alterar a pasta raiz do Drive grava quem alterou e quando.
- [ ] Desativar um modelo de texto tira o botão da tela da evolução.
