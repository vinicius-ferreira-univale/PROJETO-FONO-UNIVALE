# R-072 — Cliente do Google Drive com trava e pasta do atendimento

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 8.2 — M10 RF39, RN41–RN43 |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.2)` (ver git log) |
| Status | Concluído — aguardando validação (simulado; P5 e P8 só ajustam detalhes) |

## Pedido
"Prossiga até encerrar a janela de tempo diário": seguir a ordem combinada. A 8.2 vem com a trava do Drive **desligada**, então tudo é simulado e nada chega ao Drive real.

## O que foi feito
**Backend: integração** (`backend/src/integrations/google-drive/`)
- `autenticacao.js`: token de acesso ao Google pelos dois caminhos da P8, escolhidos por `GOOGLE_AUTH_MODO`:
  - **conta_servico**: JWT assinado com a chave da conta de serviço;
  - **oauth**: refresh token de uma conta da clínica.

  O token fica guardado em memória. Credencial faltando dá erro claro ("acesso ao Drive não configurado"), sem expor detalhes.
- `cliente.js`: `criarPasta({ nome, idPastaPai })` pela API REST do Drive v3, com suporte a Drive compartilhado.
  - **Trava desligada** (padrão): não chama o Google. Devolve uma pasta `simulado-<uuid>` e escreve no log do servidor.
  - **Trava ligada:** cria a pasta de verdade. Erros do Google viram mensagens em português.
- `backend/src/config/env.js`: bloco `google` com as variáveis.
- `backend/.env.example`: as variáveis novas, vazias. Entrou só esse bloco: a sua alteração local (usuário e senha do banco) continua fora do commit.

**Backend: módulo `midias`** (novo, `backend/src/modules/midias/`)
- `atendimentosPastasDrive.repository.js`: buscar a pasta do atendimento, próxima sequência (consulta C7) e gravar.
- `midias.service.js`:
  - **`garantirPasta`:** numa transação, trava o atendimento e o paciente, calcula a próxima sequência do paciente, cria a pasta no Drive (ou simula) e grava, com auditoria. Se a pasta já existe, devolve a mesma (RN41). Se o Drive falhar, nada é gravado.
  - **`obterPasta`:** devolve a pasta (ou nada) e se a escrita está ligada.
  - **Nome:** `001_20261112_maria-da-silva`.
- `midias.controller.js` e `midias.routes.js`: `GET` e `POST /api/atendimentos/:id/midias/pasta`, com permissão e escopo (aluno só nos seus pacientes; fora do escopo responde 404).
- `pacientes.repository.js`: `travar(idPaciente)`. Garante que dois envios ao mesmo tempo, em atendimentos diferentes do mesmo paciente, não peguem a mesma sequência (RN42).
- `atendimentos.routes.js`: monta `/:id/midias`.

**Banco:** nada. A tabela `ATENDIMENTOS_PASTAS_DRIVE` e as mensagens das constraints já existiam.

**Docs**
- `docs/modulos/m10-midias-drive.md`: seção "Implementado".
- `docs/decisoes.md`: ADR-17.
- `docs/backlog.md`: B-04 (parte da pasta).
- `docs/roadmap.md`: 8.2 ☑️.

## Decisões tomadas
- **ADR-17:** sem a biblioteca `googleapis` (são duas chamadas REST); os dois modos de acesso prontos; nome com hífen no lugar de espaço.
- **Situações que recebem mídia:** agendado, realizado e faltou (para o atestado, P7). Cancelado e remarcado não recebem.
- **Data no nome:** a do agendamento.
- **Pasta raiz obrigatória** mesmo no modo simulado. Assim o teste também confere a configuração.

## Ação necessária do dono
- [ ] Em **Sistema → Configurações**, preencher a pasta raiz. No teste, qualquer link de pasta do Drive serve, porque nada será criado.
- [ ] A tela de envio vem na 8.4. Até lá, dá para testar pela API: `POST /api/atendimentos/<id>/midias/pasta` (logado como professor). Deve:
  - criar a linha em `ATENDIMENTOS_PASTAS_DRIVE` com sequência 1 e `drive_folder_id` começando com `simulado-`;
  - na segunda chamada, devolver a mesma pasta;
  - em outro atendimento do mesmo paciente, usar a sequência 2.
- [ ] **Não** ligar `DRIVE_ESCRITA_HABILITADA` ainda. Primeiro a P8 (TI da UNIVALE) e as credenciais.
- [ ] Validar a etapa 8.2.

## Verificação realizada
- `require` do app OK.
- `npm run conferir -w backend` OK (145 trechos SQL).
- Nome da pasta testado: "Maria Conceição D'Ávila" virou `001_20261112_maria-conceicao-d-avila`.
- Criação simulada testada: nenhuma chamada ao Google.
- **Não** testado contra o banco nem contra o Google real.
