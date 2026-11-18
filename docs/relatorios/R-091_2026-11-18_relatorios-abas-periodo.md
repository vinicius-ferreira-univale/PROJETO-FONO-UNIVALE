# R-091 — Relatórios: abas em destaque, período no cartão de filtros, busca ocupando o espaço

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.14 (nova) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.14)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
1. "Mude a palavra Faltas para Pacientes e mantenha a palavra Extensionistas."
2. "São botões importantes, deixe em destaque para ter boa visualização."
3. "Coloque as datas De e Até dentro do card do input de busca, com os inputs de data do mesmo tamanho e à direita. Aumente o input de busca até encostar no próximo elemento."
4. "Siga este padrão para as outras páginas que tiverem a mesma situação."

## O que foi feito
**Componentes novos** (`frontend/src/components/ui/Abas.jsx`)
- **`Abas`**: botões grandes com ícone; a aba ativa fica em azul cheio, as outras em cartão branco com borda. No celular, as abas ficam lado a lado em duas colunas.
- **`FiltroPeriodo`**: "De" e "Até" compactos, com as duas datas do mesmo tamanho, para usar dentro da `BarraFiltros`.

**Barra de filtros** (`components/ui/Lista.jsx`)
- A busca agora **ocupa todo o espaço livre** até o próximo elemento, em todas as telas que usam a barra.
- Antes, a busca tinha largura fixa.

**Relatórios** (`features/relatorios/`)
- As abas passaram a ser **"Pacientes"** (antes "Faltas") e **"Extensionistas"**, no novo estilo em destaque.
- O **período De/Até** saiu do topo e foi para **dentro do cartão de filtros**, à direita da busca.
- O resumo ("4 pacientes com falta") e o botão **Lista/Cartões** foram para dentro do cartão, como nas outras listas.
- Com o período inválido (data final antes da inicial), aparece o aviso e o relatório não é consultado.

**Mesmo padrão em outras telas**
- **Acadêmico:** as abas Matrículas, Períodos e Grupos ganharam o estilo em destaque.
- **Busca que ocupa o espaço:** vale para todas as barras de filtro (Pacientes, Responsáveis, Equipe, Clínicas, Exames, Modelos de texto, Períodos, Grupos e Relatórios).
- **Período De/Até:** nenhuma outra lista tem filtro de período hoje. As outras datas do sistema são campos de formulário.

**Docs**
- ADR-26: complemento da 12.14.
- `HARNESS.md`: linha do padrão de listas.
- `docs/roadmap.md`: 12.14.

## Ação necessária do dono
- [ ] Abrir **Relatórios** e conferir:
  - as abas "Pacientes" e "Extensionistas" em destaque;
  - as datas dentro do cartão, à direita;
  - a busca ocupando o espaço até as datas.
- [ ] Abrir **Acadêmico** e conferir as abas no mesmo estilo.
- [ ] Validar a etapa 12.14.
- [ ] (Da etapa anterior) Executar a **migração 005** para liberar o CRUD.

## Verificação realizada
- `npm run build -w frontend` OK.
- **Não** visto no navegador.
