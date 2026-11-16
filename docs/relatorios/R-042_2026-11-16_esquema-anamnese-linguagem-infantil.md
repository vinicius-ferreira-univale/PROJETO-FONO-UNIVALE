# R-042 — Esquema "Anamnese Linguagem Infantil" (v1.0)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.12 e 7.13 — transcrição do formulário `ANAMNESE_LINGUAGEM_INFANTIL` |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.12-7.13)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Transcrição de `docs/legado/formularios/anamnese_linguagem_infantil.pdf` (8 páginas, 26 seções).
As duas etapas (seções 1–13 e 14–26) saíram juntas: o formulário é quase todo de caixas de marcar, e a transcrição coube num prompt só.

## O que foi feito
- `formularios/esquemas/ANAMNESE_LINGUAGEM_INFANTIL/1.0.json`: **25 seções, 110 campos, 405 opções**. Cada bloco de "( ) item" do papel virou uma
  **múltipla escolha**, e cada "assinale uma", uma **escolha única**. As linhas livres viraram texto.
  - 1. Identificação: dados do cadastro, pais (nome, idade, profissão, escolaridade), informante, irmãos, com quem reside, **encaminhado por** (→ coluna `encaminhado_por`).
  - 2. Motivo da consulta: 11 motivos; **queixa nas palavras da família** (obrigatória → coluna `queixa_principal`); início; evolução; idade de início; expectativa.
  - 3 a 23: gestação, parto/neonatal (APGAR), amamentação/alimentação, hábitos orais, sono, marcos motores (cada um com "dentro do esperado / tardio / não lembra" + idade),
    comunicação, compreensão, expressão, fluência/voz, audição/visão, brincar, sociabilidade, autonomia, escolaridade, rotina/telas, antecedentes, histórico familiar,
    medicamentos/acompanhamentos, exames e regressão.
  - 24. Observações da família e encaminhamentos. 25. Síntese clínica (acadêmico).
  - A orientação ao acadêmico do topo do papel aparece como ajuda no primeiro campo.
- `formularios/versoes.json`: publicado `1.0`. **Os 4 formulários de anamnese estão transcritos.**

## Decisões tomadas
- A **seção 26** (registro: data, acadêmico, supervisor/CRFa) não virou campo: vem do sistema (data da avaliação, quem criou e quem aprovou), como nas outras anamneses.
- A coluna `queixa_principal` recebe a queixa da seção 2 ("nas palavras da família"), que é obrigatória ao enviar. A queixa da síntese (seção 25) fica só no formulário.

## Ação necessária do dono
- [ ] Revisar com a Clínica de Linguagem (rótulos e opções). Mudar depois de já usado = versão 1.1.
- [ ] Validar as etapas 7.12 e 7.13.

## Verificação realizada
- `npm run conferir:formularios` OK (4 esquemas). Uma resposta de exemplo foi validada sem erros, e as colunas foram extraídas com o rótulo. `npm run build:front` OK.
