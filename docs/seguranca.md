# Segurança — itens para a pré-deploy

> Adiados por decisão do dono: não bloqueiam o desenvolvimento, mas **precisam** ser resolvidos antes do deploy (etapas 11.x).
> Índice geral: [SPEC.md](SPEC.md). Etapas: [roadmap.md](roadmap.md).

## Checklist base
- [ ] `.env`, chaves e certificados fora do git (já no `.gitignore`). O que for versionado por engano continua no histórico: trocar antes do deploy.
- [ ] Guias de acesso a servidor/VPS só em `docs/infra/` (fora do git).
- [x] Rate limit no login (5 erros/15 min por IP + e-mail) e **limite geral** de 600 pedidos/min por IP; senhas com bcrypt (RNF03); JWT com expiração curta + refresh; usuário BLOQUEADO perde acesso no próximo pedido.
- [x] Permissões conferidas no servidor a cada requisição, incluindo o filtro de escopo VINCULADOS (RNF06, RN07). Conferência automática: `npm run conferir:permissoes -w backend`.
- [ ] Banco sem porta pública; usuário do app sem privilégio de root; senha diferente da do servidor.
- [ ] HTTPS obrigatório (PWA e upload exigem).
- [ ] Chaves de API coladas em conversas com IA: gerar novas antes da produção.
- [ ] Migrações pendentes executadas em ordem no banco de produção ([database/README.md](../database/README.md)).

## Implementado na etapa 11.1 (`backend/src/middlewares/seguranca.js`)
- **Cabeçalhos** em toda a `/api`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, CSP `default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `Cross-Origin-Resource-Policy: same-origin` e, em produção, HSTS (1 ano).
- **`Cache-Control: no-store`** em toda resposta da API: dados de saúde não ficam no cache do navegador nem de proxies (LGPD). O PWA também não guarda a API (`vite.config.js`).
- **CORS:** a API não envia cabeçalhos CORS, então só a mesma origem a chama pelo navegador. No deploy, servir o front e a `/api` no **mesmo domínio** (proxy reverso). Se um dia houver outro domínio, liberar só ele.
- **Segredos:** em produção a API não sobe sem as variáveis obrigatórias, nem com `JWT_SEGREDO`/`JWT_SEGREDO_RENOVACAO` com menos de 32 caracteres ou iguais. Também avisa no log quando a escrita no Drive está ligada.
- **Erros:** em produção, erro inesperado responde "Erro interno…" sem detalhes técnicos; o detalhe fica só no log do servidor.
- **Cookie de renovação:** `httpOnly`, `sameSite: strict`, `secure` em produção, limitado a `/api/auth`.
- **Índices (P16):** ficam para depois de haver volume real. A revisão será uma migração proposta ao dono.

## Específicos do APP FONO
- [ ] **LGPD — dados de saúde:** `VIEW` gravado ao abrir documento clínico e ficha de paciente; antes/depois em toda alteração ([auditoria](modulos/transversal-auditoria-lgpd.md)).
- [ ] **Política de retenção e exclusão** definida com a clínica ([P12](pendencias.md)).
- [ ] **Credenciais do Google** (conta de serviço ou refresh token OAuth) só em variável de ambiente/cofre (RNF04); escopo mínimo (só Drive, só a pasta raiz se possível).
- [ ] Trava `DRIVE_ESCRITA_HABILITADA` desligada em desenvolvimento; ligada em produção só pelo dono.
- [ ] **Nenhum dado real de paciente** em ambiente de desenvolvimento, seed, prints ou conversas com IA.
- [ ] Senhas `TROCAR_HASH` do seed nunca vão para produção; usuários reais criados pela aplicação (11.3).
- [ ] `01_schema.sql` roda **só em banco vazio** — nunca sobre produção.
- [ ] Backup diário do banco de produção, com teste de restauração.
- [ ] Uploads: validar tipo/tamanho antes de abrir a sessão de upload; URL da sessão só para quem tem `MIDIA_ENVIAR` naquele paciente.

## Decisões da sessão (etapa 4.1) a revisar no deploy
- Limite de tentativas de login em memória: com mais de uma instância da API, mover para armazenamento compartilhado.
- O token de renovação não fica guardado no banco: "sair" apaga o cookie, mas um cookie copiado antes continua válido até expirar (7 dias), **exceto** se a conta for bloqueada/inativada (a renovação confere no banco). Se a clínica exigir "derrubar sessões", criar lista de tokens revogados (migração).
- `JWT_SEGREDO` e `JWT_SEGREDO_RENOVACAO` obrigatórios em produção (a API não sobe sem eles).

## Encontrados neste projeto
- `database/04_senhas_dev.sql` — senha conhecida (`123456`) para os usuários fictícios: **nunca** executar fora do ambiente de desenvolvimento.
- `docs/legado/reuniao/notas_reuniao_28-10-2026.docx` — conferir se contém dados pessoais antes de tornar o repositório público.

## Credenciais do Google no banco (13.14, ADR-32)
- Salvas na tela **Técnico** e cifradas com AES-256-GCM; a chave `CONFIG_CHAVE` fica **só no `.env`** do servidor (nunca no Git nem no backup do banco).
- Segredo nunca volta para a tela nem para a auditoria (valor mascarado). Só quem tem `SISTEMA_TECNICO` (perfil TECNICO, concedido por SQL) vê e altera.
- Pré-deploy: definir `CONFIG_CHAVE` forte em produção; guardar em cofre. Trocar a chave = colar as credenciais de novo.

## Identidade visual e suporte (13.10)
- `GET /api/configuracoes/identidade` é **pública** de propósito (tela de entrada). Só devolve chaves `aberta` do catálogo: nomes, logos e o visual da tela de entrada (suporte e créditos exigem login desde a 13.12b). Não incluir nenhuma chave sensível como `aberta`.
- Logomarcas vêm de links externos. Se o deploy usar CSP, liberar `img-src` para esses domínios.

