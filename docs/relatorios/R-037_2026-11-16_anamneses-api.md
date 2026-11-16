# R-037 — Anamneses na API e esquemas compartilhados

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.7 — anamneses: API + validação contra o esquema |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.7)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 7.7.

## O que foi feito
- **`formularios/`** (nova pasta na raiz):
  - `README.md` com o formato dos esquemas e os 10 tipos de campo;
  - `versoes.json` (versão atual de cada tipo; os 4 estão `null` até a transcrição nas etapas 7.9–7.13).
  - JSON foi escolhido para o backend (`require`) e o frontend (import do Vite) lerem o **mesmo arquivo**, sem pacote com dois formatos de módulo.
- `backend/src/modules/anamneses/`:
  - `esquemas.js` — versão atual, leitura do esquema e validação por tipo de campo:
    - texto, data, número, sim/não, escolha única, múltipla escolha (com "outro"), escala, lista de itens (ex.: as 29 figuras);
    - campo que não existe na versão → recusado;
    - obrigatórios cobrados só ao enviar/aprovar;
    - campos marcados com `coluna` vão também para `queixa_principal`/`encaminhado_por`.
  - repository, service, controller e rotas:
    - nova anamnese usa a versão atual do formulário;
    - **alteração valida com a versão original** (regra 2 de versão);
    - atendimento ligado precisa ser do mesmo paciente (RN43);
    - VIEW ao abrir; fluxo de aprovação comum; auditoria e avisos.
- `backend/scripts/conferir-formularios.js` + `npm run conferir:formularios` (entra no `npm run conferir`).
- `docs/modulos/m09-anamneses.md` (implementação e API), `docs/decisoes.md`.

## Ação necessária do dono
- [ ] Validar o formato dos esquemas em `formularios/README.md` antes das transcrições (7.9–7.13).
- [ ] Validar a etapa 7.7.

## Verificação realizada
- `npm run conferir` OK (73 trechos SQL; 0 esquemas por enquanto); app monta.
- Validador testado com um esquema de exemplo cobrindo todos os tipos: resposta válida passa; 8 erros diferentes reconhecidos; rascunho incompleto aceito; caminho malicioso ("../x") não lê arquivo.
- Serviço com repositórios falsos: formulário não publicado → 400; enviar sem obrigatório → 400; atendimento de outro paciente → 400; rascunho incompleto ok; completar e enviar mantém a versão 1.0 e preenche a coluna da queixa.
