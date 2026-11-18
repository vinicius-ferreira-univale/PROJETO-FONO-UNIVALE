# Roteiro de validação

> Passo a passo para validar as etapas ☑️ do [roadmap](roadmap.md) **usando o sistema**, sem ler código.
> Feito para o dono (e para quem ajudar nos testes). Leva cerca de **1h30**, dividido em 5 rodadas que podem ser feitas em dias diferentes.
> Cada item diz a etapa que valida. Funcionou? Marque `[x]`. Deu problema? Anote ao lado e me mande: `Corrija na etapa X.Y: <o que aconteceu>`.

## Antes de começar
- Banco local com `01_schema.sql`, `02_seed_dev.sql`, `03_consultas_apoio.sql`, `04_senhas_dev.sql` e as migrações de `database/migrations/APPROVED/`.
  **Execute também a 002** (em `PENDING/`), para a rodada da secretária.
- Opcional, para ter agenda e documentos com cara de dia a dia: `database/05_seed_demo.sql` (datas relativas ao dia em que for executado).
- `npm run dev:back` e `npm run dev:front`; abrir o endereço que o Vite mostrar.
- **Dados fictícios** (nunca usar paciente real — LGPD). Senha de todos: `123456`.

| Quem | Login | Perfil |
|---|---|---|
| Aline | `aline@exemplo.edu` | Professora **coordenadora** |
| Marcos | `marcos@exemplo.edu` | Professor |
| Joana | `joana@exemplo.edu` | Secretária |
| Patrick | `patrick@aluno.exemplo.edu` | Aluno: responsável pelo **João**; já foi pela Laura |
| Vinícius | `vinicius@aluno.exemplo.edu` | Aluno: responsável pela **Laura** |
| Miguel | `miguel@aluno.exemplo.edu` | Aluno: responsável pelo **Rafael** |

Para testar no celular: abrir o mesmo endereço pelo IP do computador na rede Wi-Fi (o Vite mostra como "Network").

---

## Rodada 1 — Entrada, menu e tema (10 min)
- [ ] Entrar como **Aline** com senha errada: aparece mensagem clara, sem travar. **(4.1, 4.3)**
- [ ] Entrar com a senha certa: aparece o painel inicial da professora. **(4.3, 8.9)**
- [ ] Menu lateral no computador; no celular, barra inferior com 4 itens + "Mais". **(3.5)**
- [ ] Trocar tema claro/escuro: todas as telas continuam legíveis. **(3.1)**
- [ ] **Minha conta → trocar senha** e entrar de novo com a nova (depois voltar para `123456`). **(4.8a)**
- [ ] Sair. Tentar abrir `/pacientes` direto pela barra de endereço: volta para o login. **(4.3)**
- [ ] No celular: "Instalar app" / "Adicionar à tela inicial" funciona e abre sem a barra do navegador. **(3.6, 10.2)**

## Rodada 2 — Secretária: cadastros e agenda (20 min) · entre como **Joana**
- [ ] **Pacientes:** buscar "Laura" por nome; buscar pelo prontuário. Lista no computador, cartões no celular. **(4.6, 4.7)**
- [ ] Cadastrar um paciente fictício ("Teste da Silva") com um responsável; vincular o responsável. **(4.6, 4.7)**
- [ ] Tentar cadastrar outro com o **mesmo prontuário**: mensagem em português, sem erro técnico. **(2.4)**
- [ ] **Equipe** (após a migração 002): cadastrar um aluno fictício; bloquear e desbloquear; redefinir a senha dele. **(4.4, 4.5, 4.8b)**
- [ ] **Clínicas** (após a 002): cadastrar uma clínica. **(6.1)**
- [ ] **Agenda:** agendar o "Teste da Silva" para amanhã às 14h em duas clínicas. Aparece na visão de dia e de semana. **(6.2, 6.4)**
- [ ] Abrir o atendimento: **Remarcar** para depois de amanhã. O antigo fica "Remarcado" e um novo é criado. **(6.2, 6.5a)**
- [ ] Agendar outro e **Cancelar** com justificativa. **(6.2, 6.5a)**
- [ ] Agendar a **Laura** e registrar **Faltou → Sem justificativa**. Abrir outro atendimento agendado dela: aparece o aviso de faltas no semestre. **(6.3, 6.5b)**
- [ ] A Joana **não** vê o botão "Realizado" nem a montagem da equipe (isso é do professor, até a resposta da P2). **(6.5b)**

