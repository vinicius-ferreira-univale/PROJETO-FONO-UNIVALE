# Auditoria e LGPD

> Código:
> - backend: `backend/src/modules/auditoria/auditoria.service.js` (serviço único `registrar`).
>
> Etapas **2.5** (serviço) e **11.2** (revisão final) do [roadmap](../roadmap.md). Fonte: RNF02, reunião 28/10/2026. Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
O sistema guarda dados de saúde (e, nas anamneses, dados de familiares). A LGPD exige que só quem tem permissão acesse e que
seja possível demonstrar **quem acessou o quê e quando**. Como a secretária pode ler documentos clínicos (decisão da clínica),
o registro de `VIEW` é a prova de acesso.

## O que gravar em `LOGS_AUDITORIA`
- `LOGIN` (sucesso e falha);
- `VIEW` ao **abrir** qualquer documento clínico, a ficha do paciente, a ficha do responsável ou um atendimento;
- `INSERT`/`UPDATE` em documentos clínicos, atendimentos, vínculos, permissões e configurações, com `dado_anterior` e `dado_posterior` em JSON;
- envio de mídia (`MIDIA_ENVIADA`).

## Regras
- **Só pelo serviço** `auditoria.registrar({ acao, tabela, id_registro, antes, depois })`, nunca SQL solto.
- Listagem que só **identifica** (nome, data, situação, quantidade) não grava `VIEW`. Listagem que **mostra conteúdo clínico** grava `VIEW` de cada item mostrado (ADR-16). Exemplos:
  - a folha de evolução, com o texto das evoluções;
  - as anamneses na ficha, com a queixa principal;
  - o relatório de faltas de um paciente, com a justificativa de cada falta.

## Onde o `VIEW` é gravado (conferido na 11.2a)
| Abertura | Tabela no log | Onde |
|---|---|---|
| Ficha do paciente | `PACIENTES` | `pacientes.service.obter` |
| Ficha do responsável | `RESPONSAVEIS` | `responsaveis.service.obter` |
| Atendimento | `ATENDIMENTOS` | `atendimentos.service.obter` |
| Evolução do atendimento / folha de evolução | `EVOLUCOES` (cada uma) | `evolucoes.service` |
| PTD | `PTDS` | `ptds.service.obter` |
| PTG | `PTGS` | `ptgs.service.obter` |
| Anamnese aberta / lista na ficha | `ANAMNESES` (cada uma) | `anamneses.service.obter` / `listar` |
| Relatório de faltas de um paciente | `ATENDIMENTOS` (cada falta) | `relatorios.service.faltasDoPaciente` |

Não gravam: agenda, painel de pendências, relatórios gerais (só contagens e nomes), listas de pacientes e responsáveis, quadro de avisos, cadastro da equipe (não é dado de saúde).
A tela não busca de novo ao voltar para a aba (`refetchOnWindowFocus: false`), então reabrir a aba não repete o `VIEW`.
- Nenhum registro clínico é apagado (RNF10). Política de retenção/exclusão: [P12](../pendencias.md).
- Dados de desenvolvimento são sempre fictícios.

## Perguntas em aberto
- [ ] [P12](../pendencias.md) — exclusão física e política de retenção LGPD.
