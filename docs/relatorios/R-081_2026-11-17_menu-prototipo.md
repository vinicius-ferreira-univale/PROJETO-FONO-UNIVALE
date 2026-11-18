# R-081 — Menu no estilo do protótipo e cor da marca

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 12.3 |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.3)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
"Pode prosseguir": seguir a análise do protótipo, com as etapas 12.3 a 12.7 na ordem proposta. Esta é a 12.3, o menu.

## O que foi feito
**Frontend**
- `frontend/src/components/layout/menu.js`: **menu reorganizado em grupos**, com ícones próprios.

| Grupo | Itens |
|---|---|
| Principal | Início, Agenda, Documentos, Avisos, Relatórios |
| Gestão clínica | Pacientes, Clínicas, Exames |
| Gestão acadêmica | Alunos, Professores, Grupos, Matrículas, Períodos letivos |
| Administração | Secretaria, Toda a equipe, Modelos de texto, Permissões, Configurações |

- `frontend/src/components/layout/AppLayout.jsx`:
  - **menu lateral escuro**: o item ativo fica em destaque claro, como no protótipo;
  - **recolhível**: a setinha deixa só os ícones (com dica ao passar o mouse), e a escolha fica guardada no navegador;
  - **a marca** fica sobre o fundo escuro, alinhada ao menu;
  - **trilha** "⌂ › Gestão acadêmica › Alunos" no cabeçalho;
  - **item ativo com filtro**: "Alunos" e "Toda a equipe" abrem a mesma tela e não acendem juntos.
- `frontend/src/components/ui/Icone.jsx`: 14 ícones novos (aluno, professor, secretaria, grupos, matrículas, períodos, paciente, clínica, exame, escudo, texto, recolher, expandir).
- `frontend/src/index.css` e `tailwind.config.js`: **cor principal = azul da marca** (`#2f4f9a`), nos dois temas, e tokens `menu`, `menu-texto`, `menu-suave` e `menu-hover`.
- **Equipe** (`EquipePage.jsx` e `MembroForm.jsx`): o título e o botão seguem o atalho ("Alunos" / "Novo aluno"…), e o cadastro novo já vem com o tipo certo.
- **Acadêmico** (`AcademicoPage.jsx`): o título segue a aba (Matrículas, Períodos letivos, Grupos).

**Backend / banco:** nada.

**Docs**
- `docs/decisoes.md`: ADR-21.
- `docs/roadmap.md`: etapas 12.3 a 12.7.

## Decisões tomadas
- **ADR-21:** os atalhos são filtros de uma única tela de pessoas, não cadastros duplicados. O cabeçalho continua de fora a fora, e a cor principal é a da marca.

## Ação necessária do dono
- [ ] Entrar como Aline e conferir:
  - os grupos do menu;
  - o item ativo;
  - a setinha que recolhe e expande o menu;
  - a trilha no cabeçalho.
- [ ] Em **Alunos**: "+ Novo aluno" já vem como aluno, e o mesmo vale para Professores e Secretaria.
- [ ] Conferir a nova cor azul nos dois temas.
- [ ] Validar a etapa 12.3.

## Verificação realizada
- `npm run build -w frontend` OK.
- Conferência de componentes e hooks importados OK.
- **Não** visto no navegador.
