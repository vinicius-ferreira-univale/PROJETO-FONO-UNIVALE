# R-092 — Prontuário opcional, Instagram, parentesco em lista, escolha em janela e anamnese na própria ficha

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.15 (nova); 12.15b registrada para depois |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.15)` (ver git log) |
| Status | Concluído — aguardando a migração 006 e a validação |

## Contexto
O dono confirmou que, depois da **migração 005**, o CRUD apareceu para os perfis. A 005 foi movida para `APPROVED/`.

## Pedido
1. Prontuário não pode ser campo obrigatório.
2. Adicionar o nome de usuário do Instagram.
3. Grau de parentesco é campo aberto (dá erro de digitação): virar um select de verdade.
4. "Buscar responsável" deixa de ser campo de busca. Vira um botão que abre outra janela com todos os responsáveis e um filtro por nome. Clicar no responsável o adiciona na janela anterior e fecha a lista. Pode haver mais de um responsável. Vale para todos os processos iguais.
5. Definir ou trocar o aluno responsável segue o mesmo processo.
6. Anamnese na própria ficha:
   - cada anamnese é uma seção que abre e fecha, sem ir para outra página;
   - "Começar" acrescenta o questionário ali mesmo;
   - o tipo é escolhido em etiquetas antes do botão, com o nome completo;
   - a anamnese não salva pode ser excluída; a salva só pode ser inativada (rastreabilidade).

## O que foi feito
**Banco (proposta; o dono executa):** `database/migrations/PENDING/006_prontuario_opcional_instagram_anamnese_inativa.sql`
- `PACIENTES.cod_prontuario` aceita vazio. O número continua único quando informado.
- `PESSOAS.instagram`, com até 30 caracteres, guardado sem o @.
- `ANAMNESES`:
  - nova situação **INATIVO**;
  - novas colunas com motivo, quem inativou e quando;
  - as regras de aprovação foram ajustadas para a aprovação antiga continuar gravada depois de inativar;
  - nova regra garante que toda inativação tem motivo, pessoa e data.
- **Migração 005** movida para `APPROVED/`; índice do `database/README.md` atualizado.

**Backend**
- `pessoas.esquemas.js` e `pessoas.repository.js`: campo `instagram`; o @ digitado é retirado.
- `pacientes.routes.js`:
  - prontuário opcional;
  - **grau de parentesco só aceita a lista** (`GRAUS_PARENTESCO`).
- `pacientes.repository.js` e `pacientes.service.js`: Instagram na ficha; prontuário vazio aparece como "sem número" no aviso de troca de aluno.
- `anamneses.*`:
  - nova rota **`POST /api/anamneses/:id/inativar`** (motivo obrigatório), com auditoria antes/depois;
  - anamnese aprovada só professor inativa;
  - anamnese inativada não pode mais ser alterada.
- `errosBanco.js`:
  - mensagem da nova regra `chk_anamneses_inativacao`;
  - coluna inexistente (migração ainda não executada) agora responde "falta executar uma atualização do banco", e não erro 500.
- `scripts/conferir-sql.js`: passa a reconhecer colunas novas criadas por `ALTER TABLE … ADD COLUMN` nas migrações.

**Frontend**
- **`components/ui/SeletorRegistros.jsx` (novo):**
  - janela com a lista completa e filtro por nome; clicar escolhe e fecha;
  - registro já escolhido aparece marcado e não pode ser clicado de novo.
- **Paciente:**
  - "Nº do prontuário" opcional;
  - campo **Instagram** com @ fixo;
  - Instagram aparece na ficha;
  - prontuário vazio aparece como "sem número" em todas as telas (`prontuario()` em `lib/format`).
- **Adicionar responsável:**
  - botão **"Escolher responsável"** abre a lista completa (até 100, com filtro);
  - dá para **escolher vários**, cada um com o **seu parentesco**, e tirar da lista antes de salvar;
  - se algum falhar, só ele continua na tela para corrigir;
  - "Cadastrar novo" leva à aba de novo cadastro.
- **Grau de parentesco:** select com lista fechada em todos os lugares (adicionar e editar vínculo).
- **Aluno responsável:** "Definir/Trocar" já abre a lista de alunos ativos em janela; o escolhido aparece com o botão "Trocar".
- **Anamneses na ficha** (`AnamnesesDoPaciente.jsx`, novo `EditorAnamnese.jsx`):
  - etiquetas com o **nome completo** de cada tipo e o botão **"Começar a primeira" / "Começar nova"** ao lado;
  - o questionário entra **na própria seção**, que abre e fecha;
  - nova não salva: etiqueta "Não salva" e botão **Descartar**, com confirmação;
  - salva: abre e fecha; ações **Imprimir** e **Inativar** (pede o motivo);
  - inativada: etiqueta "Inativada", motivo visível, só leitura;
  - a página `/anamneses/:id` continua para os links de avisos e pendências, usando o mesmo editor.

**Docs**
- ADR-27 em `docs/decisoes.md`.
- Linha do seletor em janela no `HARNESS.md`.
- `m04-pacientes.md` e `m09-anamneses.md`.
- Roadmap 12.15 e **12.15b**.

## Ficou para a 12.15b (registrado no roadmap)
O mesmo seletor em janela ainda precisa entrar em três telas:
- **Novo atendimento:** escolher o paciente.
- **Equipe do atendimento:** escolher o professor ou o aluno.
- **Matrícula:** escolher o aluno.

Hoje essas telas ainda usam o campo de busca antigo.

## Ação necessária do dono
- [ ] **Executar a migração 006.** Sem ela, a ficha do paciente mostra "falta executar uma atualização do banco".
- [ ] Novo paciente sem prontuário e com Instagram → salvar → conferir na ficha.
- [ ] Ficha → Responsáveis → Adicionar → "Escolher responsável" → escolher dois → parentesco de cada um → Adicionar.
- [ ] Ficha → Aluno responsável → Definir/Trocar → escolher na lista.
- [ ] Ficha → Anamneses:
  - [ ] escolher um tipo → Começar → preencher → Salvar rascunho;
  - [ ] abrir e fechar a anamnese;
  - [ ] Inativar, informando o motivo;
  - [ ] começar outra e Descartar.
- [ ] Validar a etapa 12.15.

## Verificação realizada
- `node --check` e `require` das rotas alteradas: OK.
- `npm run conferir -w backend`: OK (SQL, mensagens de erro, permissões, formulários).
- `npm run build -w frontend`: OK.
- **Não** executado no banco nem visto no navegador.
