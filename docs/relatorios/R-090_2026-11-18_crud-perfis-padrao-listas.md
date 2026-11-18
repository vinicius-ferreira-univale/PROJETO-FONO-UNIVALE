# R-090 — CRUD para professor, secretaria e coordenação; padrão de listas; conteúdo em 80%

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.13 (nova) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.13)` (ver git log) |
| Status | Concluído — aguardando a migração 005 e a validação |

## Pedido
1. "O content precisa ser distribuído em 80%, centralizado, para todas as páginas."
2. "O breadcrumb pode ficar na header, com destaque na cor, pois o título da header está redundante."
3. "Todas as páginas devem oferecer a opção de mostrar em cards ou lista."
4. "Padronizar a parte visual dos filtros e pesquisa para todas as páginas, dentro de uma div, ajustando ao tamanho do content."
5. "Professor, secretaria, coordenador e admin devem poder realizar o CRUD para cadastro no sistema; até agora todos os logins de teste só mostram a lista em formato de leitura."

## Diagnóstico do item 5
Pela matriz de permissões, **nem a coordenação podia cadastrar pacientes ou responsáveis**, e o **professor** (ex.: Beatriz, do print) só consultava a equipe (ADR-22). Os botões estavam escondidos de propósito: a API recusaria. **Não existe perfil "admin":** quem administra é a coordenação.

## O que foi feito
**Banco (proposta; o dono executa)**
- `database/migrations/PENDING/005_crud_cadastros_professor_secretaria.sql`:
  - **PROFESSOR**, e com ele a coordenação, recebe: pacientes, responsáveis, equipe, clínicas e exames, acadêmico;
  - **FUNCIONARIO** (secretaria) recebe o acadêmico (os outros cadastros ela já tinha);
  - usa `NOT EXISTS`, então não dá erro se alguma linha já existir;
  - tem reversão e uma consulta de conferência;
  - **agendar e registrar falta não entram**: não são cadastro e continuam esperando a P1.
- `database/README.md`: linha 005 no índice.

**Frontend**
- `components/ui/Page.jsx`: **conteúdo em 80% da largura, centralizado, em todas as telas** (no celular, largura toda).
- `components/layout/AppLayout.jsx`: **trilha no cabeçalho**, com a tela atual em destaque azul (`⌂ › Gestão clínica › [Pacientes]`). O título repetido saiu do cabeçalho, e a trilha saiu do conteúdo.
- `components/ui/Lista.jsx`:
  - **`BarraFiltros`** é agora um **cartão do tamanho do conteúdo**: busca com lupa, filtros e "Limpar filtros" à esquerda; **"N registros" e Lista/Cartões** à direita;
  - **`VisaoRegistros`** mostra tabela ou cartões conforme a escolha;
  - **`textoResumo`** monta o texto "N registros";
  - o botão Lista/Cartões aparece a partir de tablets, com o ativo em azul.
- `lib/busca.js` (novo): busca na própria lista, sem acento e sem maiúsculas.
- **Telas no padrão:** busca + situação + resumo + Lista/Cartões, guardando a escolha de cada tela no navegador.
  - **Clínicas, Exames, Modelos de texto, Períodos letivos e Grupos:** ganharam busca e filtro de situação. **Grupos** voltou a ter a visão Lista (tabela), além dos cartões com os alunos.
  - **Equipe, Pacientes e Responsáveis:** o resumo e a alternância foram para dentro da barra.

**Docs**
- `docs/decisoes.md`: ADR-25 (CRUD dos cadastros) e ADR-26 (padrão de páginas e listas).
- `HARNESS.md`: padrão de páginas e listas atualizado.
- `docs/pendencias.md`: P1 parcialmente respondida pelo dono.
- `docs/roadmap.md`: 12.13.

## Decisões tomadas
- **ADR-25:** professor, secretaria e coordenação fazem o CRUD dos cadastros. A lixeira continua inativando (ADR-19). Paciente e documento clínico nunca são apagados.
- **ADR-26:** conteúdo em 80%, trilha no cabeçalho e barra de filtros única com Lista/Cartões.
- **Ficam sem Lista/Cartões, porque não são listas de cadastro:** Agenda (tem Dia/Semana/Mês/Lista), Documentos pendentes (grupos por tipo), Avisos, Relatórios, Matrículas (lista por período, com ações próprias), Permissões e Configurações.

## Ação necessária do dono
- [ ] **Executar a migração 005.**
- [ ] **Sair e entrar de novo** (as permissões vão no login).
- [ ] Testar como **Beatriz** (professora): em Pacientes, Responsáveis, Alunos, Clínicas, Exames, Grupos e Períodos aparecem "+ Novo", o lápis e a lixeira.
- [ ] Testar como **Joana** (secretaria): Grupos, Matrículas e Períodos também com CRUD.
- [ ] Conferir em qualquer lista: o cartão de filtros, o resumo, Lista/Cartões e o conteúdo em 80% centralizado.
- [ ] Conferir a trilha no cabeçalho.
- [ ] Validar a etapa 12.13.

## Verificação realizada
- `npm run build -w frontend` OK.
- Conferência de componentes, hooks e funções importados OK.
- **Não** executado no banco nem visto no navegador.
