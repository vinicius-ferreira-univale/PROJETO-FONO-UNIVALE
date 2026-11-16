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
- `VIEW` ao **abrir** qualquer documento clínico ou a ficha do paciente;
- `INSERT`/`UPDATE` em documentos clínicos, atendimentos, vínculos, permissões e configurações, com `dado_anterior` e `dado_posterior` em JSON;
- envio de mídia (`MIDIA_ENVIADA`).

## Regras
- **Só pelo serviço** `auditoria.registrar({ acao, tabela, id_registro, antes, depois })`, nunca SQL solto.
- Listagens não gravam `VIEW` de cada linha; só a abertura do registro.
- Nenhum registro clínico é apagado (RNF10). Política de retenção/exclusão: [P12](../pendencias.md).
- Dados de desenvolvimento são sempre fictícios.

## Perguntas em aberto
- [ ] [P12](../pendencias.md) — exclusão física e política de retenção LGPD.
