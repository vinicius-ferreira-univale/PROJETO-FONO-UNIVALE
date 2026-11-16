# R-044 — Painel de pendências (API)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.8 — painel de pendências (C6, C6b, C6c; RF44) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.8)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- Novo módulo `backend/src/modules/relatorios/` com o **painel**: `GET /api/painel/pendencias` devolve quatro listas:
  1. **Aguardando aprovação** (C6): evoluções, PTDs, PTGs e anamneses enviadas e ainda não aprovadas.
  2. **Rascunhos**: os mesmos quatro documentos, ainda em rascunho. Não faz parte do C6, mas é o "o que falta terminar" do aluno.
  3. **PTD pendente** (C6b): atendimento realizado sem PTD, ou com PTD ainda não concluído.
  4. **Sem evolução** (C6c): atendimento realizado, cancelado ou com falta, sem evolução.
- Cada lista vem com o **total** e até 100 itens, os mais antigos primeiro (são os mais atrasados).
- **Escopo:** o filtro é o mesmo da ficha do paciente (`DOCUMENTO_LER`). O professor vê a clínica inteira; o aluno vê só os pacientes vinculados a ele.
  Ex.: a Ana (aluna) só vê os rascunhos e as faltas sem evolução dos pacientes dela.

## Decisões tomadas
- A permissão do painel é `DOCUMENTO_LER` com escopo, e não `RELATORIO_VER`: assim o mesmo painel serve ao professor e ao aluno (etapa 8.9), cada um vendo o que lhe cabe.
- O REMARCADO não entra em "sem evolução" enquanto a P6 não for respondida (como já previa o C6c).

## Ação necessária do dono
- [ ] Validar a etapa 8.8. A tela fica na 8.9.

## Verificação realizada
- `require` do app OK; `npm run conferir` OK (79 trechos SQL conferidos contra o schema).
- Sem teste contra o banco (regra 1): ao testar, o dono pode conferir com o seed se a evolução em AGUARDANDO_APROVACAO aparece para o professor.
