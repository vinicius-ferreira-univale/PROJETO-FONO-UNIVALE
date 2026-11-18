# R-087 — Menu escuro de altura inteira; migrações 002–004 executadas

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.10 (nova) · 1.3, 12.8 e 12.9 (migrações) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.10)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
- "Ficou ruim; seria interessante ter o menu escuro definindo visualmente seu espaço, conforme print": o print do protótipo mostra o menu escuro de altura inteira.
- "Já rodei as migrações pendentes 002, 003 e 004, verifique."

## O que foi feito
**Banco (registro; nada foi executado pelo agente)**
- `git mv` das migrações 002, 003 e 004 de `PENDING/` para `APPROVED/`, com o cabeçalho `Status: Executada` e `local: 2026-11-18 (dono)`.
- `database/README.md`: índice atualizado.
- `docs/roadmap.md`: a 1.3 passa a "migrações 001 e 002 executadas"; a 12.8 e a 12.9 passam a "migração executada".

**Frontend**
- `frontend/src/components/layout/AppLayout.jsx`:
  - **menu lateral escuro de altura inteira**: marca no topo (com linha divisória), navegação e **"Recolher menu" no rodapé**. Recolhido, ficam só o logotipo e os ícones;
  - **cabeçalho só sobre o conteúdo**: trilha "⌂ › Grupo › Tela"; sino, tema e usuário à direita;
  - **celular:** nada muda.

**Docs**
- `docs/decisoes.md`: ADR-23.
- `HARNESS.md`: regra do layout.
- `docs/roadmap.md`: 12.10.

## Decisões tomadas
- **ADR-23:** substitui o cabeçalho de fora a fora (ADR-18 e ADR-21), a pedido do dono.

## Como conferir as migrações (o agente não consulta o banco — regra 1)
Rode no MySQL Workbench. O resultado esperado está em cada linha:

```sql
-- 002 e 004: permissões por perfil (espera FUNCIONARIO com USUARIO_GERENCIAR, CLINICA_GERENCIAR e EQUIPE_VER; ALUNO com AVISO_PUBLICAR; PROFESSOR com EQUIPE_VER)
SELECT pf.codigo AS perfil, pm.codigo AS permissao
  FROM PERFIS_PERMISSOES pp JOIN PERFIS pf ON pf.id_perfil = pp.id_perfil JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
 WHERE pm.codigo IN ('USUARIO_GERENCIAR', 'CLINICA_GERENCIAR', 'AVISO_PUBLICAR', 'EQUIPE_VER')
 ORDER BY pf.codigo, pm.codigo;
-- 003: tabelas novas (espera 2 linhas: CLINICAS_EXAMES e EXAMES)
SELECT table_name FROM information_schema.tables
 WHERE table_schema = 'clinica_fonoaudiologia' AND table_name IN ('EXAMES', 'CLINICAS_EXAMES');
-- 004: código novo no catálogo (espera 1)
SELECT COUNT(*) FROM PERMISSOES WHERE codigo = 'EQUIPE_VER';
```

**Atenção:** as permissões novas só passam a valer para cada pessoa **no próximo login** (saia e entre de novo).

## Ação necessária do dono
- [ ] Rodar as consultas acima e confirmar os resultados. Se algo não bater, me mande o que apareceu.
- [ ] **Atualizar o `database/01_schema.sql`** com as tabelas `EXAMES` e `CLINICAS_EXAMES` e os códigos `USUARIO_GERENCIAR`… `EQUIPE_VER` (o schema é do dono). Depois, me peça para gerar de novo o dicionário e o DER.
- [ ] Conferir o novo layout no computador: menu escuro de cima a baixo, marca no topo, "Recolher menu" no rodapé, cabeçalho só sobre o conteúdo.
- [ ] Validar a etapa 12.10.

## Verificação realizada
- `npm run build -w frontend` OK.
- Conferência de componentes e hooks importados OK.
- **Migrações:** não verificadas no banco pelo agente (regra 1). A conferência fica com o dono, pelas consultas acima.
