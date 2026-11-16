# R-050 — Base de impressão (A4, cabeçalho da clínica, Imprimir)

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 9.1 — base das impressões oficiais (RNF09) |
| Branch / commit | desenvolvimento / commit `feat(etapa-9.1)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- `frontend/src/components/impressao/Impressao.jsx`:
  - **`LayoutImpressao`:** rotas `/imprimir/*`, com login e sem o menu do sistema. Na tela há uma barra "Voltar / Imprimir"; no papel, só a folha;
  - **`Folha`:** página A4 em retrato (folha de evolução, anamneses) ou paisagem (PTD, PTG). Várias folhas seguidas quebram página;
  - **`CabecalhoClinica`:** logo da Fono, "CLÍNICA DE FONOAUDIOLOGIA" nas três cores do modelo (FONO/AUDIO/LOGIA), subtítulo ("PLANEJAMENTO TERAPÊUTICO - DIÁRIO") e logo da UNIVALE;
  - **`CampoLinha`:** "Paciente: ____" com o valor sublinhado, como no papel;
  - **`Assinaturas`:** aluno à esquerda e "Fga. … Professor/Supervisor" à direita, como no rodapé do PTD/PTG;
  - **`BotaoImprimir`**.
- `tailwind.config.js`: cores fixas de papel (`papel`, `tinta`, `marca-*`), porque o papel é branco também no tema escuro, e tamanhos A4.
- `index.css`: bloco `@media print` (A4 retrato, página nomeada "paisagem", fundo branco). É a exceção que o HARNESS permite.
- `/vitrine/impressao` (só em desenvolvimento): uma folha retrato e uma paisagem com dados fictícios.

## Decisões tomadas
- **ADR-12:** impressão pelo navegador ("Imprimir" ou "Salvar como PDF"), sem PDF gerado no servidor, para que nenhum dado clínico saia do sistema.
- **Logos:** o sistema não inventa as imagens. O dono coloca `logo-fono.png` e `logo-univale.png` em `frontend/public/impressao/`; sem elas, o cabeçalho sai só com o nome.

## Ação necessária do dono
- [ ] Pedir à clínica os arquivos dos logos (Fono UNIVALE e UNIVALE) e colocá-los em `frontend/public/impressao/`.
- [ ] Abrir `/vitrine/impressao` em desenvolvimento, clicar em Imprimir e conferir a prévia (retrato e paisagem).
- [ ] Validar a etapa 9.1.

## Verificação realizada
- `npm run build` do front OK, com as classes de impressão geradas (`break-after-page`, `[page:paisagem]`, A4).
