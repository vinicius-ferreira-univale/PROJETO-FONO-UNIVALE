# Backlog técnico

> Problemas, lacunas e melhorias conhecidos (B-NN), com o lugar e a etapa que resolve. Números nunca são reutilizados.
> Índice geral: [SPEC.md](SPEC.md). Histórico: [relatorios/](relatorios/README.md).

| ID | Problema | Onde | Etapa / status |
|---|---|---|---|
| B-01 | Faltam códigos no catálogo `PERMISSOES` para: cadastrar professores/alunos/funcionários, gerenciar períodos/grupos/matrículas, mudar a situação do paciente, cadastrar clínicas e publicar aviso manual. Sem código, ninguém pode (sem linha = negado). | `01_schema.sql` (carga inicial) × módulos M02, M03, M04, M11, M13 | ☑️ migração 001 (PENDING) |
| B-02 | O subtipo (`PROFESSORES`, `ALUNOS`…) precisa bater com `PESSOAS.tipo_pessoa`, e toda pessoa precisa ter o seu subtipo (RN01). O banco não garante: a API grava pessoa + subtipo na mesma transação e confere o tipo. | módulo `pessoas` | ☑️ 4.4 (ADR-14) |
| B-03 | E-mail de login único **entre** categorias (RN04): o banco só garante dentro de cada uma. | módulo `pessoas` | ☑️ 4.4 (ADR-14) |
| B-04 | Pasta do Drive e anamnese ligadas a um atendimento devem ser do mesmo paciente desse atendimento (RN43). A API confere antes de gravar. | módulos `midias`, `anamneses` | ☑️ pasta: 8.2 usa sempre o paciente do próprio atendimento · anamnese: 7.7 |
| B-05 | C6c não cobra evolução de atendimento REMARCADO; regra ainda aberta. | `03_consultas_apoio.sql` C6c | ⏳ 7.3 + [P6](pendencias.md) |
| B-06 | Schema, seed e consultas ainda não foram executados num MySQL 8. | `database/` | ⏳ 1.4 (dono executa) |
| B-07 | Quando o site publicado ganhar CSP (cabeçalho de segurança das páginas), `connect-src` precisa liberar `https://www.googleapis.com`, senão o envio direto de mídia para o Drive é bloqueado pelo navegador. | publicação (11.4), M10 | ⏳ 11.4 |
