# APP FONO: perguntas e validação

**Clínica-Escola de Fonoaudiologia (UNIVALE)** · Projeto de extensão do curso de Sistemas de Informação
**Para:** coordenação, professoras, secretaria e alunos extensionistas · **Data:** 17/11/2026

---

## 1. Onde estamos

O sistema está **quase pronto**. Já funcionam:

- **Agenda:** agendar, remarcar, cancelar, registrar falta (justificada ou não) e marcar a sessão como realizada;
- **Pacientes:** cadastro, responsáveis, aluno responsável (com histórico), alta e desligamento;
- **Documentos clínicos:** evolução (com o botão **Copiar evolução** para colar no Vivver), PTD, PTG e as 4 anamneses, todos com aprovação do professor;
- **Impressões** no modelo oficial da clínica (folha de evolução, PTD, PTG e anamneses);
- **Avisos**, painel de pendências, relatório de faltas e relatório de participação dos alunos;
- **Fotos, áudios e vídeos** enviados pelo celular direto para a pasta do atendimento no Drive (hoje em **modo de teste**);
- uso pelo **celular**, instalado como aplicativo.

Para terminar, precisamos de **duas coisas de vocês**:
1. **Respostas** às perguntas da seção 2. São decisões da clínica, que o sistema não deve decidir sozinho.
2. **Confirmação** das decisões provisórias da seção 3. Tomamos essas decisões para não parar o trabalho, mas a palavra final é da clínica.

> **Como responder:** escreva ao lado de cada pergunta, por texto ou áudio no grupo, sempre com o número (ex.: "P5: pode ser assim"). Respostas curtas já ajudam muito.

---

## 2. Perguntas para a clínica

### Quem faz o quê no sistema

**P1. Os professores também agendam, cadastram paciente/responsável e registram falta? Ou só a secretaria?**
Exemplo: a mãe do Pedro liga para a professora avisando que ele vai faltar. A professora pode registrar a falta, ou só a secretaria?
☐ Só a secretaria  ☐ Secretaria e professores  ☐ Outro: ____________
Resposta: ____________________________________________

**P2. Quem monta a equipe de cada atendimento (professor supervisor e alunos que atenderam)?**
Exemplo: na terça, a Ana atendeu o Lucas e o João só acompanhou. Quem coloca os dois no sistema?
☐ A secretaria, ao agendar  ☐ O professor  ☐ O próprio aluno se inclui  (pode marcar mais de um)
Resposta: ____________________________________________

**P3. A secretaria pode trocar o aluno responsável por um paciente?**
Exemplo: a Júlia se formou e a paciente dela passa para a Carla.
☐ Sim  ☐ Não, só coordenação/professores
Resposta: ____________________________________________

**P4. Quem decide o que cada perfil pode fazer no sistema?** (ex.: "secretaria pode ver documentos clínicos?")
☐ Só a coordenadora  ☐ Todos os professores
Resposta: ____________________________________________

### Atendimentos e documentos

**P6. Atendimento remarcado também precisa de evolução?** (Cancelamento e falta já exigem, registrando que não houve atendimento.)
Exemplo: a sessão de terça passou para quinta. A de terça precisa de uma evolução dizendo "remarcado"?
☐ Sim  ☐ Não, só a nova data
Resposta: ____________________________________________

**P13. Depois que o PTD está concluído (resultado aprovado), o professor ainda pode alterar?**
E se o aluno corrigir algo num PTD aprovado, volta para aprovação só a parte que ele mexeu (planejamento ou resultado) ou o PTD inteiro?
Resposta: ____________________________________________

**P18. Folha de evolução impressa:** hoje saem **só as evoluções aprovadas** (rascunho e "aguardando" ficam de fora, com aviso na tela). Está certo?
☐ Sim, só as aprovadas  ☐ Não, sair com todas, marcando as não aprovadas
Resposta: ____________________________________________

**P17. Triagem Infantil, nomeação das 29 figuras:** para cada figura, o sistema marca **acerto / troca / omissão**, com um espaço para anotar o que a criança falou. Está bom?
Falta alguma opção, como "distorção", ou marcar se a criança **nomeou sozinha** ou **repetiu (imitação)**?
Resposta: ____________________________________________

### Avisos do sistema

**P9. Hoje o sistema avisa automaticamente quando:**
- um documento vai para aprovação;
- o professor aprova um documento;
- um PTD novo é criado;
- um paciente ganha um novo aluno responsável.

Querem também um aviso quando um atendimento é **agendado** ou **cancelado**? (Pode gerar muitos avisos.) Falta algum aviso importante? Algum é desnecessário?
Resposta: ____________________________________________

### Fotos, vídeos e áudios (Google Drive)

**P5. Nome da pasta de cada atendimento no Drive:** `001_20261112_maria-da-silva` (número em sequência por paciente, data e nome sem acentos).
Está bom? Preferem também **uma pasta para cada paciente**, com as pastas dos atendimentos dentro?
Resposta: ____________________________________________

