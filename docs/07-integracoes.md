# 07 — Integrações

## 1. Google Drive (mídias dos atendimentos)

### O que foi combinado com a clínica
- Os arquivos (foto, áudio, vídeo) **não** ficam no servidor do portal: vão para o Drive institucional da clínica.
- A pasta raiz é configurável na tela de configurações (`configuracoes.drive_pasta_raiz_id`).
- **Uma pasta por atendimento**, criada no primeiro envio e reaproveitada nos seguintes.
- Nome da pasta: `<sequência>_<data>_<nomepaciente>`, com sequência incremental **por paciente**, formando a linha do tempo do tratamento. Exemplo da clínica: `01_11112026_patrickviniciusestevao`.
- O banco guarda só a pasta (`drive_folder_id`, `drive_folder_url`, `nome_pasta`), não os arquivos.
- Pastas renomeadas ou apagadas à mão no Drive não são responsabilidade do sistema.

### Formato do nome (recomendação, a confirmar)
| Parte | Recomendado | Por quê |
|---|---|---|
| Sequência | 3 dígitos com zeros (`001`) | Sem zeros, o Drive ordena `10` antes de `2` |
| Data | `aaaammdd` (`20261112`) | Ordena por data automaticamente; `ddmmaaaa` embaralha |
| Paciente | nome sem acentos, espaços ou símbolos, minúsculo | Evita problemas de caracteres |

### Fluxo de envio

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
        API->>G: cria pasta <seq>_<data>_<paciente> na pasta raiz
        API->>DB: INSERT atendimentos_pastas_drive + COMMIT
    end
    API->>G: abre sessão de upload "resumable" na pasta
    API-->>App: URL da sessão de upload
    App->>G: envia o arquivo direto (em partes)
    App->>API: envio concluído
    API->>DB: logs_auditoria (MIDIA_ENVIADA)
```

- **Upload resumível direto para o Drive**: o arquivo não passa pelo servidor (atende RNF05) e um envio interrompido no celular pode continuar.
- Se a criação da pasta no Drive falhar, faça ROLLBACK e não grave a linha.
- **Compressão** de vídeo e áudio: avaliar no cliente antes do envio (pedido da reunião); não é requisito para a primeira versão.

### Autenticação no Google (decidir na implementação)
- **Drive compartilhado** (Google Workspace) + conta de serviço: o caminho mais simples, se a UNIVALE permitir. Atenção: uma conta de serviço não tem cota própria e, em geral, não consegue criar arquivos numa pasta do "Meu Drive" de outra pessoa.
- **OAuth com uma conta da clínica** (refresh token guardado com segurança): funciona com o "Meu Drive" da clínica.
- Em qualquer caso, as credenciais ficam em variáveis de ambiente ou num cofre de segredos, **nunca** no banco ou no repositório (RNF04).

### Atestado de falta
A reunião citou faltas justificadas "mediante atestado". O modelo guarda a justificativa em texto. Se a clínica quiser guardar o arquivo do atestado, o caminho natural é enviá-lo para a pasta do Drive daquele atendimento, usando o mesmo fluxo. Ver [10-pendencias.md](10-pendencias.md).

## 2. Vivver (SUS)

- Sem integração técnica: o Vivver continua sendo alimentado à mão pela clínica.
- A tela da evolução tem o botão **Copiar evolução**, que copia o texto puro (sem formatação), pronto para colar.
- O atalho para abrir o Vivver não precisa de recurso no sistema: como PWA instalada, o usuário mantém os dois abertos lado a lado. Se quiserem um link no menu, guarde a URL em `configuracoes` (ex.: `vivver_url`).

## 3. Notificações

Quadro interno, sem push. Cada evento grava uma linha em `notificacoes` com `tabela_ref`/`id_ref` apontando para o registro de origem. Quem não tem permissão vê o aviso, mas não abre o registro.

| `tipo_evento` (sugestão) | Quando | Destino |
|---|---|---|
| `PTD_CRIADO` | Aluno cria um PTD | Geral |
| `DOCUMENTO_AGUARDANDO_APROVACAO` | Evolução, PTD, PTG ou anamnese vai para aguardando | Geral |
| `DOCUMENTO_APROVADO` | Professor aprova | Geral |
| `PACIENTE_ATRIBUIDO` | Novo aluno responsável | Geral |
| `ATENDIMENTO_AGENDADO` / `CANCELADO` | Mudança na agenda | Geral |
| `AVISO_MANUAL` | Professor ou coordenação escreve um aviso | Geral ou um perfil |

A lista final de eventos é definida durante a implementação; nenhum evento exige mudança no banco.

## 4. Auditoria (LGPD)

Grave em `logs_auditoria`:
- `LOGIN` (sucesso e falha);
- `VIEW` ao **abrir** qualquer documento clínico ou a ficha do paciente;
- `INSERT`/`UPDATE` em documentos clínicos, atendimentos, vínculos, permissões e configurações, com `dados_antes` e `dados_depois` em JSON;
- envio de mídia.

A secretária pode ler documentos clínicos (decisão da clínica), por isso o registro de `VIEW` é a forma de demonstrar quem acessou dados de saúde.
