# 08 — Formulários clínicos

Os PDFs oficiais estão em [`../referencias/formularios/`](../referencias/formularios/). Eles são a fonte dos campos e do layout de impressão (RNF09).

| Documento | PDF | Tabela | Cardinalidade |
|---|---|---|---|
| Folha de evolução | `folha_evolucao.pdf` | `evolucoes` | 1 por atendimento |
| PTD | `modelo_ptd.pdf` | `ptds` | 1 por atendimento |
| PTG | `modelo_ptg.pdf` | `ptgs` | 1 por paciente |
| Anamnese/Triagem Infantil (MO) | `anamnese_triagem_infantil_mo.pdf` | `anamneses` (`TRIAGEM_INFANTIL_MO`) | N por paciente |
| Anamnese Adulto + Triagem | `anamnese_triagem_adulto.pdf` | `anamneses` (`TRIAGEM_ADULTO`) | N por paciente |
| Anamnese Vocal (Clínica de Voz) | `anamnese_vocal.pdf` | `anamneses` (`ANAMNESE_VOCAL`) | N por paciente |
| Anamnese Linguagem Infantil | `anamnese_linguagem_infantil.pdf` | `anamneses` (`ANAMNESE_LINGUAGEM_INFANTIL`) | N por paciente |

---

## Folha de evolução

Campos do papel: **PACIENTE**, **Nº PRONT.**, e linhas com **DATA/HORA** e **EVOLUÇÃO**.

- No sistema, cada linha é a evolução de um atendimento: paciente e prontuário vêm do cadastro, data/hora vem do atendimento e o texto é `evolucoes.texto`.
- A impressão é a lista cronológica das evoluções do paciente (consulta C4), com uma página final de participantes (C4b) no formato de folha assinável.
- Não há campos além do texto.

## PTD — Planejamento Terapêutico Diário

**Cabeçalho**

| Campo | Origem |
|---|---|
| Paciente, idade | `pessoas` (idade calculada pela data de nascimento) |
| Data da avaliação | PTG do paciente (`ptgs.data_avaliacao`) |
| Diagnóstico fonoaudiológico | `ptds.diagnostico_fonoaudiologico` |
| Estagiários | Equipe do atendimento (EXECUTOU/ACOMPANHOU) |
| Supervisor | Professor SUPERVISIONOU do atendimento |

**Grade** (uma linha por atendimento): DATA (do atendimento) · ALTERAÇÃO(ÕES) · OBJETIVO ESPECÍFICO · ESTRATÉGIA · RESULTADO, mais **Referências** abaixo.

- Os itens são **numerados e se cruzam** entre colunas (ex.: estratégia "1 e 2. Fotobiomodulação" atende às alterações 1 e 2). Por isso cada coluna é um campo de texto (`TEXT`), como no papel, e não uma tabela de itens.
- Sugestão de interface: editor com numeração automática por coluna.
- RESULTADO só é editável depois que o planejamento foi aprovado (fase 2; ver [05-fluxos-e-estados.md](05-fluxos-e-estados.md)).
- Assinaturas de aluno e professor na impressão: vêm de quem criou e de quem aprovou.

## PTG — Planejamento Terapêutico Geral

**Cabeçalho**: paciente, idade, **hipótese diagnóstica**, **data da avaliação**, estagiários (aluno responsável), supervisor (professor que aprovou).
**Grade**: ALTERAÇÃO · OBJETIVO ESPECÍFICO · ESTRATÉGIA (sem data e sem resultado). Colunas em `TEXT`, numeradas, como no PTD.

---

## Anamneses: abordagem

Os quatro formulários são **fixos** (decisão da clínica: nada de criador de formulários dinâmico). Mas são grandes: o de Linguagem Infantil tem 26 seções e centenas de itens. Uma coluna por pergunta geraria tabelas com centenas de colunas.

**Decisão** (ADR-04): a **estrutura** de cada formulário fica no **código do front-end**, num arquivo de esquema versionado. O banco guarda as **respostas em JSON**, junto com a versão do esquema usada (`versao_formulario`). Os campos comuns a todos os formulários e úteis em relatórios são colunas próprias:

| Coluna | Por quê |
|---|---|
| `data_avaliacao` | Ordenar e filtrar |
| `queixa_principal` | Aparece em todos os 4 e é a informação mais consultada |
| `encaminhado_por` | Aparece em todos os 4 |

### Esquema sugerido (front-end)

