# R-057 — Revisão das telas para celular (360 px)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 10.1 — revisão mobile (RNF01) |
| Branch / commit | desenvolvimento / commit `feat(etapa-10.1)` (ver git log) |
| Status | Concluído — aguardando validação (conferência visual no aparelho) |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). A revisão foi uma **auditoria do código** de todas as telas. A conferência no aparelho fica com o dono.

## O que foi conferido
| Item | Resultado |
|---|---|
| Campos numéricos com teclado numérico (`inputMode`) | OK (CPF, telefone, CNS e números da anamnese) |
| Toda tabela tem versão em cartões no celular | OK (pacientes, relatórios de faltas e extensionistas) |
| Altura de tela com `100dvh` (sem `100vh`) | OK |
| Texto nunca abaixo de 12 px | OK (só as folhas de impressão usam 11 px, que é tamanho de papel) |
| Grades de duas colunas no celular | OK: só pares de data/hora e "nome + ordem", que cabem em 360 px |
| Barra inferior com área segura (`safe-area`) e o número de avisos no "Mais" | OK |

## O que foi corrigido
- **Zoom ao tocar em campo no iPhone:** os campos tinham fonte de 15 px, e o iPhone dá zoom sozinho ao focar um campo com menos de 16 px, o que deixava a tela "torta" depois. Agora a fonte dos campos é **16 px no celular** e 15 px a partir de telas médias (`components/ui/Field.jsx`).
- **Botões de opção das anamneses** (as "pílulas" de marcar): a altura subiu de 40 px para **44 px**, o mínimo recomendado para toque. Faz diferença nas anamneses com muitas opções.

## Observação
- As folhas de impressão (`/imprimir/*`) têm a largura do A4. No celular, a prévia rola para o lado, mas a impressão e o "Salvar como PDF" saem certos.

## Ação necessária do dono
- [ ] Abrir no celular (ou no modo dispositivo do navegador, 360 px): Início, Agenda, Pacientes, ficha, atendimento (evolução/PTD), anamnese, Relatórios e Avisos.
- [ ] Validar a etapa 10.1.

## Verificação realizada
- `npm run build` do front OK.
