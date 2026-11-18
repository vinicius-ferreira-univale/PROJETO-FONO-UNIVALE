# R-073 — Sessão de envio resumível e confirmação (MIDIA_ENVIADA)

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 8.3 — M10 RF38, RNF05 |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.3)` (ver git log) |
| Status | Concluído — aguardando validação (simulado) |

## Pedido
Continuação da sequência autorizada ("prossiga até encerrar a janela de tempo diário"). A trava do Drive continua **desligada**.

## O que foi feito
**Backend**
- `backend/src/integrations/google-drive/cliente.js`:
  - `abrirSessaoUpload(...)`: abre no Drive uma sessão de envio "resumível". O navegador manda o arquivo em partes, direto para o Google, e um envio interrompido no celular pode continuar. A sessão é aberta com o endereço do site, para o Google aceitar o envio pelo navegador. Com a trava desligada, simula.
  - `obterArquivo(id)`: confere em que pasta o arquivo ficou.
  - Mensagens de "não encontrado" agora dizem o que faltou (pasta raiz ou arquivo).
- `backend/src/modules/midias/`:
  - `POST /api/atendimentos/:id/midias/envios`: valida o arquivo (só foto, áudio ou vídeo, até 2 GB, nome sem caracteres proibidos), garante a pasta do atendimento (8.2) e devolve o endereço de envio.
  - `POST /api/atendimentos/:id/midias/envios/confirmar`: depois do envio, confere no Drive que o arquivo está na pasta deste atendimento (com a trava ligada) e grava `MIDIA_ENVIADA` na auditoria (quem, quando, nome, tipo e tamanho).
  - As duas rotas exigem `MIDIA_ENVIAR` e respeitam o escopo do aluno.

**Banco / frontend:** nada. A tela vem na 8.4.

**Docs**
- `docs/modulos/m10-midias-drive.md`: o fluxo de envio.
- `docs/backlog.md`: **B-07** (CSP do site publicado precisa liberar o Google).
- `docs/roadmap.md`: 8.3 ☑️.

## Decisões tomadas
- **O servidor nunca recebe o arquivo** (RNF05). Ele só abre a sessão e registra a confirmação.
- **Limite de 2 GB por arquivo.** Cabe um vídeo longo gravado no celular. Se a clínica precisar de mais, é uma constante.
- **Só foto, áudio e vídeo por enquanto.** Atestado em PDF depende da P7 (pergunta 11 da mensagem do grupo).
- **A confirmação confere o arquivo no Drive.** Assim, ninguém registra na auditoria um envio que não aconteceu ou que foi para outra pasta.

## Ação necessária do dono
- [ ] A tela vem na 8.4. Até lá, pela API, logado como professor: `POST /api/atendimentos/<id>/midias/envios` com `{ "nome_arquivo": "foto.jpg", "tipo_mime": "image/jpeg", "tamanho": 12345 }`. Deve:
  - devolver `simulada: true` e `url_upload: null`;
  - depois do `…/envios/confirmar` com os mesmos campos, gravar a linha `MIDIA_ENVIADA` em `LOGS_AUDITORIA`.
- [ ] Tentar com `"tipo_mime": "application/zip"`: deve ser recusado.
- [ ] Validar a etapa 8.3.

## Verificação realizada
- `require` do app OK.
- `npm run conferir -w backend` OK.
- **Não** testado contra o banco nem contra o Google real. O envio de verdade só pode ser testado com a P8 resolvida e a trava ligada pelo dono.