## Rodada 3 — Professor: atendimento e documentos (30 min) · entre como **Aline**
- [ ] Abrir um atendimento agendado do **João**. Em **Equipe → Incluir**: Aline como "Supervisionou" e Patrick como "Executou". **(6.3, 6.5b)**
- [ ] Tentar marcar **Realizado** num atendimento **sem** professor na equipe: o botão fica desligado e há aviso. **(6.5b)**
- [ ] Marcar o do João como **Realizado**. **(6.3, 6.5b)**
- [ ] **Evolução:** escrever usando os botões de modelo de texto (entram onde está o cursor); salvar rascunho. **(7.3, 7.4, 7.2)**
- [ ] **Aprovar** a evolução. O status muda e o botão **Copiar evolução** copia texto puro (colar no Bloco de Notas para ver). **(7.1, 7.4)**
- [ ] Ver o histórico de versões da evolução. **(7.3, 7.4)**
- [ ] **PTD:** preencher o planejamento e aprovar; depois o resultado. Levar o resultado para a evolução. **(7.5, 7.6)**
- [ ] **PTG** do João: preencher e aprovar. **(7.14)**
- [ ] **Anamnese:** criar uma "Triagem Adulto" para o João. O nome vem preenchido e travado; enviar para aprovação. **(7.7–7.9)**
- [ ] Abrir as outras 3 anamneses só para ver se todas as seções aparecem (Infantil MO com as 29 figuras, Vocal, Linguagem Infantil). **(7.10–7.13)**
- [ ] **Imprimir:** folha de evolução, PTD, PTG e uma anamnese. Conferir a página A4 com o cabeçalho da clínica (pode "Salvar como PDF"). **(9.1–9.5)**
- [ ] **Mídias** (com a pasta raiz preenchida em Sistema → Configurações): "Escolher arquivos" → uma foto. Aparece "Enviado · modo simulado". **(8.1, 8.2–8.4)**
- [ ] **Relatórios:** faltas por paciente (a Laura aparece) e participação dos extensionistas. **(8.10, 8.11)**
- [ ] **Avisos:** publicar um aviso para "Alunos". **(8.7)**
- [ ] **Sistema → Permissões:** dar "Registrar falta" ao perfil Professor; entrar como Marcos e ver o botão "Faltou"; voltar e retirar. Tentar tirar "Alterar as permissões" da Coordenação: é recusado. **(8.12)**
- [ ] **Períodos e grupos:** criar um período, um grupo e matricular o Patrick; trocar de grupo. **(5.1–5.3)**
- [ ] Ficha da **Laura**: trocar o aluno responsável (com motivo) e ver o histórico; mudar a situação para "Alta" e voltar. **(5.4a, 5.4b, 5.5a, 5.5b)**

## Rodada 4 — Aluno: só os seus pacientes (15 min) · entre como **Patrick**
- [ ] Em Pacientes aparecem **João** e **Laura** (foi responsável antes), mas **não** o Rafael. **(4.2, RN07)**
- [ ] Digitar na barra de endereço `/pacientes/3` (Rafael): aparece "não encontrado". **(4.2)**
- [ ] O painel inicial mostra as pendências dele (evoluções a fazer). **(8.8, 8.9)**
- [ ] Escrever uma evolução e **enviar para aprovação**. Não aparece o botão "Aprovar". **(7.3, 7.4)**
- [ ] O aviso publicado pela Aline aparece em Avisos, com o indicador de "novo" no menu. **(8.5, 8.6)**
- [ ] Entrar como **Aline** de novo: aparece o aviso "Evolução de João: aguardando aprovação". **(8.5)**

