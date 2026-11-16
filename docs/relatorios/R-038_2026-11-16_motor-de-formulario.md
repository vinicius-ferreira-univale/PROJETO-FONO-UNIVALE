# R-038 — Motor de formulário e telas de anamnese

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 7.8 — motor de formulário no front |
| Branch / commit | desenvolvimento / commit `feat(etapa-7.8)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). Etapa 7.8.

## O que foi feito
Em `frontend/src/features/anamneses/`:
- `esquemas.js` — lê os **mesmos JSON** de `formularios/` que o backend usa (o Vite foi liberado para ler a pasta da raiz).
- `CampoFormulario.jsx` — os 10 tipos de campo:
  - texto, texto longo, data, número, sim/não, escala (botões numerados);
  - escolha única e múltipla (botões, com "Outro: qual?"), lista de itens (tabela item × resposta, ex.: figuras acerto/troca/omissão), assinatura.
  - O valor fica no formato que a API valida.
- `FormularioAnamnese.jsx`:
  - seções recolhíveis com "preenchidos/total" e "confira" quando há erro;
  - erros da API em cada campo; modo somente leitura;
  - `preencherDoCadastro` (RF36: nome, nascimento, idade, prontuário, responsáveis);
  - `limparResposta`, que não manda campos vazios.
- `AnamnesesDoPaciente.jsx` — seção na ficha: lista (tipo, data, versão, quem, queixa, situação) e "Nova anamnese…" (só os formulários publicados).
- `AnamnesePage.jsx`:
  - `/pacientes/:id/anamneses/nova?tipo=…` e `/anamneses/:id`;
  - data da avaliação; barra de ações fixa embaixo (rascunho / enviar / aprovar);
  - anamnese antiga abre **com a versão em que foi preenchida**.
- `features/dev/VitrineFormularioPage.jsx` — **`/vitrine/formulario`, só em desenvolvimento**: formulário de demonstração com todos os tipos de campo e o JSON resultante. Não é um formulário da clínica e não entra no build de produção.

## Ação necessária do dono
- [ ] `npm run dev:front` → <http://localhost:5173/vitrine/formulario>: preencher, alternar "somente leitura", ver o JSON; testar no celular.
- [ ] Validar a etapa 7.8. As anamneses reais aparecem na ficha a partir da 7.9 (transcrição dos PDFs).

## Verificação realizada
- `npm run build:front` ok; demonstração ausente do bundle de produção. Tela não vista no navegador.
