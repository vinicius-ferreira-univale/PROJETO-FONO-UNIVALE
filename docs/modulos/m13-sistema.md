# M13 — Sistema (clínicas, modelos de texto, configurações)

> Código:
> - backend: `backend/src/modules/sistema/` (clinicas, modelosTexto, configuracoes);
> - frontend: `frontend/src/features/sistema/`.
>
> Etapas **6.1** (clínicas), **7.2** (modelos de texto) e **8.1** (configurações) do [roadmap](../roadmap.md) — antecipadas porque agenda e evolução dependem delas. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Cadastros de apoio que mudam pouco: as clínicas e os exames de cada uma (ADR-20), os textos-padrão que viram botões na evolução e as chaves de configuração (pasta raiz do Drive, link do Vivver).

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF47 | Tela de configurações (pasta raiz do Drive e outras chaves). | A |
| RF48 | Cadastro de modelos de texto (nome do botão, texto, ordem, ativo). | A |
| RF49 | Cadastro de clínicas. | A |

## Regras
- Clínica (Voz, Linguagem Infantil, Motricidade Orofacial…) oferece **exames** (ADR-20, migração 003). O catálogo fica em `EXAMES`, e o vínculo N:N em `CLINICAS_EXAMES`, marcado no cadastro da clínica. Inativar em vez de apagar. Registrar exame no atendimento: [P20](../pendencias.md).
  API: `GET/POST/PUT /api/exames`, `GET /api/exames/opcoes`, `PUT /api/clinicas/:id/exames { exames: [ids] }` (`CLINICA_GERENCIAR`).
- Modelo de texto inativo some da tela da evolução; a ordem cadastrada é a ordem dos botões.
- Alterar configuração grava quem alterou e quando (+ auditoria).

## Dados
`CLINICAS`, `MODELOS_TEXTO`, `CONFIGURACOES`. Chaves conhecidas, por seção (catálogo em `configuracoes.catalogo.js`):
- **Identidade visual:** `nome_aplicacao`, `nome_clinica`, `logo_instituicao_url`, `logo_curso_url`;
- **Mensagens de WhatsApp (13.12):** `msg_whatsapp_lembrete`, `msg_whatsapp_confirmacao`, `msg_whatsapp_remarcacao`, `msg_whatsapp_falta`, `msg_whatsapp_contato`;
- **Tela de entrada (13.11):** `login_fundo_tipo`, `login_fundo_cor`, `login_fundo_modelo`, `login_fundo_imagem_url`, `login_fundo_desfoque`, `login_fundo_camada`, `login_cartao_estilo`;
- **Suporte técnico:** `suporte_responsavel`, `suporte_email`, `suporte_telefone`, `suporte_horario`;
- **Créditos:** `creditos_apresentacao`, `creditos_professores`, `creditos_alunos`;
- **Integrações:** `drive_pasta_raiz_id`, `vivver_url`.

As chaves `aberta` (nomes, logos e o visual da tela de entrada; **não** suporte nem créditos — 13.12b) são lidas **sem login** em `GET /configuracoes/identidade` (13.10, ADR-29). Elas aparecem na entrada, no menu, nas impressões e na página `/sobre`.

## Permissões
`MODELO_TEXTO_GERENCIAR` (professor e aluno), `CONFIGURACAO_GERENCIAR` (professor), `CLINICA_GERENCIAR` (coordenação e secretaria — migrações 001/002, ADR-13).

## API (modelos de texto — etapa 7.2)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/modelos-texto` | `DOCUMENTO_EDITAR` ou `MODELO_TEXTO_GERENCIAR` | Botões ativos, na ordem (`?todos=1` inclui inativos para quem gerencia) |
| `POST /api/modelos-texto` · `PUT /api/modelos-texto/:id` | `MODELO_TEXTO_GERENCIAR` | Cria/edita (nome do botão, texto, ordem; inativar pelo PUT). Sem exclusão |
| `GET /api/clinicas/opcoes` | login | Clínicas ativas (seleção na agenda) |
| `GET /api/clinicas` | `CLINICA_GERENCIAR` | Todas, com quantos atendimentos usam cada uma (etapa 6.1) |
| `POST /api/clinicas` `{ clinica }` · `PUT /api/clinicas/:id` `{ clinica?, situacao? }` | `CLINICA_GERENCIAR` | Cria/edita/inativa, com auditoria. Nome repetido → "Já existe uma clínica com este nome." Sem exclusão |

## API (configurações — etapa 8.1)
As chaves conhecidas ficam num catálogo no código (`configuracoes.catalogo.js`): rótulo, descrição, regra do valor e se qualquer usuário logado pode ler. Uma chave fora do catálogo é recusada.

| Chave | Valor aceito | Quem lê |
|---|---|---|
| `drive_pasta_raiz_id` | Código da pasta, ou o link inteiro do Drive (o sistema extrai e guarda só o código) | Só quem gerencia |
| `vivver_url` | Endereço `http(s)://…` | Qualquer usuário logado (botão **Abrir Vivver** ao lado de **Copiar evolução**) |

| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/configuracoes` | `CONFIGURACAO_GERENCIAR` | Todas as chaves do catálogo, com valor, quem alterou e quando (vazio = ainda não configurada) |
| `GET /api/configuracoes/publicas` | login | `{ vivver_url }` |
| `PUT /api/configuracoes/:chave` `{ valor }` | `CONFIGURACAO_GERENCIAR` | Grava (cria se não existe), com quem/quando e auditoria `INSERT`/`UPDATE` |

## Critérios de aceite
- [x] Alterar a pasta raiz do Drive grava quem alterou e quando.
- [ ] Desativar um modelo de texto tira o botão da tela da evolução.
