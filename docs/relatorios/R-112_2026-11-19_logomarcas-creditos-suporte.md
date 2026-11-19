# R-112 — Logomarcas configuráveis, créditos do desenvolvimento e canal de suporte

| Campo | Valor |
|---|---|
| Data | 2026-11-19 |
| Fase / etapa | 13.10 |
| Branch / commit | desenvolvimento / commit `feat(etapa-13.10)` (ver git log) |
| Status | Concluído |

## Pedido
1. Migrações 007 e 008 executadas. Professor agenda e registra falta: decidido que **sim**. Agendar pela ficha, aluno sem RA e orientação das impressões foram testados e aprovados.
2. Dois links configuráveis em Configurações, que aparecem no sistema:
   - logomarca da **UNIVALE**, a instituição;
   - logomarca da **Clínica de Fonoaudiologia**, o curso.
3. Um espaço de **créditos** do desenvolvimento: o curso de Sistemas de Informação, alunos e professores envolvidos.
4. Um **canal de suporte** (e-mail e telefone) do responsável técnico, que recebe os chamados.

## O que foi feito
**Migrações 007 e 008**
- Movidas para `APPROVED/`, com cabeçalho e índice atualizados.
- Dicionário de dados, DER e scripts de instalação gerados de novo.
- Matriz de permissões (M01) atualizada: professor agenda e registra falta. Pendência P1 marcada como resolvida.

**Configurações** (sem migração: chaves novas no catálogo `configuracoes.catalogo.js`)

| Seção | Chaves |
|---|---|
| Identidade visual | `logo_instituicao_url`, `logo_curso_url` (links https; a tela mostra a **prévia da imagem** antes de salvar) |
| Suporte técnico | `suporte_responsavel`, `suporte_email`, `suporte_telefone` (guarda só os números), `suporte_horario` |
| Créditos do desenvolvimento | `creditos_apresentacao`, `creditos_professores`, `creditos_alunos` (um nome por linha) |
| Integrações | `drive_pasta_raiz_id`, `vivver_url` (já existiam) |

- A tela de Configurações ficou dividida nessas seções, que abrem e fecham. Os créditos usam caixa de texto de várias linhas.
- Nova rota **`GET /api/configuracoes/identidade`, sem login**. É a única leitura aberta do sistema. Devolve só as chaves marcadas `aberta` no catálogo: logos, suporte e créditos, nenhum dado de paciente. A tela de entrada precisa dela.

**Onde as logomarcas aparecem** (componente `Logomarca`, `features/sistema/identidade.jsx`):
- tela de entrada: as duas;
- menu lateral: a do curso no lugar do "F" e a da UNIVALE no rodapé (leva a "Sobre e suporte");
- página "Sobre e suporte";
- cabeçalho de todas as impressões: curso à esquerda, UNIVALE à direita.

Sem link configurado, usa os arquivos locais `public/impressao/logo-*.png`. Se nada carregar, volta ao visual anterior.

**Página "Sobre e suporte"** (`/sobre`, todos os usuários logados): menu **Ajuda → Sobre e suporte** e também o menu do usuário.
- Logomarcas e o card **Suporte técnico**: responsável, e-mail, telefone e horário.
- Botões **"Abrir chamado por e-mail"**, **WhatsApp** e **Ligar**.
  - O e-mail já vem preenchido com assunto "[APP FONO] Chamado de suporte", nome e perfil de quem abriu, a tela e o navegador.
  - O e-mail traz o aviso de **não colocar dados de pacientes** (LGPD).
- Card **Créditos do desenvolvimento**: apresentação (com um texto padrão enquanto não for configurado), professores orientadores e alunos desenvolvedores.

**Tela de entrada:**
- logomarcas;
- linha "Problema para entrar? Suporte técnico (nome): e-mail · telefone";
- "Desenvolvido pelo curso de Sistemas de Informação da UNIVALE · projeto de extensão".

**Componentes**
- `Button`: aceita `como="a"` (link com aparência de botão).
- Novo ícone `ajuda`.

## Ação necessária do dono
- [ ] Em **Configurações**, preencher:
  - [ ] os dois links de logomarca. Precisa ser o endereço **da imagem**, terminando em .png, .jpg ou .svg; a prévia mostra se funciona;
  - [ ] o suporte técnico: nome, e-mail, telefone e horário;
  - [ ] os créditos: apresentação, professores e alunos, um por linha.
- [ ] Conferir as logomarcas na tela de entrada, no menu, em "Sobre e suporte" e numa impressão (ex.: PTD).
- [ ] Testar "Abrir chamado por e-mail" em "Sobre e suporte".

## Observações
- **Chamado = e-mail pronto** (sem sistema de chamados interno). Se quiserem chamados registrados no sistema, com número e situação, é uma etapa nova e precisa de tabela nova.
- **Pré-deploy** (`docs/seguranca.md`): se for usada política de segurança de conteúdo (CSP), liberar `img-src` para o domínio das logomarcas. A rota `/configuracoes/identidade` é pública de propósito.

## Verificação realizada
- `node` require do app; `npm run conferir -w backend` OK (permissões, SQL e erros).
- `npm run build -w frontend` sem erros. Varredura de componentes sem import nas telas alteradas.
