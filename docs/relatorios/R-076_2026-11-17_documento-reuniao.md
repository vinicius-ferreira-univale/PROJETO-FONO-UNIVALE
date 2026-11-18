# R-076 — Documento da reunião: perguntas e validação

| Campo | Valor |
|---|---|
| Data | 2026-11-17 |
| Fase / etapa | 1.5 (levar as perguntas à clínica) |
| Branch / commit | desenvolvimento / commit `docs(etapa-1.5)` (ver git log) |
| Status | Definido — aguardando o dono levar à reunião |

## Pedido
Documento em Markdown para enviar a todos (coordenação, professoras, secretaria e alunos), para responderem às perguntas e validarem o sistema.

## O que foi feito
**Docs**
- `docs/reuniao/2026-11-17_perguntas-e-validacao.md` (novo), sem jargão técnico. Tem 5 seções:
  1. onde o projeto está;
  2. as 13 perguntas abertas para a clínica (P1–P7, P9, P10, P12, P13, P17, P18), com exemplos e espaço para resposta;
  3. dez decisões provisórias (D1–D10) para marcar "OK" ou corrigir;
  4. checklist de validação por perfil (secretaria, professores, alunos), só com pacientes fictícios;
  5. as perguntas para a TI da UNIVALE (P8 e servidor).

**Backend / frontend / banco:** nada.

## Decisões tomadas
- As decisões provisórias entraram no documento para a clínica confirmar. São escolhas feitas para não parar o trabalho: P2/P4 provisórias, P19, limite de faltas, mídia por situação, limite de 2 GB, auditoria e acesso do aluno.
- P15 e P16 ficaram de fora, porque são técnicas.

## Ação necessária do dono
- [ ] Enviar o documento (ou o PDF dele) a todos e recolher as respostas.
- [ ] Mandar as respostas para mim do jeito que vierem. Eu registro em `pendencias.md`/`decisoes.md` e libero as etapas.
- [ ] Enviar à parte os acessos de teste (sem dados reais).

## Verificação realizada
- Perguntas conferidas contra `docs/pendencias.md`; decisões conferidas contra `docs/decisoes.md` (ADR-13 a ADR-17) e os módulos.
