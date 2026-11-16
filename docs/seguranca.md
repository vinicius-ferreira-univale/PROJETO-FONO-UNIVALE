# Segurança — itens para a pré-deploy

> Adiados por decisão do dono: não bloqueiam o desenvolvimento, mas **precisam** ser resolvidos antes do deploy (etapas 11.x).
> Índice geral: [SPEC.md](SPEC.md). Etapas: [roadmap.md](roadmap.md).

## Checklist base
- [ ] `.env`, chaves e certificados fora do git (já no `.gitignore`). O que for versionado por engano continua no histórico: trocar antes do deploy.
- [ ] Guias de acesso a servidor/VPS só em `docs/infra/` (fora do git).
- [ ] Rate limit no login; senhas com bcrypt (RNF03); JWT com expiração curta + refresh; usuário BLOQUEADO perde acesso no próximo pedido.
- [ ] Permissões conferidas no servidor a cada requisição, incluindo o filtro de escopo VINCULADOS (RNF06, RN07).
- [ ] Banco sem porta pública; usuário do app sem privilégio de root; senha diferente da do servidor.
- [ ] HTTPS obrigatório (PWA e upload exigem).
- [ ] Chaves de API coladas em conversas com IA: gerar novas antes da produção.
- [ ] Migrações pendentes executadas em ordem no banco de produção ([database/README.md](../database/README.md)).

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
- `database/04_senhas_dev.sql` — senha conhecida (`Fono@2026`) para os usuários fictícios: **nunca** executar fora do ambiente de desenvolvimento.
- `docs/legado/reuniao/notas_reuniao_28-10-2026.docx` — conferir se contém dados pessoais antes de tornar o repositório público.
