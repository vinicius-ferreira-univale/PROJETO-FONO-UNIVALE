# R-045 — Painel inicial por perfil

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 8.9 — painel inicial (professor, secretária, aluno) |
| Branch / commit | desenvolvimento / commit `feat(etapa-8.9)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- **Início** (substitui a tela provisória):
  - "Olá, Fulano" com o nome curto;
  - **quatro números** das pendências (aguardando aprovação, sem evolução, PTD a concluir, rascunhos). Cada número leva à lista correspondente em Documentos;
  - **Hoje na agenda**: os atendimentos do dia, com hora, paciente, clínicas e situação; tocar abre o atendimento;
  - uma linha discreta com a situação do sistema (API/banco), que antes ocupava a tela inteira.
- **Documentos** (`/documentos`, que estava "em construção"): as quatro listas da 8.8, com o selo do tipo (Evolução/PTD/PTG/Anamnese) ou da situação do atendimento. Cada linha abre onde o documento é editado:
  evolução e PTD → atendimento; PTG → ficha do paciente; anamnese → página da anamnese.
- **Por perfil:**
  - **professor:** a primeira lista é "Aguardando sua aprovação";
  - **aluno:** os "Rascunhos" vêm primeiro, e o aguardando aparece como "Enviados ao professor"; ele só vê os pacientes vinculados a ele;
  - **secretária:** não lê documentos, então vê só a agenda do dia.
- `lib/dominio.js`: `TIPO_DOCUMENTO` (rótulos dos quatro tipos).

## Decisões tomadas
- O painel do aluno e o do professor são a mesma tela: muda só a ordem e o texto. Assim fica um lugar só para manter.

## Ação necessária do dono
- [ ] Entrar como professor e como aluno (seed) e conferir os números e as listas.
- [ ] Validar a etapa 8.9.

## Verificação realizada
- `npm run build` do front OK.