## Rodada 5 — Conferências no banco (10 min, no MySQL Workbench)
- [ ] `SELECT data_hora, acao, tabela, id_registro, id_pessoa, ip FROM LOGS_AUDITORIA ORDER BY id_log_auditoria DESC LIMIT 50;` Devem aparecer:
  - `LOGIN` e `LOGIN_FALHA`;
  - `VIEW` de `PACIENTES`, `ATENDIMENTOS`, `EVOLUCOES`, `ANAMNESES`;
  - `UPDATE` de `PERFIS_PERMISSOES`;
  - `MIDIA_ENVIADA`.

  **(2.5, 11.2a, 8.3)**
- [ ] `SELECT * FROM ATENDIMENTOS_PASTAS_DRIVE;` mostra a pasta com `drive_folder_id` começando com `simulado-`. **(8.2)**
- [ ] Tentar 6 logins errados seguidos com o mesmo e-mail: o sistema pede para esperar. **(4.1, 11.1)**

## Rodada 6 — Novidades de 18/11 (40 min) · entre como **Aline**
**Cadastro do paciente e ficha (12.15, 12.15b)**
- [ ] Novo paciente **sem** nº de prontuário e com **Instagram**: salva; a ficha mostra "sem número" e o @.
- [ ] Ficha → Responsáveis → Adicionar → **Escolher responsável**:
  - a janela abre com a lista;
  - escolher **dois**, cada um com o seu parentesco (select);
  - clicar em Adicionar.
- [ ] Ficha → Aluno responsável → **Trocar**: a lista abre numa janela; quem é o atual aparece marcado.
- [ ] Ficha → **Anamneses**:
  - [ ] escolher o tipo nas etiquetas → Começar → preencher → Salvar rascunho;
  - [ ] fechar e abrir a seção;
  - [ ] **Inativar**, informando o motivo;
  - [ ] começar outra e **Descartar**.

**Agenda, consulta e acadêmico (12.15b, 12.16)**
- [ ] Agenda → Novo atendimento → **Escolher paciente** (janela). Com a janela aberta, **Esc** fecha só ela.
- [ ] Menu **Atendimentos** (abaixo de Agenda):
  - buscar paciente, filtrar por situação, trocar o período;
  - alternar Lista/Cartões;
  - abrir uma consulta.
- [ ] Na consulta:
  - Equipe, Mídias, Evolução e PTD **abrem e fecham**, e lembram como ficaram;
  - Equipe → Incluir → Escolher aluno: quem já está na equipe aparece marcado.
- [ ] Na evolução, escrever algo e clicar num modelo (ex.: FALTOU): pede **confirmação** antes de trocar o texto.
- [ ] Acadêmico: abas na ordem **Grupos, Matrículas, Períodos letivos**. Matrícula → **Escolher aluno** (janela).

**Relatórios (Fase 13)**: período do semestre; em cada um, **Imprimir / PDF**
- [ ] **Visão geral → Painel do período:** 7 indicadores com a variação, gráfico por mês, rankings de clínicas e professores.
- [ ] **Atendimentos:**
  - Lista do período (clicar num número filtra);
  - Por clínica; Por professor; Dia e horário;
  - Cancelamentos e remarcações (com motivo).
- [ ] **Pacientes:** Por situação; Novos no período; Sem atendimento (trocar para 30 dias); Faixa etária; Faltas.
- [ ] **Acadêmico:** Extensionistas; Pacientes por aluno; Alunos sem paciente; Matrículas por grupo.
- [ ] **Documentos:** Pendências por pessoa; Tempo até a aprovação; Anamneses; Evoluções atrasadas.
- [ ] Conferir no banco: depois de abrir "Cancelamentos e remarcações", há `VIEW` de `ATENDIMENTOS` em `LOGS_AUDITORIA`.

## Depois de testar
Mande algo como "validei as rodadas 1, 2 e 4; na 3, o item do PTD deu X". Eu atualizo o roadmap (☑️ → ✅) e corrijo o que aparecer.
