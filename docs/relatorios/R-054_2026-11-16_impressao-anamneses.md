# R-054 — Impressão das anamneses (as 4, a partir do esquema)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 9.5 — impressão das anamneses (RF37) |
| Branch / commit | desenvolvimento / commit `feat(etapa-9.5)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- Botão **Imprimir** na página da anamnese, que abre `/imprimir/anamneses/:id`.
- Uma única tela imprime **qualquer** anamnese: ela lê o esquema da **versão em que a anamnese foi preenchida** (regra 4 do M09). Uma anamnese da versão 1.0 continua saindo igual, mesmo depois que existir a 1.1.
- Como sai no papel:
  - cabeçalho da clínica, título do formulário (ex.: "Anamnese Fonoaudiológica Infantil (Clínica de Linguagem)"), data da avaliação e versão;
  - cada seção com o título sublinhado e os campos na ordem do formulário;
  - seleções como no papel: **( X )** no que foi marcado e **( )** no resto; "Outro: ___" com o texto escrito;
  - Sim/Não com a marca; datas em dd/mm/aaaa;
  - listas por item (as 29 figuras da triagem infantil) numa tabela item × acerto/troca/omissão;
  - campo **sem resposta** sai com a linha em branco, para completar à mão se precisar;
  - assinaturas: acadêmico (quem criou) e supervisor (quem aprovou).
- Anamnese não aprovada: aviso na tela, que não sai no papel.
- Sem mudança no backend: abrir a anamnese já grava `VIEW`.

## Decisões tomadas
- A impressão **mostra todas as opções** de cada pergunta, não só as marcadas, porque é como o formulário em papel é lido. A anamnese de linguagem infantil fica longa (cerca de 400 opções), mas igual ao modelo da clínica.

## Ação necessária do dono
- [ ] Imprimir uma anamnese de cada tipo do seed (ou criar uma em rascunho) e comparar com os PDFs da clínica.
- [ ] Validar a etapa 9.5.

## Verificação realizada
- `npm run build` do front OK.
