# Backlog técnico

> Problemas, divergências e melhorias conhecidos (B-NN), com o lugar e a etapa que resolve. Números nunca são reutilizados.
> Ainda não há código: os itens abaixo vêm da comparação **documentação × banco** feita no [R-000](relatorios/R-000_2026-11-16_analise-inicial.md).
> Índice geral: [SPEC.md](SPEC.md). Histórico: [relatorios/](relatorios/README.md).

| ID | Problema | Onde (origem) | Etapa / status |
|---|---|---|---|
| B-01 | Dicionário de dados e DER descrevem a **v8** (tabelas minúsculas/singulares: `grupo`, `matricula`, `periodo_letivo`); o schema atual é a **v9** (`GRUPOS`, `MATRICULAS`, `PERIODOS_LETIVOS`, maiúsculas, FKs por ALTER TABLE). | `database/dicionario-de-dados.md`, `database/der.mmd`/`der.png` (R-000) | ⏳ 1.2 |
| B-02 | `03_consultas_apoio.sql` usa nomes v8 (`periodo_letivo`, minúsculas) — falha na v9 em servidor Linux (MySQL diferencia maiúsculas). | `database/03_consultas_apoio.sql` (R-000) | ⏳ 1.3 (proposta; dono aplica) |
| B-03 | `02_seed_dev.sql` foi escrito para a v8 (nomes antigos, senhas `TROCAR_HASH`). A v9 diz "sem seed de usuários" — falta um seed de desenvolvimento compatível. | `database/02_seed_dev.sql` (R-000) | ⏳ 1.3 |
| B-04 | README antigo dizia que o schema "apaga e recria as tabelas"; a v9 não tem DROP e deve rodar **só em banco vazio**. | `README.md` antigo (R-000) | ✅ corrigido em `database/README.md` (R-001) |
| B-05 | A v8 foi testada em MariaDB; a v9 tem como alvo MySQL 8 e ainda não foi executada por completo. | `database/01_schema.sql` (R-000) | ⏳ 1.3 (dono executa) |
| B-06 | Documentação citava guard estilo NestJS (`@RequerPermissao`). Com Express, vira middleware `exigirPermissao('CODIGO')`. | antigo `docs/06-permissoes.md` | ✅ ajustado em [m01](modulos/m01-acesso-e-permissoes.md) (R-001) |
| B-07 | RN04 (e-mail de login único entre categorias) não é garantido pelo banco (UNIQUE só por subtipo). | `01_schema.sql` v9, ponto 1 | ⏳ 4.4 (API) + [P11](pendencias.md) |
| B-08 | Totalidade da especialização (toda `PESSOAS` com subtipo) não é garantida pelo banco. | `01_schema.sql` v9, ponto 4 | ⏳ 4.4 (transação na API) + [P14](pendencias.md) |
| B-09 | C6c não cobra evolução de atendimento REMARCADO; regra ainda aberta. | `03_consultas_apoio.sql` C6c | ⏳ 7.3 + [P6](pendencias.md) |
| B-10 | `PACIENTES_SITUACOES_HISTORICO` tem FK com `ON DELETE CASCADE` (v9): apagar o paciente apagaria o histórico — contradiz RNF10 ("nenhum registro clínico é apagado"). Avaliar `RESTRICT`. | `01_schema.sql` v9, seção 2 | ⏳ 1.3 (dono decide) |
| B-11 | Cabeçalho da v8 falava em itens `[PENDENTE]` no schema, mas não havia nenhum; a v9 trocou por "pontos a confirmar". | `01_schema.sql` | ✅ resolvido pela v9 (pontos viraram P11–P16) |
| B-12 | Faltam códigos no catálogo `PERMISSOES` para: cadastrar professores/alunos/funcionários, gerenciar períodos/grupos/matrículas, mudar situação do paciente, cadastrar clínicas, aviso manual. Sem código, ninguém pode (sem linha = negado). | `01_schema.sql` carga inicial × módulos M02, M03, M04, M11, M13 | ⏳ 1.3 (proposta de migração) |
| B-13 | Seed v8 usa nomes de pessoas fictícias nos critérios de aceite (Aline, Marcos, Patrick, Laura…). Ao refazer o seed (1.3), conferir que os critérios dos módulos continuam batendo. | `02_seed_dev.sql` | ⏳ 1.3 |
