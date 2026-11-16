# Formulários das anamneses (esquemas versionados)

Fonte única da **estrutura** dos 4 formulários fixos (ADR-04): o **frontend** desenha a tela a partir daqui e o **backend**
valida as respostas contra o mesmo arquivo. O banco guarda só as respostas (`ANAMNESES.resposta`, JSON) e a versão usada.

```
formularios/
  esquemas/<TIPO_FORMULARIO>/<versao>.json   ex.: esquemas/TRIAGEM_ADULTO/1.0.json
  versoes.json                               versão atual de cada tipo (a usada em anamnese nova)
```

## Regras de versão (m09-anamneses.md)
1. Uma versão publicada **nunca muda**. Qualquer alteração de campo → arquivo novo (`1.1`, `2.0`) e atualizar `versoes.json`.
2. Cada anamnese é exibida e validada **com a versão em que foi preenchida**.
3. As respostas usam o `id` do campo como chave (objeto plano). Nunca reaproveite um `id` com outro significado.

## Formato
```json
{
  "tipo": "TRIAGEM_ADULTO",
  "versao": "1.0",
  "titulo": "Anamnese Adulto + Triagem",
  "secoes": [
    {
      "id": "identificacao",
      "titulo": "1. Identificação",
      "campos": [
        { "id": "nome", "rotulo": "Nome", "tipo": "texto", "origem": "paciente.nome_completo", "somenteLeitura": true },
        { "id": "queixa_principal", "rotulo": "Queixa principal", "tipo": "texto_longo", "coluna": "queixa_principal", "obrigatorio": true }
      ]
    }
  ]
}
```

| `tipo` do campo | Resposta guardada | Extras |
|---|---|---|
| `texto` / `texto_longo` / `assinatura` | texto | `max` (padrão 500 / 5000 / 200) |
| `data` | `"AAAA-MM-DD"` | |
| `numero` | número | `min`, `max` |
| `sim_nao` | `true` / `false` | |
| `escolha_unica` | um valor de `opcoes` | `outro: true` aceita `{ "valor": "outro", "texto": "…" }` |
| `multipla_escolha` | lista de valores de `opcoes` | `outro: true` aceita também `{ "outro": "…" }` na lista |
| `escala` | número entre `min` e `max` | `min`, `max`, `rotulos` |
| `lista_itens` | `{ "<item>": "<valor de opcoes>" }` | `itens` (ex.: 29 figuras), `opcoes` (ex.: acerto/troca/omissão) |

Opções podem ter rótulo próprio: `"opcoes": ["succao_digital"], "rotulos": { "succao_digital": "sucção digital" }` (o valor guardado é a chave; o rótulo é só da tela/impressão).

Propriedades comuns: `obrigatorio` (cobrado ao **enviar/aprovar**, não no rascunho), `ajuda`, `origem` (preenche do cadastro: `paciente.nome_completo`,
`paciente.data_nascimento`, `paciente.idade`, `paciente.cod_prontuario`, `paciente.responsaveis`), `coluna` (grava também na coluna própria:
`queixa_principal`, `encaminhado_por`).
