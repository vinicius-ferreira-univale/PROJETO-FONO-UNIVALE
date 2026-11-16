# R-026 — Aluno responsável na ficha do paciente

| Campo | Valor |
|---|---|
| Data | 2026-11-16 |
| Fase / etapa | 5.5a — ficha: aluno responsável (troca + histórico) |
| Branch / commit | desenvolvimento / commit `feat(etapa-5.5a)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Execução contínua do roadmap (autorizada pelo dono). A 5.5 foi dividida:
- **5.5a** (feita): ficha com dados, responsáveis e aluno responsável;
- **5.5b** (🔒 1.3): situação do paciente, que depende da 5.4b.

## O que foi feito
- `frontend/src/features/pacientes/AlunoResponsavel.jsx`:
  - mostra o aluno atual (RA e "desde");
  - botão **Definir/Trocar** só com `ALUNO_RESPONSAVEL_TROCAR`;
  - janela com busca de alunos ativos (nome ou RA), escolha e **motivo obrigatório na troca**;
  - **histórico** recolhível com período e motivo de cada aluno anterior.
- `features/pacientes/api.js` — `useAlunosOpcoes`, `useTrocarAlunoResponsavel` (ficha e lista recarregam).
- `FichaPacientePage.jsx` — usa a seção nova no lugar do aviso "etapa 5.5".

## Ação necessária do dono
- [ ] Logar como `marcos@exemplo.edu` (professor), abrir a Laura e trocar o aluno responsável (sem motivo deve recusar), e ver o histórico.
- [ ] Logar como aluno e confirmar que o botão "Trocar" não aparece.
- [ ] Validar a etapa 5.5a.

## Verificação realizada
- `npm run build:front` ok. Regra da troca testada na 5.4a. Tela não vista no navegador.
