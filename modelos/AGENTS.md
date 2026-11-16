# AGENTS.md

Instruções para agentes de IA (Cursor, Codex, Copilot e outros) neste repositório.

As regras, convenções e o fluxo de trabalho do projeto estão em **[HARNESS.md](HARNESS.md)** — leia esse arquivo inteiro
antes de qualquer alteração. O que construir está em [docs/SPEC.md](docs/SPEC.md).

Resumo do que nunca fazer: executar SQL ou alterar o banco; escrever em sistema externo em produção por fora da trava do cliente da integração;
versionar segredos; avançar de etapa sem a validação do dono; commitar sem relatório em `docs/relatorios/`.
