# M10 — Mídias no Google Drive

> Código:
> - backend: `backend/src/modules/midias/` e `backend/src/integrations/google-drive/cliente.js` (**com a trava** `DRIVE_ESCRITA_HABILITADA` — HARNESS regra 6);
> - frontend: `frontend/src/features/midias/`.
>
> Etapas **8.2–8.4** do [roadmap](../roadmap.md). Fonte: reunião 28/10/2026, ADR-11. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
O aluno fotografa, grava áudio ou vídeo na sessão (pelo celular) e o arquivo vai para a pasta do atendimento no Drive institucional da clínica — nunca para o servidor do portal.

## O que foi combinado com a clínica
- Arquivos (foto, áudio, vídeo) vão para o Drive institucional da clínica.
- Pasta raiz configurável (chave `drive_pasta_raiz_id` em `CONFIGURACOES`, tela em [M13](m13-sistema.md)).
- **Uma pasta por atendimento**, criada no primeiro envio e reaproveitada nos seguintes.
- Nome da pasta: `<sequência>_<data>_<nomepaciente>`, sequência incremental **por paciente** (linha do tempo). Exemplo da clínica: `01_11112026_nomedopaciente`.
- O banco guarda só a pasta (`drive_folder_id`, `drive_folder_url`, `nome_pasta`), não os arquivos.
- Pastas renomeadas ou apagadas à mão no Drive não são responsabilidade do sistema.

### Formato do nome (recomendação, a confirmar em [P5](../pendencias.md))
| Parte | Recomendado | Por quê |
|---|---|---|
| Sequência | 3 dígitos com zeros (`001`) | Sem zeros, o Drive ordena `10` antes de `2` |
| Data | `aaaammdd` (`20261112`) | Ordena por data automaticamente |
| Paciente | nome sem acentos, espaços ou símbolos, minúsculo | Evita problemas de caracteres |

## Como funciona (envio)

```mermaid
sequenceDiagram
    participant App as PWA (celular/PC)
    participant API
    participant DB as Banco
    participant G as Google Drive
    App->>API: quero enviar mídia (atendimento X, tipo, tamanho)
    API->>API: verifica MIDIA_ENVIAR + escopo do paciente
    API->>DB: já existe pasta do atendimento X?
    alt não existe
        API->>DB: BEGIN + próxima sequência do paciente (C7, FOR UPDATE)
        API->>G: cria pasta <seq>_<data>_<paciente> na pasta raiz (só com a trava ligada)
        API->>DB: INSERT ATENDIMENTOS_PASTAS_DRIVE + COMMIT
    end
    API->>G: abre sessão de upload "resumable" na pasta
    API-->>App: URL da sessão de upload
    App->>G: envia o arquivo direto (em partes)
    App->>API: envio concluído
    API->>DB: LOGS_AUDITORIA (MIDIA_ENVIADA)
```

- **Upload resumível direto para o Drive**: o arquivo não passa pelo servidor (RNF05) e um envio interrompido no celular pode continuar.
- Se a criação da pasta no Drive falhar: ROLLBACK, não grava a linha.
- **Trava desligada** (`DRIVE_ESCRITA_HABILITADA` ≠ `true`): a API simula (pasta fictícia, log) e não chama o Google.
- **Compressão** de vídeo/áudio no cliente: avaliar ([P10](../pendencias.md)); não é requisito da primeira versão.

## Autenticação no Google ([P8](../pendencias.md))
- **Drive compartilhado** (Workspace) + conta de serviço: mais simples, se a UNIVALE permitir. Conta de serviço não tem cota própria e, em geral, não cria arquivos no "Meu Drive" de outra pessoa.
- **OAuth com uma conta da clínica** (refresh token guardado com segurança): funciona com o "Meu Drive" da clínica.
- Em qualquer caso, credenciais em variáveis de ambiente ou cofre, **nunca** no banco ou no repositório (RNF04).

