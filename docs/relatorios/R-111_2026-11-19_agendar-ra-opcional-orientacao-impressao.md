# R-111 — Onde agendar, RA opcional e folha em pé ou deitada em todas as impressões

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.9 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.9)` (ver git log) |
| Status | Concluído (as migrações 007 e 008 aguardam o dono) |

## Pedido
1. Agenda e atendimento estão só para visualização: onde se agenda o paciente?
2. O RA do aluno não pode ser obrigatório.
3. Todas as impressões (PTD, evolução etc.) devem deixar escolher papel em pé ou deitado.

## O que foi feito
**1. Agendar**
- O botão **"Novo atendimento"** já existia na Agenda e em Atendimentos. Ele só aparece para quem tem a permissão `ATENDIMENTO_AGENDAR`.
- Hoje só a **secretaria** tem essa permissão. O professor (ex.: Beatriz) não vê o botão, porque a pendência **P1** (professor agenda e registra falta?) ainda espera a clínica.
- **Novo:** botão **"Agendar atendimento"** na ficha do paciente ativo. Abre o formulário com o paciente já escolhido e, depois de agendar, vai para a consulta criada. Aparece para quem tem a permissão.
- **Migração 008 (opcional):** libera agendar, remarcar, cancelar e registrar falta para o perfil Professor (e a coordenação).
  - Executar só se o dono ou a clínica decidir.
  - Alternativa sem SQL: Configurações → Permissões.

**2. RA opcional**
- API: o campo `ra` virou opcional, e vazio grava `NULL`. Formulário: tirado o "obrigatório" e incluída a ajuda "Opcional. Pode ser preenchido depois".
- **Migração 007:** `ALUNOS.ra` passa a aceitar `NULL`. O `UNIQUE` continua: dois alunos não podem ter o mesmo RA preenchido.
- Até o dono executar a 007, cadastrar aluno sem RA mostra "Preencha os campos obrigatórios", que é a tradução do erro 1048.

**3. Orientação em todas as impressões**
- A escolha **"Em pé (retrato)" / "Deitada (paisagem)"** foi para a barra de cima de **toda** página `/imprimir/*`: folha de evolução, PTD, PTG, anamneses e relatórios.
- Começa na orientação do modelo oficial (PTD e PTG deitados; evolução e anamnese em pé). A escolha fica na URL (`?orientacao=`).
- A folha da tela e a janela de impressão seguem a escolha.
- No relatório, a escolha que ficava acima da folha passou para essa barra.
- Conferido que as medidas fixas das folhas (colunas em mm) cabem nas duas orientações.

## Ação necessária do dono
- [ ] **Executar a migração 007** (RA opcional) e me avisar.
- [ ] Decidir sobre a **migração 008**, ou marcar na tela Permissões: professor agenda e registra falta? (P1)
- [ ] Testar: ficha de um paciente ativo → "Agendar atendimento" (com usuário da secretaria, ou do professor depois da 008).
- [ ] Testar: cadastrar aluno sem RA (depois da 007).
- [ ] Testar: imprimir um PTD e uma folha de evolução trocando entre em pé e deitada.

## Verificação realizada
- `node` require da rota de equipe; `npm run conferir -w backend` OK.
- `npm run build -w frontend` sem erros.