**P7. Atestado de falta justificada:** querem guardar a **foto do atestado** na pasta do Drive daquele atendimento, ou basta escrever a justificativa?
☐ Guardar a foto  ☐ Só a justificativa escrita
Resposta: ____________________________________________

**P10. Vídeos grandes:** querem que o sistema **diminua o tamanho** antes de enviar? Fica mais rápido e ocupa menos espaço, mas a qualidade cai um pouco. A qualidade original é importante (ex.: análise de voz)?
☐ Diminuir  ☐ Manter a qualidade original  ☐ Depende do tipo (explicar): ________
Resposta: ____________________________________________

### Guarda dos dados (LGPD)

**P12. Por quanto tempo prontuários e documentos ficam guardados depois da alta ou do desligamento?**
Algum registro pode ser apagado de vez? Se um paciente ou responsável pedir a exclusão dos dados, quem autoriza?
(Se a UNIVALE já tiver uma regra, basta indicar onde está.)
Resposta: ____________________________________________

---

## 3. Decisões provisórias: confirmar ou corrigir

Para não parar o desenvolvimento, seguimos o que está abaixo. Basta marcar **OK** ou dizer como deve ser. Tudo isso muda sem refazer o sistema.

| # | Como está hoje | OK? | Se não, como deve ser |
|---|---|---|---|
| D1 | Só os **professores** montam a equipe do atendimento e marcam "realizado" (até a resposta da P2). | ☐ | |
| D2 | Só a **coordenação** mexe nas permissões de cada perfil (até a resposta da P4). | ☐ | |
| D3 | A **secretaria** cadastra professores, alunos, funcionários e clínicas (inclui bloquear acesso e redefinir senha). | ☐ | |
| D4 | **Alunos** também podem publicar aviso no quadro (recados da turma). | ☐ | |
| D5 | Faltas sem justificativa: o sistema **avisa a partir de 2** no semestre e destaca em vermelho **ao chegar em 3**. Ele **não desliga** o paciente sozinho: a decisão é da clínica, na ficha. | ☐ | |
| D6 | Só é possível marcar "realizado" se o atendimento tiver **um professor responsável** (supervisionou) na equipe. | ☐ | |
| D7 | Fotos, áudios e vídeos podem ser enviados em atendimento **agendado, realizado ou com falta** (para o atestado). Cancelado e remarcado não recebem. | ☐ | |
| D8 | Limite de **2 GB por arquivo** (cabe um vídeo longo do celular). | ☐ | |
| D9 | O sistema registra **quem abriu** cada ficha, atendimento e documento clínico, com data e hora (prova de acesso exigida pela LGPD). | ☐ | |
| D10 | O aluno vê só os pacientes de quem **é ou foi responsável**, ou de cujo atendimento **participou**. Vendo o paciente, vê todo o histórico. | ☐ | |

---

## 4. Validação: testar e dizer se está certo

Cada pessoa testa o que usa no dia a dia. **Use só pacientes fictícios** ("Teste da Silva"), nunca dados reais. O acesso de teste será enviado à parte.

**Secretaria**
- ☐ Cadastrar um paciente fictício com um responsável.
- ☐ Agendar, remarcar e cancelar um atendimento.
- ☐ Registrar uma falta sem justificativa e ver o aviso de faltas no próximo agendamento.
- ☐ A agenda do dia e da semana está fácil de ler?

**Professores**
- ☐ Montar a equipe de um atendimento e marcar como realizado.
- ☐ Aprovar uma evolução enviada por aluno e usar **Copiar evolução** (colar no Bloco de Notas).
- ☐ Aprovar um PTD (planejamento e depois resultado) e um PTG.
- ☐ Imprimir a folha de evolução, o PTD e o PTG: **o layout está igual ao modelo oficial?**
- ☐ Os relatórios de faltas e de participação dos alunos trazem o que vocês precisam?

**Alunos**
- ☐ No celular: entrar, instalar o app e abrir os seus pacientes.
- ☐ Escrever uma evolução com os botões de texto pronto e enviar para aprovação.
- ☐ Preencher uma anamnese: **algum campo faltando, sobrando ou com nome diferente do papel?**
- ☐ Tirar uma foto pelo cartão "Mídias" do atendimento (em modo de teste, nada vai para o Drive).

**Para todos:** algo confuso, demorado ou com nome estranho? Anote aqui: ____________________________________________

---

## 5. Para a TI da UNIVALE (não precisa ser respondido pelas fonoaudiólogas)

- **P8. Acesso ao Google Drive:** o sistema vai usar um **Drive compartilhado** (Workspace), com uma conta de serviço, ou uma **conta da clínica** com login OAuth?
- **Servidor:** onde o sistema será instalado (servidor da UNIVALE ou nuvem), com HTTPS e backup?

---

**Obrigado!** Com as respostas, terminamos as últimas partes (fotos e vídeos no Drive real, guarda dos dados e publicação) e começamos a usar o sistema na clínica.