## Implementado (8.2)
| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/atendimentos/:id/midias/pasta` | `MIDIA_ENVIAR` ou `DOCUMENTO_LER` (com escopo) | `{ pasta \| null, escrita_habilitada }`; `pasta.simulada` = criada com a trava desligada |
| `POST /api/atendimentos/:id/midias/pasta` | `MIDIA_ENVIAR` (com escopo) | Devolve a pasta ou cria no primeiro envio: atendimento e paciente travados → C7 → Drive → INSERT + auditoria, tudo numa transação |

- **Nome da pasta:** `001_20261112_maria-da-silva`. A data é a do agendamento; o nome fica sem acentos, minúsculo, com hífen no lugar de espaço. A regra está numa função só (`midias.service.nomePasta`) e pode mudar se a P5 pedir.
- **Situações que recebem mídia:** agendado, realizado e faltou (este para o atestado, P7). Cancelado e remarcado não recebem.
- **Pasta raiz não configurada:** a API recusa, com o pedido para configurar em Sistema → Configurações.
- **Cliente** (`integrations/google-drive/cliente.js`): REST do Drive v3 com `supportsAllDrives=true`, sem biblioteca do Google.
  O token vem de `autenticacao.js`, por conta de serviço ou OAuth, conforme `GOOGLE_AUTH_MODO` (P8). As variáveis estão no `backend/.env.example`.
- **Envio (8.3):**
  - `POST …/midias/envios` com `{ nome_arquivo, tipo_mime, tamanho }`: aceita só `image/*`, `audio/*` e `video/*`, até 2 GB. Garante a pasta e abre a sessão resumível no Drive, com o `Origin` do site para o Google liberar o envio pelo navegador. Devolve `{ pasta, url_upload, simulada }`.
  - O navegador envia o arquivo **direto** para `url_upload`; o servidor nunca recebe o arquivo.
  - `POST …/midias/envios/confirmar` com `{ …mesmos campos, drive_file_id }`: com a trava ligada, confere no Drive que o arquivo está na pasta do atendimento. Grava `MIDIA_ENVIADA` na auditoria (tabela `ATENDIMENTOS_PASTAS_DRIVE`).
  - Simulado: `url_upload = null`; a tela pula o envio e só confirma.
- **Trava desligada:** a pasta recebe o id `simulado-<uuid>`, com mensagem no log do servidor. É gravada normalmente no banco, então o fluxo inteiro pode ser testado.

## Tela (8.4)
- **Onde:** cartão **Mídias** na tela do atendimento, para quem tem `MIDIA_ENVIAR` ou `DOCUMENTO_LER`. Quem só lê vê a pasta e o botão "Abrir pasta no Drive", sem os botões de envio.
- **Botões:** Tirar foto, Gravar vídeo e Gravar áudio (abrem a câmera ou o gravador do celular) e Escolher arquivos (vários de uma vez).
- **Envio** (`lib/envioResumivel.js`):
  - um arquivo por vez, em partes de 8 MB, com barra de progresso;
  - se a internet cair, aparece **Retomar**, que pergunta ao Google até onde chegou e continua dali;
  - sessão expirada: pede para enviar de novo.
- **Conferido antes de enviar:** tipo (só foto, áudio ou vídeo; deduz pela extensão quando o celular não informa) e tamanho (até 2 GB).
- **Modo de teste:** aviso amarelo quando a trava está desligada. A pasta aparece como "simulada" e nenhum arquivo sai do aparelho.
- **Limite:** o "Retomar" funciona enquanto a tela estiver aberta. Se fechar o app no meio, é preciso escolher o arquivo de novo, porque o navegador não guarda o arquivo.

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF38 | Enviar foto, áudio e vídeo da tela do atendimento (inclusive pelo celular, via PWA) para a pasta do atendimento no Google Drive. | A |
| RF39 | Criar a pasta no primeiro envio, com nome `<sequência>_<data>_<paciente>` e sequência incremental por paciente. | A |
| RF40 | Abrir a pasta do atendimento no Drive a partir do sistema. | A |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN41 | Uma pasta do Drive por atendimento, criada no primeiro envio e reaproveitada nos seguintes. | Banco: `uk_atendimentos_pastas_drive_atendimento` |
| RN42 | A sequência da pasta é incremental **por paciente** e não se repete. | Banco: `uk_atendimentos_pastas_drive_sequencia` + **API** (MAX+1 em transação, C7) |
| RN43 | A pasta pertence ao mesmo paciente do atendimento. | **API** confere ao gravar a pasta |
| RN44 | Pastas renomeadas ou apagadas manualmente no Drive não são responsabilidade do sistema. | Acordo com a clínica |

## Atestado de falta ([P7](../pendencias.md))
O modelo guarda a justificativa em texto. Se a clínica quiser guardar o arquivo do atestado, o caminho natural é enviá-lo para a pasta do Drive daquele atendimento, pelo mesmo fluxo.

## Critérios de aceite
- [ ] O primeiro envio cria a pasta com a próxima sequência do paciente; o segundo envio do mesmo atendimento usa a mesma pasta.
- [ ] Dois envios simultâneos para atendimentos diferentes do mesmo paciente não geram a mesma sequência.
- [ ] Um vídeo grande enviado pelo celular continua depois de uma queda de conexão.
- [ ] O arquivo não fica gravado no servidor do portal.
- [ ] Com a trava desligada, nada é criado no Drive.

## Tela Técnico (13.14, ADR-32)
- Menu Administração → **Técnico** (só o perfil TECNICO).
- Ali ficam a forma de acesso (conta de serviço ou OAuth), as credenciais (segredos cifrados no banco) e o **Envio real** (trava). O botão **Testar conexão** lê a pasta raiz sem gravar nada.
- Vale o que foi salvo na tela; o resto vem do `.env`. Mudança vale na hora, sem reiniciar.
- Conta de serviço exige pasta num **Drive compartilhado**. Com OAuth, serve o "Meu Drive" da conta que autorizou.

