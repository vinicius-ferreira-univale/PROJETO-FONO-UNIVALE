# R-055 — PWA: aviso de nova versão e "sem internet"

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 10.2 — PWA (RNF01) |
| Branch / commit | desenvolvimento / commit `feat(etapa-10.2)` (ver git log) |
| Status | Concluído — aguardando validação (ícones finais dependem do logo) |

## Pedido
Execução contínua do roadmap (autorizada pelo dono).

## O que foi feito
- **Nova versão sem susto:** o PWA passou de `autoUpdate` para `prompt`.
  - Antes, uma versão nova podia recarregar a tela no meio de uma evolução sendo digitada.
  - Agora aparece a faixa "Há uma nova versão do APP FONO. Salve o que estiver escrevendo e atualize." com os botões **Depois** e **Atualizar**.
  - Quem deixa o app aberto o dia todo também recebe o aviso: o app confere a cada hora.
- **Sem internet:** faixa amarela "Sem internet. Você pode continuar escrevendo, mas só dá para salvar quando a conexão voltar. Não feche a tela."
  - A casca do app abre sem internet, mas nenhum dado de paciente fica guardado no aparelho. Isso continua igual (LGPD).
- As faixas ficam no topo de todas as telas e não saem na impressão (`components/layout/AvisosApp.jsx`).

## O que ficou de fora
- **Ícones finais:** dependem do logo oficial da clínica, o mesmo pedido da 9.1. Com o arquivo em mãos, basta rodar `python frontend/scripts/gerar_icones.py` adaptado ao logo.

## Ação necessária do dono
- [ ] Testar no build (`npm run build:front` + `npx vite preview` dentro de `frontend/`). Gerar um segundo build com alguma mudança e recarregar: deve aparecer "Há uma nova versão".
- [ ] Desligar o Wi-Fi com o app aberto: deve aparecer "Sem internet".
- [ ] Validar a etapa 10.2.

## Verificação realizada
- `npm run build` do front OK (PWA com 15 arquivos no precache).
