# R-040 — Esquema "Anamnese/Triagem Infantil (MO)" (v1.0)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.10 — transcrição do formulário `TRIAGEM_INFANTIL_MO` |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.10)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Transcrição de `docs/legado/formularios/anamnese_triagem_infantil_mo.pdf` (4 páginas).

## O que foi feito
- `formularios/esquemas/TRIAGEM_INFANTIL_MO/1.0.json` — **9 seções, 52 campos**:
  1. Identificação: dados do cadastro; responsável sugerido pelos responsáveis cadastrados; escola, professora; encaminhado por; queixa obrigatória;
  2. História de vida: gestação, parto, amamentação, com a ajuda "consulte as cadernetas"; hábitos deletérios — sucção digital, chupeta, sugar a língua, morder objetos, roer unhas — e observação; doenças/cirurgias; tratamentos;
  3. Deglutição e OFAs;
  4. Desenvolvimento motor e fala: caía muito / é desastrado como sim/não; orelhinha, audição, rotina, história escolar;
  5. Outras informações;
  6. Triagem — Motricidade orofacial;
  7. Triagem — Fala: **as 29 figuras na ordem do papel**, cada uma com acerto/troca/omissão, e campo para as produções da criança;
  8. Triagem — Linguagem: contexto funcional e conto espontâneo, com as instruções;
  9. Triagem de escrita e leitura: nome, números, letras, ditado; leitura com o **texto padrão** na ajuda.
- `formularios/versoes.json` — publicado `1.0`.
- `docs/pendencias.md` — **P17** (como marcar a nomeação); `docs/modulos/m09-anamneses.md`.

## Ação necessária do dono
- [ ] Levar a P17 à clínica e revisar a transcrição (mudança depois de usado = versão 1.1).
- [ ] Validar a etapa 7.10.

## Verificação realizada
- `npm run conferir:formularios` OK (2 esquemas); 29 figuras sem repetição; validação de exemplo sem erros; `npm run build:front` ok.
