# M09 — Anamneses (4 formulários fixos)

> Código:
> - backend: `backend/src/modules/anamneses/` (API + validação do JSON contra o esquema);
> - frontend: `frontend/src/features/anamneses/` (motor de formulário) e `frontend/src/formularios/<tipo>/v1.0.js` (esquemas).
>
> Etapas **7.7–7.13** e impressão **9.5** do [roadmap](../roadmap.md). Fonte: PDFs `anamnese_*.pdf` ([legado/formularios/](../legado/formularios/)), ADR-04. Fluxo: [documentos clínicos](transversal-documentos-clinicos.md). Índice geral: [../SPEC.md](../SPEC.md).

## Para que serve
Registrar as 4 anamneses/triagens oficiais da clínica, com rascunho e aprovação, permitindo reavaliações.

| Documento | PDF | `tipo_formulario` | Cardinalidade |
|---|---|---|---|
| Anamnese/Triagem Infantil (MO) | `anamnese_triagem_infantil_mo.pdf` | `TRIAGEM_INFANTIL_MO` | N por paciente |
| Anamnese Adulto + Triagem | `anamnese_triagem_adulto.pdf` | `TRIAGEM_ADULTO` | N por paciente |
| Anamnese Vocal (Clínica de Voz) | `anamnese_vocal.pdf` | `ANAMNESE_VOCAL` | N por paciente |
| Anamnese Linguagem Infantil | `anamnese_linguagem_infantil.pdf` | `ANAMNESE_LINGUAGEM_INFANTIL` | N por paciente |

## Requisitos

| ID | Requisito | Prior. |
|---|---|---|
| RF34 | Preencher os 4 formulários oficiais, com rascunho e aprovação. | A |
| RF35 | Permitir mais de uma anamnese por paciente (reavaliação), ligada opcionalmente a um atendimento. | A |
| RF36 | Preencher automaticamente dados que já existem no cadastro (nome, nascimento, idade, responsáveis, prontuário). | M |
| RF37 | Imprimir cada anamnese no layout do formulário oficial. | M |

## Regras de negócio

| ID | Regra | Onde |
|---|---|---|
| RN39 | Uma ou mais por paciente, de 4 tipos fixos, com resposta em JSON válido e a versão do formulário usado. | Banco: `chk_anamneses_tipo_formulario`, `chk_anamneses_resposta` |
| RN40 | O informante da anamnese é só texto no formulário (não precisa estar cadastrado). | Estrutura (JSON) |
| RN26–RN30 | Fluxo de aprovação comum. | [documentos clínicos](transversal-documentos-clinicos.md) |

## Abordagem (ADR-04)
Os formulários são **fixos** (nada de criador dinâmico), mas grandes (Linguagem Infantil: 26 seções, centenas de itens).
A **estrutura** de cada formulário fica num arquivo de esquema versionado no código; o banco guarda as **resposta em JSON** + `versao_formulario`.
Campos comuns e úteis em relatório têm coluna própria: `data_avaliacao`, `queixa_principal`, `encaminhado_por`.

### Esquema (exemplo)
```js
// frontend/src/formularios/anamnese-vocal/v1.0.js
export const anamneseVocal_v1_0 = {
  tipo: 'ANAMNESE_VOCAL',
  versao: '1.0',
  secoes: [
    {
      id: 'identificacao', titulo: '1) Identificação',
      campos: [
        { id: 'nome', rotulo: 'Nome', tipo: 'texto', origem: 'pessoa.nome_completo', somenteLeitura: true },
        { id: 'data_nascimento', rotulo: 'Data de nascimento', tipo: 'data', origem: 'pessoa.data_nascimento' },
        { id: 'queixa_principal', rotulo: 'Queixa principal', tipo: 'texto_longo', coluna: 'queixa_principal' },
      ],
    },
    {
      id: 'habitos_vocais', titulo: '4A) Hábitos vocais',
      campos: [
        { id: 'habitos', rotulo: 'Hábitos', tipo: 'multipla_escolha', opcoes: ['grita', 'pigarreia', 'tosse' /* … */] },
      ],
    },
  ],
};
```

