# R-079 — Listas com Ver / Editar / Inativar e janelas modais

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 12.2 |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.2)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
Parte final do pedido de design:
- ao entrar, mostrar a lista já cadastrada, com a opção de adicionar novo;
- adicionar e editar em janela modal no centro, com efeito lightbox (feito na 12.1);
- ícones para visualizar, editar e excluir.

Decisão do dono sobre "excluir": **inativar** (ADR-19).

## O que foi feito
**Frontend: peças reutilizáveis** (`frontend/src/components/ui/`)
- `AcoesRegistro.jsx` (novo):
  - **`AcoesLinha`**: ícones Ver (olho), Editar (lápis), Inativar (lixeira, vermelha ao passar o mouse) e Reativar (seta circular). Cada ícone tem dica e nome para leitor de tela, e o clique no ícone não abre a linha;
  - **`Confirmar`**: janela de confirmação;
  - **`Detalhes`**: dados só para leitura, usados na janela "Ver".
- `Lista.jsx`: `Cartoes` aceita `acoes`. Com ações, o cartão ganha um rodapé com os ícones, sem botão dentro de botão.
- `Icone.jsx`: ícone `reativar`.

**Frontend: telas no novo padrão.** Em todas: lista ao entrar, botão **+ Novo**, coluna **Ações**, tabela no computador e cartões no celular. Clicar na linha abre o "Ver"; o "Ver" tem botão para editar.

| Tela | Ver | Editar | Lixeira |
|---|---|---|---|
| Clínicas | dados e nº de atendimentos | janela | inativa / reativa |
| Modelos de texto | botão, ordem e texto completo | janela | inativa / reativa |
| Equipe | ficha (acesso, senha…) | janela, aberta direto pelo lápis | inativa / reativa o acesso (não aparece para o próprio usuário) |
| Pacientes | ficha do paciente | janela; carrega a ficha completa antes | — (paciente sai pela situação, na ficha) |
| Períodos letivos | dados | janela | — (encerrar ou cancelar pela situação, na edição) |
| Grupos | dados | janela | inativa / reativa |

**Backend / banco:** nada. As rotas já aceitavam mudar só a situação.

**Docs**
- `docs/decisoes.md`: ADR-19.
- `HARNESS.md`: padrão de cadastros.
- `docs/roadmap.md`: 12.2 ☑️.

## Decisões tomadas
- **ADR-19:** lixeira = inativar, com confirmação. Paciente, período e documento clínico não têm lixeira.
- **O lápis de pacientes carrega a ficha completa antes de abrir o formulário.** A lista não traz todos os campos, e salvar com campos vazios apagaria e-mail, telefone etc.
- **Ficaram como estão:**
  - **Matrículas:** já têm ações próprias (trocar grupo, encerrar, trancar);
  - **Agenda:** é calendário;
  - **Documentos/pendências:** documento clínico não se edita pela lista;
  - **Relatórios, Permissões e Configurações:** não são listas de cadastro.

## Ação necessária do dono
- [ ] Em Clínicas, Modelos de texto, Equipe, Pacientes e Períodos e grupos, conferir:
  - a lista aparece ao entrar, com **+ Novo**;
  - o olho mostra os dados;
  - o lápis abre a edição em janela;
  - a lixeira pede confirmação e inativa;
  - a seta circular reativa.
- [ ] Na Equipe, a lixeira **não** deve aparecer na sua própria linha.
- [ ] No celular, os ícones aparecem no rodapé de cada cartão.
- [ ] Validar a etapa 12.2.

## Verificação realizada
- `npm run build -w frontend` OK.
- Conferência própria (script local): todo componente e hook usado nos arquivos alterados está importado ou declarado, já que o projeto não tem lint e o build não acusa nome indefinido.
- **Não** visto no navegador por mim.