```ts
// src/formularios/anamnese-vocal/v1.0.ts  (exemplo de estrutura)
export const anamneseVocal_v1_0: EsquemaFormulario = {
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
        { id: 'habitos', rotulo: 'Hábitos', tipo: 'multipla_escolha',
          opcoes: ['grita', 'pigarreia', 'tosse', /* … */] },
      ],
    },
    // …
  ],
};
```

Tipos de campo que cobrem os 4 formulários: `texto`, `texto_longo`, `data`, `numero`, `sim_nao`, `escolha_unica`, `multipla_escolha` (com "outro: ___"), `escala`, `lista_itens` (ex.: nomeação de figuras com acerto/troca/omissão) e `assinatura`.

Propriedades especiais:
- `origem`: preenche a partir do cadastro (nome, nascimento, idade, responsáveis, prontuário) — RF36.
- `coluna`: além do JSON, grava também na coluna própria (`queixa_principal`, `encaminhado_por`, `data_avaliacao`).

### Regras de versão
1. Uma versão publicada **nunca muda**. Qualquer alteração de campo gera uma versão nova (`1.1`, `2.0`).
2. Cada anamnese é exibida e impressa **com o esquema da versão em que foi preenchida**.
3. O JSON usa os `id` dos campos como chaves; não reaproveite um `id` com outro significado.
4. A API valida o JSON contra o esquema antes de gravar (o banco só garante que é um JSON válido).

### Estrutura de cada formulário (seções)

**Anamnese/Triagem Infantil (MO)** — `TRIAGEM_INFANTIL_MO`
1. Identificação
2. História de vida (caderneta da gestante e caderneta de vacinação da criança)
3. Deglutição e OFAs (órgãos fonoarticulatórios)
4. Desenvolvimento motor e fala
5. Triagem — Motricidade orofacial
6. Triagem — Fonologia: nomeação de 29 figuras (palhaço, xícara, igreja, boneca, garrafa, martelo, lápis, vestido, óculos, faca, rato, presente, tela, zebra, blusa, carro, guarda-chuva, folha, sapato, ninho, mamadeira, cachorro, girafa, bicicleta, dinheiro, sorvete, galinha, janela, milho) → campo `lista_itens`
7. Triagem — Linguagem
8. Triagem de escrita e leitura (com texto padrão para leitura)

**Anamnese Adulto + Triagem** — `TRIAGEM_ADULTO`
1. Identificação · 2. História de vida · 3. Deglutição e OFAs · 4. Fala e linguagem · 5. Audição · 6. Triagem — Motricidade orofacial · 7. Triagem — Fala e linguagem

**Anamnese Vocal (Clínica de Voz)** — `ANAMNESE_VOCAL`
1. Identificação (+ responsável, em caso de criança; queixa principal) · 2. Escolaridade e profissão · 3. Entrada no serviço · 4. Histórico de saúde vocal (A. hábitos vocais; B. histórico vocal) · 5. Rotina · 6. Saúde em geral (A. acometimentos; B. antecedentes pessoais) · 7. Tratamentos vocais pregressos · Exames complementares · Expectativa do paciente em relação ao tratamento

**Anamnese Fonoaudiológica Infantil (Clínica de Linguagem)** — `ANAMNESE_LINGUAGEM_INFANTIL`
1. Identificação · 2. Motivo da consulta · 3. Gestação · 4. Parto e período neonatal (inclui Apgar) · 5. Amamentação e alimentação · 6. Hábitos orais · 7. Sono e respiração · 8. Desenvolvimento psicomotor · 9. Desenvolvimento da comunicação e linguagem · 10. Compreensão da linguagem · 11. Linguagem expressiva e fala · 12. Fluência e voz · 13. Audição e visão · 14. Brincar, cognição e comportamento comunicativo · 15. Sociabilidade e comportamento · 16. Autonomia/AVD e controle de esfíncteres · 17. Escolaridade · 18. Contexto familiar e rotina · 19. Antecedentes patológicos e saúde geral · 20. Histórico familiar relevante · 21. Medicamentos, tratamentos e acompanhamentos · 22. Exames realizados · 23. Perda ou regressão de habilidades · 24. Observações importantes da família · 25. Síntese clínica da anamnese (preenchida pelo acadêmico) · 26. Registro do atendimento

Os campos de cada seção devem ser transcritos dos PDFs para os arquivos de esquema. Os **exames externos** que o paciente traz (seção 22 da Linguagem, exames complementares da Vocal) ficam só na anamnese; não há cadastro separado de exames.

### Dados sensíveis
As anamneses têm dados de saúde e, em alguns casos, de terceiros (pais e família). Valem as regras de acesso e auditoria (RN07, RNF02). O "informante" é só texto no formulário.