Tipos de campo que cobrem os 4 formulários: `texto`, `texto_longo`, `data`, `numero`, `sim_nao`, `escolha_unica`, `multipla_escolha` (com "outro: ___"),
`escala`, `lista_itens` (ex.: nomeação de figuras com acerto/troca/omissão) e `assinatura`.
- `origem`: preenche a partir do cadastro (RF36).
- `coluna`: além do JSON, grava também na coluna própria.

### Regras de versão
1. Uma versão publicada **nunca muda**. Qualquer alteração de campo gera versão nova (`1.1`, `2.0`).
2. Cada anamnese é exibida e impressa **com o esquema da versão em que foi preenchida**.
3. O JSON usa os `id` dos campos como chaves; não reaproveite um `id` com outro significado.
4. A API valida o JSON contra o esquema antes de gravar (o banco só garante que é JSON válido) — por isso os esquemas ficam num lugar lido pelo back e pelo front (ver [decisões](../decisoes.md)).

## Seções de cada formulário

**Triagem Infantil (MO)** — `TRIAGEM_INFANTIL_MO`
1. Identificação · 2. História de vida (caderneta da gestante e de vacinação) · 3. Deglutição e OFAs · 4. Desenvolvimento motor e fala · 5. Triagem — Motricidade orofacial ·
6. Triagem — Fonologia: nomeação de 29 figuras (palhaço, xícara, igreja, boneca, garrafa, martelo, lápis, vestido, óculos, faca, rato, presente, tela, zebra, blusa, carro, guarda-chuva, folha, sapato, ninho, mamadeira, cachorro, girafa, bicicleta, dinheiro, sorvete, galinha, janela, milho) → `lista_itens` ·
7. Triagem — Linguagem · 8. Triagem de escrita e leitura (com texto padrão para leitura) — **transcrito: `formularios/esquemas/TRIAGEM_INFANTIL_MO/1.0.json` (etapa 7.10; seções 1–5 da anamnese + 6–9 da triagem; ver P17)**

**Adulto + Triagem** — `TRIAGEM_ADULTO`
1. Identificação · 2. História de vida · 3. Deglutição e OFAs · 4. Fala e linguagem · 5. Voz · 6. Audição · 7. Outras informações (relato e observações) · 8. Triagem — Motricidade orofacial · 9. Triagem — Fala e linguagem — **transcrito: `formularios/esquemas/TRIAGEM_ADULTO/1.0.json` (etapa 7.9)**

**Vocal (Clínica de Voz)** — `ANAMNESE_VOCAL`
1. Identificação (+ responsável, se criança; queixa principal) · 2. Escolaridade e profissão · 3. Entrada no serviço · 4. Histórico de saúde vocal (A. hábitos vocais; B. histórico vocal) · 5. Rotina ·
6. Saúde em geral (A. acometimentos; B. antecedentes pessoais) · 7. Tratamentos vocais pregressos · 8. Exames complementares · 9. Expectativa do paciente em relação ao tratamento — **transcrito: `formularios/esquemas/ANAMNESE_VOCAL/1.0.json` (etapa 7.11)**

**Fonoaudiológica Infantil (Clínica de Linguagem)** — `ANAMNESE_LINGUAGEM_INFANTIL`
1. Identificação · 2. Motivo da consulta · 3. Gestação · 4. Parto e período neonatal (Apgar) · 5. Amamentação e alimentação · 6. Hábitos orais · 7. Sono e respiração ·
8. Desenvolvimento psicomotor · 9. Desenvolvimento da comunicação e linguagem · 10. Compreensão da linguagem · 11. Linguagem expressiva e fala · 12. Fluência e voz · 13. Audição e visão ·
14. Brincar, cognição e comportamento comunicativo · 15. Sociabilidade e comportamento · 16. Autonomia/AVD e controle de esfíncteres · 17. Escolaridade · 18. Contexto familiar e rotina ·
19. Antecedentes patológicos e saúde geral · 20. Histórico familiar relevante · 21. Medicamentos, tratamentos e acompanhamentos · 22. Exames realizados · 23. Perda ou regressão de habilidades ·
24. Observações importantes da família · 25. Síntese clínica da anamnese (preenchida pelo acadêmico) · 26. Registro do atendimento — **transcrito: `formularios/esquemas/ANAMNESE_LINGUAGEM_INFANTIL/1.0.json` (etapas 7.12–7.13; a seção 26 vem do sistema: data da avaliação, quem criou e quem aprovou)**

