# R-114 — Mensagem pelo WhatsApp com motivo e texto pronto

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.12 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.12)` (ver git log) |
| Status | Concluído |

## Pedido
Em todo número de WhatsApp visível: um clique para mandar mensagem ao paciente. Exemplo: lembrar de uma consulta com o texto da consulta já pronto. Ou o usuário escolhe o motivo do contato, e cada motivo prepara o conteúdo.

## O que foi feito
**Componente `BotaoWhatsApp`** (`features/sistema/whatsapp.jsx`):
- O número aparece em verde, com o ícone do WhatsApp. Ao clicar, abre a janela **"Mensagem pelo WhatsApp"**:
  - **motivo do contato:** Lembrete de consulta · Confirmação de agendamento · Remarcação · Falta na consulta · Contato geral;
  - **consulta:** para os motivos de agenda, vem a consulta da tela. Na ficha e nos responsáveis, o sistema busca as consultas do paciente: as agendadas dos próximos 40 dias para lembrete, confirmação e remarcação, e as faltas dos últimos 20 dias para falta. Com mais de uma, escolhe-se numa lista;
  - **mensagem pronta e editável:** "Voltar ao texto do modelo" desfaz a edição;
  - aviso fixo: **não escrever informação clínica** (LGPD);
  - **"Abrir no WhatsApp"** abre `wa.me/55…?text=…` (WhatsApp Web ou o aplicativo) com o texto já preenchido. O envio é feito pelo usuário no WhatsApp.
- O motivo já vem sugerido conforme a consulta: agendada → lembrete; falta → falta na consulta; outras → contato geral.

**Onde aparece**

| Tela | Contato |
|---|---|
| Ficha do paciente | WhatsApp do paciente; cada responsável no card Responsáveis |
| Consulta (`/atendimentos/:id`) | Card Paciente → **"Avisar pelo WhatsApp"**: o paciente e os responsáveis ativos, com a consulta da tela |
| Atendimentos (lista) | Ícone do WhatsApp na coluna Ações (tabela e cartões) |
| Cadastro de Responsáveis | Coluna WhatsApp e detalhe ("Ver"): só contato geral, porque não há paciente definido |

Nos relatórios, o WhatsApp continua como texto (a folha impressa não tem botão).

**Textos configuráveis:** Configurações → **Mensagens de WhatsApp**, um por motivo (`msg_whatsapp_lembrete`, `_confirmacao`, `_remarcacao`, `_falta`, `_contato`).
- Marcadores: `{nome}` (quem recebe), `{paciente}`, `{dia}`, `{data}`, `{hora}`, `{clinica}`, `{nome_clinica}`.
- Enquanto um texto não for salvo, vale o texto padrão do sistema.

**Backend**
- O atendimento passou a trazer `whatsapp_paciente` (lista e detalhe).
- O detalhe da consulta traz `contatos`: os responsáveis **ativos**, só com nome, parentesco e WhatsApp.

## LGPD
- A regra do HARNESS ("não compartilhar dados clínicos por WhatsApp") continua. Os modelos são só de agenda e contato: nome, dia, hora e clínica.
- A janela avisa para não escrever informação clínica.
- Nada é enviado pelo sistema: ele só abre o WhatsApp de quem clicou, com o texto preenchido. Por isso **não há registro** de mensagem enviada. Registrar seria uma etapa nova.

## Ação necessária do dono
- [ ] Ficha de um paciente com WhatsApp: clicar no número, trocar o motivo e conferir o texto e a consulta.
- [ ] Numa consulta agendada: card Paciente → "Avisar pelo WhatsApp" para o paciente e para um responsável.
- [ ] Lista de Atendimentos: ícone do WhatsApp.
- [ ] (Opcional) Ajustar os textos em Configurações → Mensagens de WhatsApp.

## Verificação realizada
- `node` require dos services; `npm run conferir -w backend` OK.
- `npm run build -w frontend` sem erros; varredura de imports nas telas alteradas.
