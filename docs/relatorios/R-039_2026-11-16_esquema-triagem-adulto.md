# R-039 — Esquema "Anamnese Adulto + Triagem" (v1.0)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.9 — transcrição do formulário `TRIAGEM_ADULTO` |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.9)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Primeiro formulário real, transcrito de `docs/legado/formularios/anamnese_triagem_adulto.pdf` (3 páginas).

## O que foi feito
- `formularios/esquemas/TRIAGEM_ADULTO/1.0.json` — **9 seções, 45 campos**, na ordem e com as perguntas do papel:
  1. Identificação: nome, nascimento e idade vêm do cadastro; contato, escolaridade, profissão, local de trabalho; encaminhado por → coluna `encaminhado_por`; **queixa** obrigatória → coluna `queixa_principal`;
  2. História de vida;
  3. Deglutição e OFAs: hábitos — sucção digital, sugar a língua, morder objetos, roer unhas;
  4. Fala e linguagem;
  5. **Voz**;
  6. Audição;
  7. Outras informações: relato adicional e observações;
  8. Triagem — Motricidade orofacial: tônus e mobilidade de lábios, língua, bochechas e palato mole; estruturas;
  9. Triagem — Fala e linguagem: taxa de elocução e observações da fala espontânea e da leitura, **com as instruções do papel como ajuda**; articulação, ritmo, fluência (opções do papel).
- `formularios/versoes.json` — `TRIAGEM_ADULTO` publicado na versão `1.0`.
- Motor: opções com rótulo próprio (`rotulos`), para aparecer "sucção digital" enquanto o valor guardado é `succao_digital`. README e conferidor atualizados.
- `docs/modulos/m09-anamneses.md` — lista de seções corrigida.

## Decisões tomadas
- **Divergência corrigida:** a documentação listava 7 seções sem "Voz"; o PDF tem a seção Voz e o bloco final de relato/observações. Vale o PDF.
- Campos de linha livre no papel (tônus, mobilidade, escolaridade) ficaram como texto: o formulário não define opções fixas.
- Data da avaliação fica no topo da tela (coluna própria); assinaturas "Aluno / Professor responsável" vêm de quem criou/aprovou na impressão (9.5).

## Ação necessária do dono
- [ ] Revisar com a clínica se a transcrição está fiel (rótulos, ordem, o que deveria ter opções fixas). Correção depois de usado = **versão 1.1** (não se altera a 1.0).
- [ ] Na ficha do João → "Nova anamnese…" → Anamnese Adulto + Triagem: preencher, salvar rascunho, enviar.
- [ ] Validar a etapa 7.9.

## Verificação realizada
- `npm run conferir:formularios` OK; validação de exemplo no backend (queixa, hábitos, articulação) sem erros; colunas `queixa_principal`/`encaminhado_por` extraídas.
- `npm run build:front` ok, com o esquema no bundle. Tela não vista no navegador.