Os campos de cada seção são transcritos dos PDFs para os arquivos de esquema. **Exames externos** que o paciente traz ficam só na anamnese (sem cadastro separado de exames — ADR-05).

## Dados sensíveis
Dados de saúde e, às vezes, de terceiros (pais e família). Valem RN07, RNF02 e a [auditoria](transversal-auditoria-lgpd.md).

## Implementação (etapa 7.7)
- Esquemas em [`formularios/`](../../formularios/README.md) (raiz do repositório), em JSON: lidos pelo backend (validação) e pelo frontend (tela). `formularios/versoes.json` diz a versão atual de cada tipo.
- Conferência dos esquemas: `npm run conferir:formularios -w backend` (também roda em `npm run conferir`).

| Rota | Permissão | Faz |
|---|---|---|
| `GET /api/pacientes/:id/anamneses` | `DOCUMENTO_LER` (escopo) | Lista do paciente (tipo, versão, data, queixa, situação) |
| `POST /api/pacientes/:id/anamneses` `{ tipo_formulario, data_avaliacao, id_atendimento?, resposta, acao }` | `DOCUMENTO_EDITAR` | Nova anamnese na versão atual do formulário; valida a resposta; atendimento precisa ser do mesmo paciente |
| `GET /api/anamneses/:id` | `DOCUMENTO_LER` (escopo) | Anamnese completa; abrir grava VIEW |
| `PUT /api/anamneses/:id` `{ data_avaliacao?, resposta?, acao }` | `DOCUMENTO_EDITAR` | Altera validando com a **versão em que foi criada** |

Campos `obrigatorio` só são cobrados ao enviar/aprovar (rascunho pode ficar incompleto). Campo inexistente na versão → recusado.

## Impressão (etapa 9.5)
Botão **Imprimir** na anamnese → `/imprimir/anamneses/:id`. A folha é montada a partir do **esquema da versão em que a anamnese foi preenchida**, então serve aos 4 formulários e às versões futuras:
- cabeçalho da clínica, título do formulário, data da avaliação e versão;
- cada seção com seus campos, no jeito do papel: "( X )" no que foi marcado e "( )" no resto, "Outro: ___" com o texto, Sim/Não, e a tabela item × opção das listas (ex.: as 29 figuras da triagem infantil);
- campo sem resposta sai com a linha em branco, para completar à mão se precisar;
- assinaturas: acadêmico (quem criou) e supervisor (quem aprovou).

## Critérios de aceite
- [x] Os 4 formulários existem como esquemas versionados (`1.0`) transcritos dos PDFs.
- [ ] Nome, nascimento, idade, prontuário e responsáveis vêm preenchidos do cadastro.
- [ ] Um JSON que não segue o esquema é recusado pela API.
- [ ] Um paciente pode ter duas anamneses do mesmo tipo (reavaliação).
- [ ] Uma anamnese antiga continua sendo exibida com o esquema da sua versão depois de publicada uma versão nova.

## Preenchimento na ficha e inativação (12.15, ADR-27, migração 006)
- A anamnese é preenchida na **seção Anamneses da ficha do paciente**: escolher o tipo nas etiquetas → "Começar" acrescenta o questionário ali mesmo. Cada anamnese abre e fecha como uma seção. A página `/anamneses/:id` continua para links de avisos e pendências.
- **Nova, não salva:** "Descartar" tira da tela; nada é gravado.
- **Salva:** nunca é apagada. **Inativar** (`POST /api/anamneses/:id/inativar`, motivo obrigatório) muda a situação para `INATIVO` e grava motivo, quem e quando (`motivo_inativacao`, `id_pessoa_inativacao`, `data_hora_inativacao`). A aprovação anterior continua gravada. Auditoria com antes/depois.
- **Quem inativa:** aprovada, só professor; rascunho ou aguardando aprovação, quem pode editar. Inativada não pode mais ser alterada (409).
- [ ] Anamnese inativada aparece na ficha com a etiqueta "Inativada" e o motivo, só para consulta.
