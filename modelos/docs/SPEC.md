# SPEC — {{NOME_DO_PROJETO}}

> **Índice** do que estamos construindo. Cada assunto tem o seu documento (abaixo); atualize o documento do assunto,
> não este, salvo mudança de visão, princípio ou arquitetura.
> Como trabalhar (regras, convenções e automações para pessoas e agentes de IA): [HARNESS.md](../HARNESS.md). Histórico: [relatorios/](relatorios/README.md).

## Documentos

| Documento | Conteúdo |
|---|---|
| [../HARNESS.md](../HARNESS.md) | **Como trabalhar:** regras, convenções, fluxo de etapa e automações (hooks e skills em `.claude/`) |
| [roadmap.md](roadmap.md) | Fases e etapas, com status e relatório |
| [decisoes.md](decisoes.md) | Decisões registradas (data, decisão, relatório) |
| [backlog.md](backlog.md) | Problemas e melhorias conhecidos (B-NN) |
| [seguranca.md](seguranca.md) | Itens obrigatórios antes do deploy |
| [modulos/{{modulo}}.md](modulos/{{modulo}}.md) | {{o que o módulo cobre}} |
| [legado/](legado/) | Documentação original recebida (não editar; fonte para consulta) |
| [../database/README.md](../database/README.md) | Migrações do banco (uma por arquivo) e status por ambiente |

## 1. Contexto
- {{O que existe hoje (sistemas, planilhas, processos manuais) e o problema que o projeto resolve.}}
- {{Relação com outros sistemas da empresa (ex.: ERP Ser Chic, Nuvemshop) — o que lê, o que escreve, o que não toca.}}
- **Visão futura:** {{onde o projeto pode chegar; novos recursos entram como módulos próprios.}}

## 2. Princípios
1. {{Princípio de negócio — ex.: "Um sistema só para todos os canais."}}
2. **Não interferir em sistemas em produção** sem trava e liberação do dono.
3. **Mobile-first.** Uso principal no celular.
4. **Banco sob controle do dono.** Mudanças de schema são propostas como migrações e executadas por ele.
5. {{...}}

## 3. Módulos

| Módulo | Situação | Documento |
|---|---|---|
| {{Módulo}} | {{Planejado / Implementado / Em revisão}} | [{{modulo}}.md](modulos/{{modulo}}.md) |

## 4. Arquitetura

### 4.1 Stack e bibliotecas

| Camada | Escolha | Motivo |
|---|---|---|
| Backend | {{}} | |
| Banco | {{}} | |
| Frontend | {{}} | |
| Estilo | {{}} | |

### 4.2 Estrutura
```
{{árvore de pastas principal}}
```

Convenções detalhadas em [HARNESS.md](../HARNESS.md#convenções-de-código).

## 5. Glossário
| Termo (como o dono fala) | Significado | No código |
|---|---|---|
| {{}} | {{}} | {{tabela/campo}} |
