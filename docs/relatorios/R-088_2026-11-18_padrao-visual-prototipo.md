# R-088 — Paleta, cartões e gráficos no padrão do protótipo

| Campo | Valor |
|---|---|
| Data | 2026-11-18 |
| Fase / etapa | 12.11 (nova) |
| Branch / commit | desenvolvimento / commit `feat(etapa-12.11)` (ver git log) |
| Status | Concluído — aguardando validação |

## Pedido
"Siga o padrão de cores do print: as cores dos cards, sombras, tipos de gráficos. Além de Tailwind, tem UI Libraries e shadcn/ui; analise se são estes que foram utilizados no print."

## Análise do print
- **Tailwind CSS:** a paleta padrão (`blue-600`, `green-600`, `red-600`, `amber-600`, `violet-600`, `slate-800`/`100`/`200`).
- **lucide-react:** os ícones.
- **Recharts:** os gráficos. A dica "Nov / Realizados : 22", com o texto colorido e a faixa cinza no mês, é o *tooltip* padrão do Recharts.
- **shadcn/ui: não parece.** Os gráficos do shadcn usam outro *tooltip* (quadradinho de cor e valor à direita), e os cartões e botões não têm as marcas dele. Tudo indica um protótipo gerado por ferramenta com Tailwind + lucide + Recharts.

## O que foi feito
**Frontend**
- `src/index.css`: **paleta do protótipo** nos dois temas:
  - primária `blue-600`, menu `slate-800`, fundo `slate-100`, bordas `slate-200`, texto `slate-900`/`500`;
  - situações nos tons 600, mais o token novo **`destaque`** (roxo `violet-600`).
- `tailwind.config.js`: cores `destaque` e `destaque-suave`; sombras iguais às do Tailwind (`shadow-sm`, `shadow-md`, `shadow-lg`).
- `components/ui/Badge.jsx`: **etiquetas como no protótipo** (MAIÚSCULAS, compactas) e o tom `destaque`. Vale para o sistema todo.
- `components/ui/Card.jsx`: `rounded-xl` com borda e sombra leve.
- `lib/dominio.js`: **cores das situações do protótipo**: cancelado vermelho, faltou laranja, remarcado roxo. Aparecem nas etiquetas, na agenda e nos gráficos.
- `features/inicio/Indicadores.jsx` (reescrito):
  - **cartões com o ícone em quadrado colorido**: alunos azul, professores roxo, pacientes e matrículas verde, agendados azul, realizados verde, pendências laranja;
  - **barras agrupadas** "Atendimentos por mês" (realizados, agendados e cancelados, 6 meses). Ao passar o mouse, **faixa cinza e dica** com o mês e os valores, como no print, e legenda abaixo;
  - **rosca** "Situação dos atendimentos", com legenda, número de cada situação e a cor sempre ao lado do nome;
  - **"Próximos atendimentos"** (7 dias).
- `features/inicio/InicioPage.jsx`: título **"Dashboard · Visão geral do sistema"** e os botões **Novo aluno**, **Novo paciente** e **Novo atendimento**, conforme a permissão.
- **Equipe, Pacientes e Agenda:** `?novo=1` já abre o formulário (usado pelos botões do dashboard).
- `features/agenda/AgendaPage.jsx`: cor roxa no calendário do mês.

**Backend / banco:** nada.

**Docs**
- `docs/decisoes.md`: ADR-24.
- `docs/roadmap.md`: 12.11.

## Decisões tomadas
- **ADR-24:** a paleta Tailwind do protótipo substitui a cor da marca da ADR-21.
- **Sem bibliotecas novas:** visual reproduzido com Tailwind e SVG; Recharts, shadcn e lucide não foram instalados.
- **Rosca, como pediu o dono**, com legenda, para a cor nunca aparecer sozinha.
- **"Alunos recentes" do protótipo ficou de fora:** pouco valor no dia a dia da clínica.

## Ação necessária do dono
- [ ] Entrar como **Aline** e comparar o Início com o print:
  - cartões e cores;
  - barras agrupadas (passe o mouse num mês);
  - rosca e próximos atendimentos;
  - os três botões do topo.
- [ ] Conferir as etiquetas novas e as cores das situações na agenda e no atendimento.
- [ ] Conferir o tema escuro.
- [ ] Validar a etapa 12.11.

## Verificação realizada
- `npm run build -w frontend` OK. As classes novas de cor foram geradas.
- Conferência de componentes e hooks importados OK.
- **Não** visto no navegador.
