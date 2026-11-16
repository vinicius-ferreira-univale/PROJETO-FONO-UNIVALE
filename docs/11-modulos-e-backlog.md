# 11 — Módulos e backlog

Ordem sugerida de implementação, em fases que já entregam valor à clínica. Cada módulo lista os requisitos ([02](02-requisitos.md)), as regras ([03](03-regras-de-negocio.md)) e **critérios de aceite** que podem virar specs e testes.

```
Fase 0  Fundação ............ M00
Fase 1  Operação básica ..... M01 → M02 → M03 → M04 → M05
Fase 2  Documentos .......... M06 → M07 → M09 → M08
Fase 3  Apoio ............... M10 → M11 → M12 → M13 (telas restantes)
```

---

## M00 — Fundação
- Projeto front (React + Vite + PWA) e API; conexão com o banco; migrações a partir de `database/01_schema.sql`; seed de desenvolvimento.
- Camada de auditoria (`logs_auditoria`) e tratamento padronizado de erros de constraint (UNIQUE/CHECK/FK → mensagem em português).

**Aceite**
- [ ] `01_schema.sql` + `02_seed_dev.sql` rodam limpos no MySQL 8 do ambiente.
- [ ] Uma violação de `uk_pacientes_alunos_um_atual` vira a mensagem "Este paciente já tem um aluno responsável atual" (e não um erro 500).
- [ ] O PWA instala no desktop e no celular.

## M01 — Acesso e permissões · RF01–RF05 · RN03–RN07, RN46
**Aceite**
- [ ] Professor, aluno e funcionário entram com e-mail e senha; paciente não tem tela de login.
- [ ] Usuário BLOQUEADO não entra; se já estiver logado, perde o acesso no próximo pedido.
- [ ] A coordenadora (Aline, no seed) tem `PERMISSAO_GERENCIAR`; um professor comum (Marcos) não tem.
- [ ] O aluno Patrick (seed) vê João e Laura (foi responsável), e não vê Rafael.
- [ ] Incluir em `perfis_permissoes` a linha `PROFESSOR/ATENDIMENTO_AGENDAR` libera o agendamento para professores sem mudar código.
- [ ] Toda rota protegida checa a permissão na API (teste sem a tela).

## M02 — Cadastros · RF06–RF09 · RN01, RN02, RN04, RN08
**Aceite**
- [ ] Cadastrar uma paciente com o mesmo CPF de uma aluna funciona (são duas pessoas).
- [ ] Cadastrar dois pacientes com o mesmo CPF é recusado.
- [ ] Paciente adulto pode ficar sem responsável; criança pode ter mãe, pai e avó.
- [ ] Na busca, homônimos aparecem com RA ou prontuário.

## M03 — Acadêmico · RF10–RF11 · RN13, RN14
**Aceite**
- [ ] Matricular um aluno em um segundo grupo ATIVO no mesmo período é recusado.
- [ ] Trocar de grupo encerra a matrícula anterior com data final e cria a nova, na mesma operação.

## M04 — Pacientes e aluno responsável · RF12–RF14 · RN09–RN12
**Aceite**
- [ ] Trocar o responsável grava o motivo, encerra o vínculo anterior e mantém o histórico visível na ficha.
- [ ] O aluno anterior continua vendo o paciente (RN07).
- [ ] Desligar um paciente exige motivo e registra quem fez.

## M05 — Agenda e atendimentos · RF15–RF19 · RN15–RN25
**Aceite**
- [ ] A secretária agenda um atendimento com duas clínicas.
- [ ] Adicionar um segundo professor como SUPERVISIONOU é recusado; um aluno como SUPERVISIONOU também.
- [ ] Marcar REALIZADO sem professor responsável é recusado pela API (RN19).
- [ ] Registrar FALTOU exige informar se é justificada; quem registrou e quando ficam gravados.
- [ ] Ao agendar para a Laura (seed, 1 falta não justificada), a tela mostra a contagem; com 2, mostra destaque.
- [ ] O aluno só vê na agenda os atendimentos dos pacientes vinculados a ele.

## M06 — Evolução · RF20–RF25 · RN26–RN34
**Aceite**
- [ ] Os botões de modelo de texto aparecem na ordem cadastrada e inserem o texto na posição do cursor.
- [ ] O aluno salva e a evolução fica AGUARDANDO_APROVACAO; o professor aprova; o aluno altera e ela volta para AGUARDANDO_APROVACAO.
- [ ] Cada alteração gera uma linha em `evolucoes_historico` com o texto anterior.
- [ ] **Copiar evolução** copia o texto puro.
- [ ] Atendimento FALTOU/CANCELADO sem evolução aparece no painel de pendências.
- [ ] A folha de evolução impressa sai em ordem cronológica com a página de participantes.

## M07 — PTD · RF26–RF30 · RN35–RN37
**Aceite**
- [ ] Rascunho → enviar → professor aprova (APROVADO, sem resultado).
- [ ] O campo RESULTADO só fica editável depois do planejamento aprovado.
- [ ] Preencher o resultado volta para AGUARDANDO_APROVACAO; a aprovação leva a CONCLUIDO.
- [ ] O atendimento é registrado mesmo com o PTD em rascunho, e o PTD aparece como pendente.
- [ ] Criar um PTD gera notificação geral.
- [ ] A impressão segue `modelo_ptd.pdf`.

## M09 — Anamneses · RF34–RF37 · RN39, RN40
**Aceite**
- [ ] Os 4 formulários existem como esquemas versionados (`1.0`) transcritos dos PDFs.
- [ ] Nome, nascimento, idade, prontuário e responsáveis vêm preenchidos do cadastro.
- [ ] Um JSON que não segue o esquema é recusado pela API.
- [ ] Um paciente pode ter duas anamneses do mesmo tipo (reavaliação).
- [ ] Uma anamnese antiga continua sendo exibida com o esquema da sua versão depois de publicada uma versão nova.

## M08 — PTG · RF31–RF33 · RN38
**Aceite**
- [ ] Um segundo PTG para o mesmo paciente é recusado.
- [ ] Aprovação pelo professor, como nos demais documentos.

## M10 — Mídias no Drive · RF38–RF40 · RN41–RN44
**Aceite**
- [ ] O primeiro envio cria a pasta com a próxima sequência do paciente; o segundo envio do mesmo atendimento usa a mesma pasta.
- [ ] Dois envios simultâneos para atendimentos diferentes do mesmo paciente não geram a mesma sequência.
- [ ] Um vídeo grande enviado pelo celular continua depois de uma queda de conexão.
- [ ] O arquivo não fica gravado no servidor do portal.

## M11 — Notificações · RF41–RF43 · RN45
**Aceite**
- [ ] O indicador de "nova" some só para quem leu.
- [ ] Um aviso para o perfil ALUNO não aparece para a secretária.
- [ ] Quem não tem permissão vê o aviso, mas não abre o registro.

## M12 — Relatórios · RF44–RF46
**Aceite**
- [ ] O painel do professor lista evoluções, PTDs, PTGs e anamneses aguardando aprovação (C6).
- [ ] O relatório de extensionistas do período bate com o seed: Miguel 1 executou + 1 acompanhou; Patrick 1 executou; Vinícius 1 + 1.
- [ ] A substituição de 12/11 (Patrick responsável, Vinícius executou) aparece no relatório (C5b).

## M13 — Sistema · RF47–RF49
**Aceite**
- [ ] Alterar a pasta raiz do Drive grava quem alterou e quando.
- [ ] Desativar um modelo de texto tira o botão da tela da evolução.
