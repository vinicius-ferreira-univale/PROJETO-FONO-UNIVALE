# R-110 — Relatórios: escolher as colunas e dados completos (responsáveis, contatos, equipe)

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.8 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.8)` (ver git log) |
| Status | Concluído |

## Pedido
Os relatórios precisam de todas as opções. Exemplo: o de pacientes não mostra o responsável legal, só o aluno responsável.
O dono pediu caixinhas para ir escolhendo os dados, e a tabela do relatório se montar com o que for marcado.

## O que foi feito
**Escolher colunas** (todos os relatórios, na visão "Tabela"):
- Nova seção **"Colunas do relatório"**, que abre e fecha, com uma caixinha por coluna. Quando o relatório tem mais de uma tabela, as caixinhas vêm separadas por tabela.
- Marcar ou desmarcar remonta a tabela na hora. A **impressão/PDF sai com as mesmas colunas**, porque a escolha vai na URL.
- Botões "Marcar todas" e "Voltar ao padrão".
- A escolha fica guardada no navegador, por relatório: ao voltar, as colunas são as mesmas.
- As colunas seguem a ordem do catálogo. Uma tabela sem nenhuma coluna marcada mostra a primeira.
- Arquivo `features/relatorios/colunas.js`. No catálogo, uma coluna com `extra: true` começa desmarcada.

**Dados novos** (backend, `relatorios.repository.js`):

| Relatório | Colunas novas | Começam marcadas |
|---|---|---|
| Pacientes (situação, novos, sem atendimento) | local do prontuário, nascimento, CPF, CNS, **responsáveis com parentesco**, contato dos responsáveis (WhatsApp ou telefone), telefone, WhatsApp, e-mail, Instagram, RA do aluno, cadastrado em, faltas no período, realizados desde o início | **Responsáveis** |
| Atendimentos (lista) | dia da semana, realizado em, idade, telefone do paciente, responsáveis, contato dos responsáveis, aluno responsável, alunos que executaram, alunos que acompanharam, falta justificada (sim/não), situação da evolução, quem registrou a situação e quando | nenhuma |
| Alunos (carga e sem paciente) | e-mail, telefone, WhatsApp, nomes dos pacientes atuais | nenhuma |
| Cancelamentos | registrado em | nenhuma |

Outros pontos:
- Os responsáveis listados são só os ativos.
- `GET /relatorios/atendimentos` passou a ter consulta própria no módulo de relatórios, em vez de reutilizar a da agenda. Continua **sem o motivo** de falta e cancelamento (LGPD), que só aparece em "Cancelamentos", com registro de acesso.

## Decisão para o dono (LGPD)
CPF, CNS e contatos dos pacientes e responsáveis agora podem sair numa lista. Por isso:
- essas colunas **começam desmarcadas**;
- abrir a lista **não grava registro de acesso por paciente**. Hoje o registro só acontece ao abrir a ficha.

Se a clínica quiser, gravamos um acesso por paciente quando essas colunas forem marcadas, ou deixamos CPF e CNS só para a coordenação.

## Ação necessária do dono
- [ ] Relatórios → Pacientes → "Por situação": abrir "Colunas do relatório", marcar e desmarcar, e conferir a tabela e a impressão.
- [ ] Relatórios → Atendimentos → "Lista do período": marcar alunos, responsáveis e contatos.
- [ ] Dizer que outras informações faltam em algum relatório.
- [ ] Decidir a questão LGPD acima (CPF, CNS e contatos em lista).

## Verificação realizada
- `node` require do service e `npm run conferir -w backend`: 165 trechos SQL conferidos contra o schema.
- `npm run build -w frontend` sem erros.
- Conferido que as telas de "Gráficos e detalhes" continuam recebendo os campos que usam.
