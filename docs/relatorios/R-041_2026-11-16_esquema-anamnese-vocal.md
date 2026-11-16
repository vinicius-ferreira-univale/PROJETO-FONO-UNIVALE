# R-041 — Esquema "Anamnese Vocal" (v1.0)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.11 — transcrição do formulário `ANAMNESE_VOCAL` |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.11)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Transcrição de `docs/legado/formularios/anamnese_vocal.pdf` (2 páginas).

## O que foi feito
- `formularios/esquemas/ANAMNESE_VOCAL/1.0.json` — **9 seções, 87 campos**. Cada "( ) opção" do papel virou seleção; cada linha livre, texto:
  1. Identificação: dados do cadastro, gênero, estado civil (com "outro"), filhos, responsável (crianças) e parentesco; **queixa principal** (obrigatória); início súbito/gradativo; ligação com fato/medicação/doença; influência emocional;
  2. Escolaridade (11 níveis) e profissão; **ambiente de trabalho** (18 itens do papel); outras ocupações;
  3. Entrada no serviço: encaminhado por (8 opções + outros → coluna `encaminhado_por`); como soube da clínica;
  4. Saúde vocal: 12 hábitos vocais; tipo de tosse; cigarros/dia; álcool/semana; histórico vocal (doenças, cirurgias, uso profissional, medicamentos);
  5. Rotina: sono, insônia, refeições, alimentação balanceada, atividade física, lazer, hidratação;
  6. Saúde em geral: 10 grupos de distúrbios, cada um com sim/não + quais; medicamentos atuais; antecedentes pessoais e familiares (CCP);
  7. Tratamentos vocais pregressos;
  8. Exames complementares (exames externos ficam aqui, ADR-05);
  9. Expectativa do paciente.
- `formularios/versoes.json` — publicado `1.0`.
- Backend: a coluna `encaminhado_por` recebe o **rótulo legível** ("cirurgião-dentista", ou o texto do "outros"), não o código.

## Decisões tomadas
- O papel numera "5) Exames" e "6) Expectativa" depois da seção 7 (erro de numeração): no sistema são 8 e 9.
- "( )OuyoTravesti" no papel foi lido como "travesti".
- Local e data ("Governador Valadares, __ de __") e as três assinaturas vêm da impressão (9.5).

## Ação necessária do dono
- [ ] Revisar com a Clínica de Voz (rótulos e opções). Mudança depois de usado = versão 1.1.
- [ ] Validar a etapa 7.11.

## Verificação realizada
- `npm run conferir:formularios` OK (3 esquemas); validação de exemplo sem erros; colunas extraídas com rótulo; `npm run build:front` ok.
